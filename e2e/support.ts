import { readdirSync } from 'node:fs'
import path from 'node:path'
import type { Page } from '@playwright/test'

export type Theme = 'light' | 'dark'
export const THEMES: Theme[] = ['light', 'dark']
export const THEME_STORAGE_KEY = 'theme'
export const VIEWPORT_WIDTHS = [320, 390, 768, 1024, 1440]
// Slugs come from the built site. The data module reads import.meta.env, which only Vite provides, so
// Playwright cannot import it. The integration layer checks dist/work against portfolioData.
export const PROJECT_IDS = readdirSync(path.resolve(process.cwd(), 'dist', 'work')).sort()
export const CONTENT_ROUTES = ['', ...PROJECT_IDS.map((id) => 'work/' + id + '/')]
export const WORK_BACK_LABEL = 'All work'
export const NOT_FOUND_HEADING = 'Page not found'

const SETTLE_TIMEOUT_MS = 10000

// Waits for the page to go quiet after navigation. Playwright discourages 'networkidle' and, with 8 workers,
// Firefox very occasionally never reports it (2 of 2130 runs, 0 of 30 in isolation). A quiet wait that does not
// arrive within the bound is therefore not a failure by itself: the console and request listeners and the
// assertions around the call decide the verdict.
export async function settle(page: Page): Promise<void> {
  await page.waitForLoadState('load')
  await page.waitForLoadState('networkidle', { timeout: SETTLE_TIMEOUT_MS }).catch(() => undefined)
}

// Sets the stored theme before each navigation of this page.
export async function setStoredTheme(page: Page, theme: Theme): Promise<void> {
  await page.addInitScript((t: string) => window.localStorage.setItem('theme', t), theme)
}

export function parseRgb(css: string): [number, number, number] {
  const parts = (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0]
}

function channel(v: number): number {
  const s = v / 255
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

export function luminance(css: string): number {
  const [r, g, b] = parseRgb(css)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

// WCAG contrast ratio between two computed rgb() colours.
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}
