import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { CONTENT_ROUTES, NOT_FOUND_HEADING, PROJECT_IDS, THEMES, contrastRatio, settle, setStoredTheme, type Theme } from './support'

const CONTRAST_MIN = 4.5
const CONTRAST_SELECTORS = ['.project-excerpt', '.chip', '.read-link']
const NAV = [
  { label: 'Work', id: 'projects' },
  { label: 'Experience', id: 'experience' },
  { label: 'Skills', id: 'skills' },
  { label: 'Contact', id: 'contact' },
]
const BASELINE_WIDTHS = [1440, 1024, 390]

function watchProblems(page: Page): string[] {
  const problems: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push('console.' + m.type() + ': ' + m.text())
  })
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  page.on('requestfailed', (r) => problems.push('requestfailed: ' + r.url()))
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push('http ' + r.status() + ': ' + r.url())
  })
  return problems
}

test.describe('every content page', () => {
  for (const route of CONTENT_ROUTES) {
    test('no console errors, warnings or failed requests on ' + (route || 'home'), async ({ page }) => {
      const problems = watchProblems(page)
      for (const theme of THEMES) {
        await setStoredTheme(page, theme)
        await page.goto(route)
        await settle(page)
      }
      expect(problems).toEqual([])
    })

    for (const theme of THEMES) {
      test('axe reports no serious or critical violations on ' + (route || 'home') + ' (' + theme + ')', async ({ page }) => {
        await setStoredTheme(page, theme)
        await page.goto(route)
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
        const blocking = results.violations
          .filter((v) => v.impact === 'serious' || v.impact === 'critical')
          .map((v) => v.id + ' (' + v.impact + ', ' + v.nodes.length + ' nodes)')
        expect(blocking).toEqual([])
      })
    }

    test('external links open with noopener on ' + (route || 'home'), async ({ page }) => {
      await page.goto(route)
      const unsafe = await page.locator('a[target="_blank"]').evaluateAll((els) =>
        els.filter((el) => !(el.getAttribute('rel') ?? '').split(/\s+/).includes('noopener')).map((el) => el.getAttribute('href')),
      )
      expect(unsafe).toEqual([])
    })
  }
})

test.describe('contrast on home', () => {
  for (const theme of THEMES) {
    test('body text, links and chips reach ' + CONTRAST_MIN + ':1 in ' + theme, async ({ page }) => {
      await setStoredTheme(page, theme)
      await page.goto('')
      for (const selector of CONTRAST_SELECTORS) {
        const sample = await page.locator(selector).first().evaluate((el) => {
          let node: Element | null = el
          let bg = ''
          while (node) {
            const c = getComputedStyle(node).backgroundColor
            if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') {
              bg = c
              break
            }
            node = node.parentElement
          }
          return { fg: getComputedStyle(el).color, bg: bg || getComputedStyle(document.body).backgroundColor }
        })
        expect(contrastRatio(sample.fg, sample.bg), selector + ' in ' + theme).toBeGreaterThanOrEqual(CONTRAST_MIN)
      }
    })
  }
})

test.describe('navigation and errors', () => {
  test('nav links scroll to their section', async ({ page }) => {
    await page.goto('')
    for (const item of NAV) {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: item.label }).click()
      await expect(page).toHaveURL(new RegExp('#' + item.id + '$'))
      await expect(page.locator('#' + item.id)).toBeInViewport()
    }
  })

  test('unknown route serves the 404 page with status 404', async ({ page }) => {
    const response = await page.goto('does-not-exist/')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(NOT_FOUND_HEADING)
    await expect(page.getByRole('link', { name: /Back to the home page/ })).toBeVisible()
  })
})

test.describe('screenshot baselines', () => {
  // Full-page captures of the 3D hero and pipeline are slow; run them one at a time so parallel workers do not
  // starve the capture past expect's 5s timeout.
  test.describe.configure({ mode: 'serial' })
  for (const width of BASELINE_WIDTHS) {
    for (const theme of THEMES as Theme[]) {
      test('home ' + width + 'px ' + theme, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'chromium', 'baselines are recorded in chromium only')
        await setStoredTheme(page, theme)
        await page.setViewportSize({ width, height: 900 })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.goto('')
        // Full-page capture resizes the viewport, which triggers lazy images at different moments. Load them all
        // up front and wait for each to decode so every capture sees the same pixels.
        await page.evaluate(async () => {
          document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'))
          // decoding="async" images can still paint blank in a full-page capture; paint them synchronously.
          ;Array.from(document.images).forEach((img) => (img.decoding = 'sync'))
          await Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => undefined)))
        })
        await expect(page).toHaveScreenshot('home-' + width + '-' + theme + '.png', { fullPage: true, animations: 'disabled' })
      })
    }
  }
})

export const _ids = PROJECT_IDS.length
