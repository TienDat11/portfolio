import { expect, test } from '@playwright/test'
import { FEATURED_PROJECT_IDS } from '@/constants/projects'
import { PROJECT_IDS, THEMES, VIEWPORT_WIDTHS, WORK_BACK_LABEL, luminance, setStoredTheme } from './support'

const MIN_FOCUS_STOPS = 8
const KEYBOARD_STEPS = 40
// WebKit (Safari and Mobile Safari) does not move focus to <a> elements on plain Tab unless
// "Press Tab to highlight each item" is enabled, so Tab and Alt+Tab reach only about 3 controls
// in Playwright. WebKit projects therefore check the focusables programmatically (DOM order,
// no positive tabindex, visible focus ring) instead of pressing Tab. Chromium and Firefox keep
// the real Tab loop. The >= MIN_FOCUS_STOPS assertion applies to every project.
const WEBKIT_PROJECTS = ['webkit', 'Mobile Safari']
const FOCUSABLE_SELECTOR = 'a[href], button, [tabindex]:not([tabindex="-1"])'

test.describe('home journey', () => {
  test('card, Read, case page, then back to all work', async ({ page }) => {
    await page.goto('')
    const grid = page.locator('.project-grid').first()
    await grid.locator('.read-link').first().click()
    await expect(page).toHaveURL(/\/portfolio\/work\/[a-z0-9-]+\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.getByRole('link', { name: WORK_BACK_LABEL, exact: true }).click()
    await expect(page).toHaveURL(/\/portfolio\/(#projects)?$/)
  })
})

test('a deep link shows final figures and visible cards', async ({ page }) => {
  await page.goto('#projects')
  await page.locator('.metric-value').first().scrollIntoViewIfNeeded()
  await expect(page.locator('.metric-value').first()).toHaveText('2.5+ years')
  for (const card of await page.locator('.project-card').all()) {
    await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect(card).toHaveCSS('opacity', '1')
  }
})

test('the three impact cards sit in one row inside the first screen at 390x844', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('')
  const cards = page.locator('.metric-card')
  await expect(cards).toHaveCount(3)
  const boxes = await cards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))
  expect(new Set(boxes.map((b) => Math.round(b.top))).size).toBe(1)
  for (const box of boxes) {
    expect(box.top).toBeGreaterThanOrEqual(0)
    expect(box.bottom).toBeLessThanOrEqual(844)
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('the impact cards do not overflow horizontally at 320px wide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('')
  const cards = page.locator('.metric-card')
  await expect(cards).toHaveCount(3)
  const boxes = await cards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))
  expect(new Set(boxes.map((b) => Math.round(b.top))).size).toBe(1)
  for (const box of boxes) {
    expect(box.right).toBeLessThanOrEqual(320)
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test.describe('keyboard', () => {
  test('Tab order reaches interactive controls and each one shows a focus ring', async ({ page }) => {
    await page.goto('')
    const labels = new Set<string>()
    if (WEBKIT_PROJECTS.includes(test.info().project.name)) {
      const report = await page.evaluate((selector) => {
        // Content of a closed <details> (the Download CV menu) cannot take focus, so it is not counted.
        const els = Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((el) => !el.closest('details:not([open])'))
        const positive = els.filter((el) => Number(el.getAttribute('tabindex')) > 0).length
        const stops = els.map((el) => {
          el.focus()
          const s = getComputedStyle(el)
          const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow !== 'none' && s.boxShadow !== '')
          const label = (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 60)
          return { label, ring, active: document.activeElement === el }
        })
        return { positive, stops }
      }, FOCUSABLE_SELECTOR)
      expect(report.positive, 'elements with positive tabindex').toBe(0)
      for (const stop of report.stops) {
        expect(stop.active, 'focus did not move to ' + stop.label).toBe(true)
        expect(stop.ring, 'no focus ring on ' + stop.label).toBe(true)
        labels.add(stop.label)
      }
      expect(labels.size).toBeGreaterThanOrEqual(MIN_FOCUS_STOPS)
      return
    }
    for (let i = 0; i < KEYBOARD_STEPS; i++) {
      await page.keyboard.press('Tab')
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null
        if (!el || el === document.body) return null
        const s = getComputedStyle(el)
        const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow !== 'none' && s.boxShadow !== '')
        return { label: (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 60), ring }
      })
      if (info) {
        labels.add(info.label)
        expect(info.ring, 'no focus ring on ' + info.label).toBe(true)
      }
    }
    expect(labels.size).toBeGreaterThanOrEqual(MIN_FOCUS_STOPS)
  })
})

