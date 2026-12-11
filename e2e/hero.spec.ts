import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { DEVICE_SCENE_CLASS, DEVICE_SCREEN_ATTR, DEVICE_SHOT_COUNT } from '@/constants/hero'
import { THEMES, contrastRatio, settle, setStoredTheme } from './support'

const CONTRAST_MIN = 4.5
const OVERFLOW_WIDTHS = [320, 390, 1440]
// Inside screen 2 of 4 with margin, so a 1px scroll rounding cannot cross a screen boundary.
const MID_PROGRESS = 0.6
const QUIET_MS = 1500
const SCENE = '.' + DEVICE_SCENE_CLASS
const TEXT_SELECTORS = ['.hero-name', '.hero-title', '.hero-tagline', '.hero-meta li', '.hero-actions .btn-primary', '.hero-actions .btn-secondary']

function seqRequests(page: Page): string[] {
  const urls: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('/seq/')) urls.push(r.url())
  })
  return urls
}

async function currentScreen(page: Page): Promise<number> {
  return Number((await page.locator(SCENE).getAttribute(DEVICE_SCREEN_ATTR)) ?? '-1')
}

async function progressVar(page: Page): Promise<number> {
  return page.evaluate((selector) => {
    const scene = document.querySelector<HTMLElement>(selector)!
    return Number(scene.style.getPropertyValue('--hero-t') || '0')
  }, SCENE)
}

async function scrollToProgress(page: Page, progress: number): Promise<void> {
  await page.evaluate((p) => {
    const hero = document.querySelector<HTMLElement>('.hero')!
    window.scrollTo(0, hero.getBoundingClientRect().top + window.scrollY + (hero.offsetHeight - window.innerHeight) * p)
  }, progress)
}

