import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { HERO_CANVAS_FRAME_ATTR, HERO_CANVAS_READY_ATTR, HERO_FRAME_COUNT, HERO_INITIAL_FRAME_CAP, HERO_SEQ_URL_FRAGMENT } from '@/constants/hero'
import { THEMES, contrastRatio, settle, setStoredTheme } from './support'

const CONTRAST_MIN = 4.5
const OVERFLOW_WIDTHS = [320, 390, 1440]
const QUIET_MS = 1500
const MID_PROGRESS = 0.5
const READY = 'canvas.hero-canvas[' + HERO_CANVAS_READY_ATTR + '="true"]'
const TEXT_SELECTORS = ['.hero-name', '.hero-title', '.hero-tagline', '.hero-meta li', '.hero-actions .btn-primary', '.hero-actions .btn-secondary']

function seqRequests(page: Page): string[] {
  const urls: string[] = []
  page.on('request', (r) => {
    if (r.url().includes(HERO_SEQ_URL_FRAGMENT)) urls.push(r.url())
  })
  return urls
}

async function currentFrame(page: Page): Promise<number> {
  return Number((await page.locator('canvas.hero-canvas').getAttribute(HERO_CANVAS_FRAME_ATTR)) ?? '0')
}

async function scrollToProgress(page: Page, progress: number): Promise<void> {
  await page.evaluate((p) => {
    const hero = document.querySelector<HTMLElement>('.hero')!
    window.scrollTo(0, (hero.offsetHeight - window.innerHeight) * p)
  }, progress)
}

test.describe('hero scroll stage', () => {
  test('poster is the server-rendered LCP image with size, high priority and no lazy loading', async ({ request }) => {
    const html = await (await request.get('')).text()
    const poster = html.match(/<img[^>]*class="hero-poster"[^>]*>/)?.[0] ?? ''
    expect(poster).toContain('hero-poster.webp')
    expect(poster).toMatch(/width="\d+"/)
    expect(poster).toMatch(/height="\d+"/)
    expect(poster).toContain('fetchpriority="high"')
    expect(poster).not.toContain('loading=')
    expect(html).not.toContain('<canvas')
  })

  test('canvas appears and the frame index grows with scroll', async ({ page }) => {
    await page.goto('')
    await expect(page.locator(READY)).toHaveCount(1)
    const first = await currentFrame(page)
    expect(first).toBe(1)
    await scrollToProgress(page, MID_PROGRESS)
    await expect.poll(() => currentFrame(page)).toBeGreaterThan(first)
    const mid = await currentFrame(page)
    await scrollToProgress(page, 1)
    await expect.poll(() => currentFrame(page)).toBeGreaterThan(mid)
    await scrollToProgress(page, 0)
    await expect.poll(() => currentFrame(page)).toBeLessThan(mid)
  })

  test('canvas is hidden from assistive tech and a short description exists', async ({ page }) => {
    await page.goto('')
    await expect(page.locator('canvas.hero-canvas')).toHaveAttribute('aria-hidden', 'true')
    await expect(page.locator('.hero .sr-only')).toHaveCount(1)
    await expect(page.locator('.hero .sr-only')).not.toBeEmpty()
  })

  test('initial load requests only the first pass, not the whole sequence', async ({ page }) => {
    const urls = seqRequests(page)
    await page.goto('')
    await settle(page)
    await expect(page.locator(READY)).toHaveCount(1)
    await page.waitForTimeout(QUIET_MS)
    expect(urls.length).toBeGreaterThan(0)
    expect(urls.length).toBeLessThanOrEqual(HERO_INITIAL_FRAME_CAP)
    expect(urls.length).toBeLessThan(HERO_FRAME_COUNT.desktop)
  })

  test('hero links and buttons stay focusable and ahead of the page content in DOM order', async ({ page }) => {
    await page.goto('')
    // The real Tab loop is covered in home.spec.ts. WebKit skips links on Tab, so this checks focus() directly.
    const report = await page.evaluate(() => {
      // Links inside the closed Download CV menu cannot take focus, so they are not counted.
      const els = Array.from(document.querySelectorAll<HTMLElement>('.hero a[href], .hero summary')).filter((el) => !el.closest('details:not([open])') || el.tagName === 'SUMMARY')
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
    await expect(page.locator(READY)).toHaveCount(1)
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
      await expect(page.locator(READY)).toHaveCount(1)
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

  test('shows the poster only and makes no /seq/ requests', async ({ page }) => {
    const urls = seqRequests(page)
    await page.goto('')
    await settle(page)
    await scrollToProgress(page, MID_PROGRESS)
    await page.waitForTimeout(QUIET_MS)
    await expect(page.locator('.hero-poster')).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(urls).toEqual([])
    const trackHeight = await page.evaluate(() => document.querySelector<HTMLElement>('.hero')!.offsetHeight / window.innerHeight)
    expect(trackHeight).toBeLessThan(2)
  })
})

test.describe('hero without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('shows the poster and the headline and makes no /seq/ requests', async ({ page }) => {
    const urls = seqRequests(page)
    await page.goto('')
    await page.waitForLoadState('load')
    await expect(page.locator('.hero-poster')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(0)
    expect(urls).toEqual([])
  })
})
