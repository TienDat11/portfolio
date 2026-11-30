import { expect, test, type Page } from '@playwright/test'
import { VIEWPORT_WIDTHS, settle } from './support'

// Layout and presentation checks from the UI review: case gutters, anchor offsets, project cards,
// phone hero, phone flow text and the back link.
const CASE_SLUGS = ['uniguide-ai-v2', 'tennis-analytics', 'facefind']
const ANCHOR_WIDTHS = [390, 320]
const ANCHORS = [
  { link: 'Work', id: 'projects' },
  { link: 'Experience', id: 'experience' },
  { link: 'Skills', id: 'skills' },
  { link: 'Contact', id: 'contact' },
]
const PHONE_HERO = { width: 320, height: 568 }
const FLOW_MIN_TEXT_PX = { 320: 11, 390: 12 } as const
const CARD_WIDTHS = [1440, 390]
const VIEWPORT_HEIGHT = 900
const BACK_GAP_MIN_PX = 4
const SCROLL_SETTLE_MS = 100
const SCROLL_SETTLE_TRIES = 50
const FORBIDDEN_HOME_TEXT = ['Source:', 'showcase[', 'profile.']

async function settleScroll(page: Page): Promise<void> {
  let last = -1
  for (let i = 0; i < SCROLL_SETTLE_TRIES; i++) {
    const y = await page.evaluate(() => window.scrollY)
    if (y === last) return
    last = y
    await page.waitForTimeout(SCROLL_SETTLE_MS)
  }
}

test.describe('case page gutters', () => {
  for (const slug of CASE_SLUGS) {
    for (const width of VIEWPORT_WIDTHS) {
      test('content starts at or after the header brand at ' + width + 'px on ' + slug, async ({ page }) => {
        await page.setViewportSize({ width, height: VIEWPORT_HEIGHT })
        await page.goto('work/' + slug + '/')
        const edges = await page.evaluate(() => ({
          brand: document.querySelector('.brand')!.getBoundingClientRect().left,
          h1: document.querySelector('h1')!.getBoundingClientRect().left,
        }))
        expect(edges.h1, 'h1 left edge').toBeGreaterThan(0)
        expect(edges.h1, 'h1 left edge vs brand').toBeGreaterThanOrEqual(edges.brand)
      })
    }
  }
})

test.describe('anchor navigation below the sticky header', () => {
  for (const width of ANCHOR_WIDTHS) {
    for (const { link, id } of ANCHORS) {
      test(link + ' heading is fully visible below the header at ' + width + 'px', async ({ page }) => {
        await page.setViewportSize({ width, height: VIEWPORT_HEIGHT })
        await page.goto('')
        await settle(page)
        await page.locator('.site-nav').getByRole('link', { name: link, exact: true }).click()
        await settleScroll(page)
        const box = await page.evaluate((sectionId) => {
          const h2 = document.querySelector('#' + sectionId + ' h2')!.getBoundingClientRect()
          return { top: h2.top, bottom: h2.bottom, header: document.querySelector('.site-header')!.getBoundingClientRect().bottom }
        }, id)
        expect(box.top, 'h2 top vs header bottom').toBeGreaterThanOrEqual(box.header)
        expect(box.bottom, 'h2 bottom vs viewport').toBeLessThanOrEqual(VIEWPORT_HEIGHT)
      })
    }
  }

  test('"All work" from a case page lands on the Projects heading below the header at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: VIEWPORT_HEIGHT })
    await page.goto('work/' + CASE_SLUGS[0] + '/')
    await page.getByRole('link', { name: 'All work', exact: true }).click()
    await page.waitForURL(/#projects$/)
    await settleScroll(page)
    const box = await page.evaluate(() => ({
      top: document.querySelector('#projects h2')!.getBoundingClientRect().top,
      header: document.querySelector('.site-header')!.getBoundingClientRect().bottom,
    }))
    expect(box.top).toBeGreaterThanOrEqual(box.header)
  })
})