test.describe('theme', () => {
  test('toggle persists across reload and navigation', async ({ page }) => {
    await page.goto('')
    await page.locator('#theme-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.locator('.read-link').first().click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    expect(await page.evaluate(() => window.localStorage.getItem('theme'))).toBe('dark')
  })

  for (const theme of THEMES) {
    test('stored ' + theme + ' theme is applied before DOMContentLoaded (no flash)', async ({ page }) => {
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          ;(window as unknown as { firstTheme: string | null }).firstTheme = document.documentElement.getAttribute('data-theme')
        }, { once: true })
      })
      await setStoredTheme(page, theme)
      await page.goto('')
      const first = await page.evaluate(() => (window as unknown as { firstTheme: string | null }).firstTheme)
      expect(first).toBe(theme)
    })
  }
})

test.describe('system colour scheme', () => {
  test.use({ colorScheme: 'dark' })
  test('dark system preference with no stored theme gives a dark page', async ({ page }) => {
    await page.goto('')
    expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(luminance(bg)).toBeLessThan(0.1)
  })
})

test.describe('light system preference', () => {
  test.use({ colorScheme: 'light' })
  test('light system preference with no stored theme gives a light page', async ({ page }) => {
    await page.goto('')
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(luminance(bg)).toBeGreaterThan(0.8)
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  for (const route of ['', 'work/' + PROJECT_IDS[0] + '/']) {
    test('no running CSS animations when reduce is set on ' + (route || 'home'), async ({ page }) => {
      await page.goto(route)
      expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
      const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)
      expect(running).toBe(0)
    })
  }
})

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('home is readable and every card links to its case page', async ({ page }) => {
    await page.goto('')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('.project-grid.is-featured .project-card')).toHaveCount(FEATURED_PROJECT_IDS.length)
    for (const id of PROJECT_IDS) await expect(page.locator('#projects a[href$="work/' + id + '/"]')).toBeVisible()
  })
  test('a case page is readable without JavaScript', async ({ page }) => {
    await page.goto('work/' + PROJECT_IDS[0] + '/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: WORK_BACK_LABEL, exact: true })).toBeVisible()
    await expect(page.locator('.case-pager .back-link')).toHaveAttribute('href', /#projects$/)
    expect((await page.locator('body').innerText()).trim().length).toBeGreaterThan(0)
  })
})

test.describe('layout', () => {
  for (const theme of THEMES) {
    for (const width of VIEWPORT_WIDTHS) {
      test('no horizontal overflow and equal card heights at ' + width + 'px, ' + theme, async ({ page }) => {
        await setStoredTheme(page, theme)
        await page.setViewportSize({ width, height: 900 })
        await page.goto('')
        const result = await page.evaluate(() => {
          const overflow = document.documentElement.scrollWidth > window.innerWidth
          let maxSpread = 0
          for (const grid of Array.from(document.querySelectorAll<HTMLElement>('.project-grid'))) {
            const rows = new Map<number, number[]>()
            for (const card of Array.from(grid.querySelectorAll<HTMLElement>('.project-card'))) {
              const r = card.getBoundingClientRect()
              const key = Math.round(r.top)
              rows.set(key, [...(rows.get(key) ?? []), r.height])
            }
            for (const heights of rows.values()) maxSpread = Math.max(maxSpread, Math.max(...heights) - Math.min(...heights))
          }
          return { overflow, maxSpread }
        })
        expect(result.overflow).toBe(false)
        expect(result.maxSpread).toBe(0)
      })
    }
  }
})

test.describe('scroll animations', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'view timelines are asserted in Chromium only')

  test('progress bar and reveals run, and a card fades in as it enters', async ({ page }) => {
    await page.goto('#projects')
    const card = page.locator('.project-card').first()
    const opacityOf = (el: Element) => Number(getComputedStyle(el).opacity)
    await expect(card).toHaveCSS('animation-name', 'reveal')
    expect(await page.evaluate(() => getComputedStyle(document.body, '::before').animationName)).toBe('progress')

    // Just entering: the card's top edge sits 20% of its height above the bottom of the viewport.
    await card.evaluate((el) => {
      const r = el.getBoundingClientRect()
      window.scrollTo({ top: window.scrollY + r.top - (window.innerHeight - 0.2 * r.height), behavior: 'instant' })
    })
    await expect.poll(() => card.evaluate(opacityOf)).toBeGreaterThan(0)
    expect(await card.evaluate(opacityOf)).toBeLessThan(1)

    // Centred: fully visible.
    await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect.poll(() => card.evaluate(opacityOf)).toBe(1)
  })
})
