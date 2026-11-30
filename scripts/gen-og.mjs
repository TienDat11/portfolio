// Generates the 1200x630 Open Graph PNGs in public/og from site data and the CSS design tokens.
// Run by hand: node scripts/gen-og.mjs. The PNGs are committed, so the build stays offline.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createServer } from 'vite'
import { chromium } from '@playwright/test'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src')
const OUT = join(ROOT, 'public', 'og')
const TEMPLATE = join(ROOT, 'scripts', 'og-template.html')
const FONT_DIR = join(ROOT, 'node_modules', '@fontsource')
const FONT_CSS = [['space-grotesk', 400], ['space-grotesk', 500], ['space-grotesk', 600], ['space-grotesk', 700], ['jetbrains-mono', 400], ['jetbrains-mono', 500]]
const MAX_FILE_BYTES = 300 * 1024
const MAX_TOTAL_BYTES = 5 * 1024 * 1024

// Reads the colour tokens from global.css, so no colour literal lives in this script or the template.
function parseBlocks(css) {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1].trim(),
    decls: Object.fromEntries([...m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((d) => [d[1], d[2].trim()])),
  }))
}
const css = readFileSync(join(SRC, 'styles', 'global.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const blocks = parseBlocks(css)
const light = blocks.find((b) => b.selector.includes('data-theme="light"') && b.decls['--bg'])?.decls
const dark = blocks.find((b) => b.selector.includes('data-theme="dark"') && b.decls['--bg'])?.decls
if (!light || !dark) throw new Error('gen-og: light or dark token block not found in global.css: ' + blocks.map((b) => b.selector).join(' | '))
const need = (decls, name) => {
  if (!decls[name]) throw new Error('gen-og: token ' + name + ' missing')
  return decls[name]
}
const tokens = {
  '--og-bg': need(light, '--bg'),
  '--og-surface': need(light, '--surface'),
  '--og-fg': need(light, '--fg'),
  '--og-fg-soft': need(light, '--fg-2'),
  '--og-accent': need(light, '--accent'),
  '--og-border': need(light, '--border-ui'),
  '--og-night': need(dark, '--bg'),
}
const tokenBlock = Object.entries(tokens).map(([k, v]) => '  ' + k + ': ' + v + ';').join('\n')

const fontLinks = FONT_CSS.map(([fam, w]) => {
  const file = join(FONT_DIR, fam, w + '.css')
  if (!existsSync(file)) throw new Error('gen-og: missing font ' + file)
  return '<link rel="stylesheet" href="' + pathToFileURL(file).href + '">'
}).join('\n')

// Site data and selectors are loaded from src through Vite, so there is one source of truth.
const server = await createServer({
  configFile: false,
  root: ROOT,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false },
  resolve: { alias: [{ find: /^@\//, replacement: SRC + '/' }] },
})
let mods
try {
  mods = {
    portfolio: await server.ssrLoadModule('/src/data/portfolio.ts'),
    site: await server.ssrLoadModule('/src/constants/site.ts'),
    seo: await server.ssrLoadModule('/src/constants/seo.ts'),
    labels: await server.ssrLoadModule('/src/constants/labels.ts'),
    app: await server.ssrLoadModule('/src/application/seo.ts'),
  }
} finally {
  await server.close()
}
const { profile, projects } = mods.portfolio.portfolioData
const { TRACK_LABEL } = mods.labels
const { SITE_SHORT_NAME } = mods.site
const { OG_HOME_NAME, OG_LINE_MAX, OG_TAG_MAX, OG_IMAGE_WIDTH_PX, OG_IMAGE_HEIGHT_PX } = mods.seo
const { metaDescription } = mods.app

const jobs = [
  {
    slug: OG_HOME_NAME,
    kicker: SITE_SHORT_NAME,
    title: profile.name,
    line: metaDescription(profile.tagline, profile.name, OG_LINE_MAX, 0),
    tags: [...new Set(projects.map((p) => TRACK_LABEL[p.track]))],
    footer: profile.location,
  },
  ...projects.map((p) => ({
    slug: p.id,
    kicker: TRACK_LABEL[p.track],
    title: p.title,
    line: metaDescription(p.description, p.title, OG_LINE_MAX, 0),
    tags: p.tech.slice(0, OG_TAG_MAX),
    footer: profile.name,
  })),
]

const template = readFileSync(TEMPLATE, 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const render = (job) => template
  .replace('{{FONTS}}', () => fontLinks)
  .replace('{{TOKENS}}', () => tokenBlock)
  .replace('{{WIDTH}}', () => String(OG_IMAGE_WIDTH_PX))
  .replace('{{HEIGHT}}', () => String(OG_IMAGE_HEIGHT_PX))
  .replace('{{KICKER}}', () => esc(job.kicker))
  .replace('{{TITLE}}', () => esc(job.title))
  .replace('{{LINE}}', () => esc(job.line))
  .replace('{{TAGS}}', () => job.tags.map((t) => '<span class="tag">' + esc(t) + '</span>').join(''))
  .replace('{{FOOTER}}', () => esc(job.footer))

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const report = []
try {
  const page = await browser.newPage({ viewport: { width: OG_IMAGE_WIDTH_PX, height: OG_IMAGE_HEIGHT_PX }, deviceScaleFactor: 1 })
  for (const job of jobs) {
    const htmlPath = join(tmpdir(), 'og-' + job.slug + '.html')
    writeFileSync(htmlPath, render(job))
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    const out = join(OUT, job.slug + '.png')
    await page.screenshot({ path: out, type: 'png' })
    const bytes = statSync(out).size
    if (bytes > MAX_FILE_BYTES) throw new Error('gen-og: ' + job.slug + '.png is ' + bytes + ' bytes')
    report.push(job.slug + '.png ' + bytes)
  }
} finally {
  await browser.close()
}
const total = jobs.reduce((n, j) => n + statSync(join(OUT, j.slug + '.png')).size, 0)
if (total > MAX_TOTAL_BYTES) throw new Error('gen-og: public/og is ' + total + ' bytes')
console.log(report.join('\n'))
console.log('total ' + total + ' bytes, ' + jobs.length + ' images')