test.describe('project cards', () => {
  for (const width of CARD_WIDTHS) {
    test('no blank media box, equal heights per row and no truncated excerpt at ' + width + 'px', async ({ page }) => {
      await page.setViewportSize({ width, height: VIEWPORT_HEIGHT })
      await page.goto('')
      await expect(page.locator('.project-media')).toHaveCount(0)
      const cards = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.project-card')].map((c) => {
          const r = c.getBoundingClientRect()
          const ex = c.querySelector<HTMLElement>('.project-excerpt')!
          return {
            top: Math.round(r.top + window.scrollY),
            height: Math.round(r.height),
            track: c.querySelector('.project-track')?.textContent?.trim() ?? null,
            linked: c.classList.contains('is-linked'),
            title: c.querySelector('.project-title')!.textContent,
            clipped: ex.scrollHeight > ex.clientHeight,
          }
        }),
      )
      expect(cards.length).toBeGreaterThan(0)
      for (const c of cards.filter((x) => x.linked)) expect(c.track, c.title ?? '').toBeTruthy()
      const rows = new Map<number, number[]>()
      for (const c of cards) rows.set(c.top, [...(rows.get(c.top) ?? []), c.height])
      for (const [top, heights] of rows) expect(new Set(heights).size, 'row at ' + top + ': ' + heights.join(',')).toBe(1)
      expect(cards.filter((c) => c.clipped).map((c) => c.title), 'cards whose excerpt is truncated').toEqual([])
    })
  }
})

test.describe('home copy', () => {
  test('shows no source line or code identifiers', async ({ page }) => {
    await page.goto('')
    const text = await page.locator('body').innerText()
    for (const bad of FORBIDDEN_HOME_TEXT) expect(text, bad).not.toContain(bad)
  })
})

test.describe('phone hero', () => {
  test('all hero buttons are fully inside the viewport and the panel does not scroll at 320x568', async ({ page }) => {
    await page.setViewportSize(PHONE_HERO)
    await page.goto('')
    await settle(page)
    const boxes = await page.evaluate(() => {
      const rect = (s: string) => document.querySelector(s)!.getBoundingClientRect().toJSON() as DOMRect
      const panel = document.querySelector<HTMLElement>('.hero-panel')!
      return {
        buttons: ['.hero-actions .btn-primary', '.hero-actions .btn-secondary', '.cv-menu summary'].map(rect),
        header: rect('.site-header').bottom,
        panelScrolls: panel.scrollHeight > panel.clientHeight,
      }
    })
    expect(boxes.panelScrolls, 'hero panel has an inner scroller').toBe(false)
    for (const b of boxes.buttons) {
      expect(b.left).toBeGreaterThanOrEqual(0)
      expect(b.right).toBeLessThanOrEqual(PHONE_HERO.width)
      expect(b.top).toBeGreaterThanOrEqual(boxes.header)
      expect(b.bottom).toBeLessThanOrEqual(PHONE_HERO.height)
    }
  })
})

test.describe('flow figure text on phones', () => {
  for (const [widthKey, min] of Object.entries(FLOW_MIN_TEXT_PX)) {
    test('rendered text is at least ' + min + 'px at ' + widthKey + 'px', async ({ page }) => {
      await page.setViewportSize({ width: Number(widthKey), height: VIEWPORT_HEIGHT })
      await page.goto('work/tennis-analytics/')
      await page.locator('.case-figure').scrollIntoViewIfNeeded()
      await expect(page.locator('.flow-svg')).toBeVisible()
      // The island renders the wide layout first, then switches to the stacked one once it measures its width.
      await expect
        .poll(() =>
          page.evaluate(() => {
            const svg = document.querySelector('.flow-svg') as unknown as SVGSVGElement
            const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
            return Math.min(...[...svg.querySelectorAll('text')].map((t) => parseFloat(getComputedStyle(t).fontSize) * scale))
          }),
        )
        .toBeGreaterThanOrEqual(min)
    })
  }
})

test.describe('case pager', () => {
  test('the back link has a visible gap between the arrow and its label', async ({ page }) => {
    await page.goto('work/' + CASE_SLUGS[0] + '/')
    const gap = await page.evaluate(() => {
      const link = document.querySelector('.back-link')!
      const arrow = link.querySelector('span')!.getBoundingClientRect()
      const label = [...link.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()).pop()!
      const range = document.createRange()
      range.selectNodeContents(label)
      return range.getBoundingClientRect().left - arrow.right
    })
    expect(gap).toBeGreaterThanOrEqual(BACK_GAP_MIN_PX)
  })
})
