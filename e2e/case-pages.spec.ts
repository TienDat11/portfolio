import { expect, test } from '@playwright/test'
import { PROJECT_IDS, WORK_BACK_LABEL } from './support'

// One page per flow type (a FlowFigure case page) plus the two shortest case pages (no figure).
// No console errors, no failed requests and axe in light and dark are already asserted for every
// case page by quality.spec.ts ("every content page"), so they are not repeated here.
const CASE_PAGES = [
  { slug: 'uniguide-ai-v2', h1: 'UniGuide AI v2 — RAG Platform for University Admissions', kind: 'flow' },
  { slug: 'crosstechedu-crm', h1: 'Crosstechedu Apartment CRM & Real-Estate RAG', kind: 'flow' },
  { slug: 'tennis-analytics', h1: 'Tennis Match Analytics — Computer Vision Pipeline', kind: 'flow' },
  { slug: 'facefind', h1: 'FaceFind — Face Recognition & Photo Retrieval', kind: 'flow' },
  { slug: 'mail-infrastructure', h1: 'Enterprise Self-Hosted Mail & Cloud Infrastructure', kind: 'short' },
  { slug: 'family-health', h1: 'Family Health — Home-Services Marketplace', kind: 'short' },
]
const OVERFLOW_WIDTHS = [320, 390]
const VIEWPORT_HEIGHT = 900

test.describe('case pages', () => {
  test('the sampled slugs exist in the build', () => {
    for (const { slug } of CASE_PAGES) expect(PROJECT_IDS, slug).toContain(slug)
  })

  for (const { slug, h1, kind } of CASE_PAGES) {
    const route = 'work/' + slug + '/'

    test('h1 is the project title on ' + slug + ' (' + kind + ')', async ({ page }) => {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1)
    })

    for (const width of OVERFLOW_WIDTHS) {
      test('no horizontal overflow at ' + width + 'px on ' + slug, async ({ page }) => {
        await page.setViewportSize({ width, height: VIEWPORT_HEIGHT })
        await page.goto(route)
        await page.waitForLoadState('networkidle')
        // The flow figure hydrates when it scrolls into view; reach it so its final layout is measured.
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
        await page.waitForLoadState('networkidle')
        const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, inner: window.innerWidth }))
        expect(widths.doc, 'documentElement.scrollWidth vs innerWidth').toBeLessThanOrEqual(widths.inner)
        expect(widths.body, 'body.scrollWidth vs innerWidth').toBeLessThanOrEqual(widths.inner)
      })
    }

    test('"' + WORK_BACK_LABEL + '" link returns to the work grid from ' + slug, async ({ page }) => {
      await page.goto(route)
      const back = page.getByRole('link', { name: WORK_BACK_LABEL, exact: true })
      await expect(back).toHaveCount(1)
      await expect(back).toHaveAttribute('href', /\/portfolio\/#projects$/)
      await back.click()
      await expect(page).toHaveURL(/\/portfolio\/#projects$/)
      await expect(page.locator('#projects')).toBeInViewport()
    })

    test('og:image meta is present and its file is served on ' + slug, async ({ page }) => {
      await page.goto(route)
      const og = await page.locator('meta[property="og:image"]').getAttribute('content')
      expect(og, 'og:image content').toMatch(new RegExp('^https://[^/]+/portfolio/og/' + slug + '\\.png$'))
      // The content URL is on the production origin; fetch the same file from the local preview instead.
      const file = new URL(og ?? '').pathname.replace(/^\/portfolio\//, '')
      const res = await page.request.get(file)
      expect(res.status()).toBe(200)
      expect(res.headers()['content-type']).toContain('image/png')
      expect((await res.body()).length).toBeGreaterThan(0)
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', og ?? '')
    })
  }
})
