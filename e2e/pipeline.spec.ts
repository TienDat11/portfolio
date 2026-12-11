import { expect, test, type Page } from '@playwright/test'
import { flowFor } from '@/data/flows'
import { HERO_PROJECT_ID } from '@/constants/projects'
import { PIPELINE_SCROLL_VH_PER_STEP } from '@/constants/pipeline'

const stages = flowFor(HERO_PROJECT_ID)!.stages
const ACTIVE = '.pipeline-step[data-active="true"]'

async function scrollToSection(page: Page, progress: number): Promise<void> {
  await page.evaluate((p) => {
    const el = document.querySelector<HTMLElement>('.pipeline')!
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * p, behavior: 'instant' })
  }, progress)
}

test.describe('pipeline act', () => {
  test('lists every stage in order', async ({ page }) => {
    await page.goto('')
    await expect(page.locator('.pipeline-step h3')).toHaveText(stages.map((s) => s.label))
  })

  test('active step follows scroll and survives a resize', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('')
    await scrollToSection(page, 0)
    await expect(page.locator(ACTIVE + ' h3')).toHaveText(stages[0]!.label)
    await scrollToSection(page, 1)
    await expect(page.locator(ACTIVE + ' h3')).toHaveText(stages.at(-1)!.label)
    await page.setViewportSize({ width: 1200, height: 800 })
    await scrollToSection(page, 1)
    await expect(page.locator(ACTIVE)).toHaveCount(1)
    await expect(page.locator(ACTIVE + ' h3')).toHaveText(stages.at(-1)!.label)
  })

  test('each step gets an equal share of the scroll', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('')
    const share = 1 / stages.length
    await scrollToSection(page, share - 0.02)
    await expect(page.locator(ACTIVE + ' h3')).toHaveText(stages[0]!.label)
    await scrollToSection(page, share + 0.02)
    await expect(page.locator(ACTIVE + ' h3')).toHaveText(stages[1]!.label)
  })

  test('the track is one scroll share per stage tall', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('')
    const vh = await page.evaluate(() => document.querySelector<HTMLElement>('.pipeline')!.getBoundingClientRect().height / window.innerHeight * 100)
    expect(Math.round(vh)).toBe(stages.length * PIPELINE_SCROLL_VH_PER_STEP)
  })

  test('a result line shows the RAG faithfulness figure', async ({ page }) => {
    await page.goto('')
    await expect(page.locator('.pipeline-result')).toContainText(/0\.96 faithfulness \(RAGAS, LLM-judged\) on 86 evaluation questions/)
  })

  test('does not pin on a short screen', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 })
    await page.goto('')
    await expect(page.locator('.pipeline-stage')).toHaveCSS('position', 'static')
    await expect(page.locator(ACTIVE)).toHaveCount(0)
  })
})

test.describe('pipeline with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('stays a static list', async ({ page }) => {
    await page.goto('')
    await expect(page.locator('.pipeline-stage')).toHaveCSS('position', 'static')
    await expect(page.locator(ACTIVE)).toHaveCount(0)
  })
})

test.describe('pipeline without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('shows all steps', async ({ page }) => {
    await page.goto('')
    for (const step of await page.locator('.pipeline-step').all()) await expect(step).toBeVisible()
  })
})