test.describe('hero 3D device stage', () => {
  test('the static HTML carries the device scene and no canvas', async ({ request }) => {
    const html = await (await request.get('')).text()
    expect(html).toContain('device-scene')
    expect(html).toContain('device-shot')
    expect(html).not.toContain('<canvas')
  })

  for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    test('first screen holds photo, name, role and CV button at ' + size.width, async ({ page }) => {
      await page.setViewportSize(size)
      await page.goto('')
      for (const selector of ['.intro-photo', '.hero-name', '.hero-title', '.intro summary']) {
        const box = (await page.locator(selector).boundingBox())!
        expect(box.y + box.height).toBeLessThanOrEqual(size.height)
      }
    })
  }

  test('the device screen advances with scroll and comes back', async ({ page }) => {
    await page.goto('')
    await expect(page.locator(SCENE)).toHaveCount(1)
    expect(await currentScreen(page)).toBe(0)
    await scrollToProgress(page, MID_PROGRESS)
    await expect.poll(() => currentScreen(page)).toBe(2)
    await scrollToProgress(page, 1)
    await expect.poll(() => currentScreen(page)).toBe(DEVICE_SHOT_COUNT - 1)
    await scrollToProgress(page, 0)
    await expect.poll(() => currentScreen(page)).toBe(0)
  })

  test('the progress variable follows scroll', async ({ page }) => {
    await page.goto('')
    expect(await progressVar(page)).toBe(0)
    await scrollToProgress(page, MID_PROGRESS)
    await expect.poll(() => progressVar(page)).toBeGreaterThan(0.3)
    await scrollToProgress(page, 1)
    await expect.poll(() => progressVar(page)).toBeGreaterThan(0.9)
  })

  test('the device rotates with scroll', async ({ page }) => {
    await page.goto('')
    await scrollToProgress(page, 0)
    const start = await page.locator('.device').evaluate((el) => getComputedStyle(el).transform)
    await scrollToProgress(page, 0.4)
    await expect
      .poll(() => page.locator('.device').evaluate((el) => getComputedStyle(el).transform))
      .not.toBe(start)
    const mid = await page.locator('.device').evaluate((el) => getComputedStyle(el).transform)
    expect(mid).toMatch(/^matrix3d/)
  })

  test('the scene is hidden from assistive tech and a short description exists', async ({ page }) => {
    await page.goto('')
    await expect(page.locator(SCENE)).toHaveAttribute('aria-hidden', 'true')
    await expect(page.locator('.hero .sr-only')).toHaveCount(1)
    await expect(page.locator('.hero .sr-only')).not.toBeEmpty()
  })

  test('no frame-sequence assets are requested any more', async ({ page }) => {
    const urls = seqRequests(page)
    await page.goto('')
    await settle(page)
    await scrollToProgress(page, 1)
    await page.waitForTimeout(QUIET_MS)
    expect(urls).toEqual([])
  })

  test('hero links and buttons stay focusable and ahead of the page content in DOM order', async ({ page }) => {
    await page.goto('')
    // The real Tab loop is covered in home.spec.ts. WebKit skips links on Tab, so this checks focus() directly.
    const report = await page.evaluate(() => {
      // Links inside the closed Download CV menu cannot take focus, so they are not counted.
      const els = Array.from(document.querySelectorAll<HTMLElement>('.intro a[href], .intro summary')).filter((el) => !el.closest('details:not([open])') || el.tagName === 'SUMMARY')
      return els.map((el) => {
        el.focus()
        return { focused: document.activeElement === el, tabindex: el.getAttribute('tabindex') }
      })
    })
    expect(report.length).toBeGreaterThanOrEqual(3)
    for (const item of report) {
      expect(item.focused).toBe(true)
      expect(item.tabindex).toBeNull()
    }
  })

  for (const width of OVERFLOW_WIDTHS) {
    test('no horizontal overflow at ' + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('')
      await settle(page)
      await scrollToProgress(page, MID_PROGRESS)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow).toBeLessThanOrEqual(0)
    })
  }

  test('no console errors, warnings or failed requests while scrubbing', async ({ page }) => {
    const problems: string[] = []
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') problems.push('console.' + m.type() + ': ' + m.text())
    })
    page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
    page.on('requestfailed', (r) => problems.push('requestfailed: ' + r.url()))
    page.on('response', (r) => {
      if (r.status() >= 400) problems.push('http ' + r.status() + ': ' + r.url())
    })
    await page.goto('')
    await expect(page.locator(SCENE)).toHaveCount(1)
    await scrollToProgress(page, MID_PROGRESS)
    await scrollToProgress(page, 1)
    await settle(page)
    expect(problems).toEqual([])
  })

  for (const theme of THEMES) {
    test('hero text contrast is at least 4.5:1 on its own surface (' + theme + ')', async ({ page }) => {
      await setStoredTheme(page, theme)
      await page.goto('')
      const rows = await page.evaluate((selectors) => {
        const opaque = (c: string) => !/^rgba\(.*,\s*0\)$/.test(c) && c !== 'transparent'
        return selectors.map((sel) => {
          const el = document.querySelector<HTMLElement>(sel)!
          let bg = ''
          for (let node: HTMLElement | null = el; node; node = node.parentElement) {
            const c = getComputedStyle(node).backgroundColor
            if (opaque(c)) {
              bg = c
              break
            }
          }
          return { sel, fg: getComputedStyle(el).color, bg }
        })
      }, TEXT_SELECTORS)
      for (const row of rows) {
        expect(row.bg, row.sel + ' has an opaque surface').not.toBe('')
        expect(contrastRatio(row.fg, row.bg), row.sel + ' ' + row.fg + ' on ' + row.bg).toBeGreaterThanOrEqual(CONTRAST_MIN)
      }
    })

    test('axe reports no serious or critical violations on the hero (' + theme + ')', async ({ page }) => {
      await setStoredTheme(page, theme)
      await page.goto('')
      await expect(page.locator(SCENE)).toHaveCount(1)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      const blocking = results.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => v.id + ' (' + v.impact + ', ' + v.nodes.length + ' nodes)')
      expect(blocking).toEqual([])
    })
  }
})

test.describe('hero with prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('settles to the static pose, stops scrubbing and keeps one screen', async ({ page }) => {
    await page.goto('')
    await settle(page)
    await scrollToProgress(page, MID_PROGRESS)
    await page.waitForTimeout(QUIET_MS)
    await expect(page.locator(SCENE)).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // The script detaches: no data-screen and no progress variable are written.
    await expect(page.locator(SCENE)).not.toHaveAttribute(DEVICE_SCREEN_ATTR, /.*/)
    expect(await progressVar(page)).toBe(0)
    const trackHeight = await page.evaluate(() => document.querySelector<HTMLElement>('.hero')!.offsetHeight / window.innerHeight)
    expect(trackHeight).toBeLessThan(2)
  })
})

test.describe('hero without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('shows the settled device and the headline, with no canvas', async ({ page }) => {
    await page.goto('')
    await page.waitForLoadState('load')
    await expect(page.locator(SCENE)).toBeAttached()
    await expect(page.locator('.device-shot[data-shot="0"]')).toBeAttached()
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})