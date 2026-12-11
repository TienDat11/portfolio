import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { type CheerioAPI, load } from 'cheerio'
import { describe, expect, it } from 'vitest'
import { FLOW_PACKET_FILL } from '@/constants/flow'
import { portfolioData } from '@/data/portfolio'

// Reads the real build output. Run through npm run test:integration, which builds first.
const ORIGIN = 'https://tiendat11.github.io'
const BASE = '/portfolio/'
const ABSOLUTE_BASE = ORIGIN + BASE
const DIST = path.resolve(process.cwd(), 'dist')
const TITLE_MAX = 65
const DESCRIPTION_MIN = 50
const DESCRIPTION_MAX = 160
const HEX_IN_STYLE = /#[0-9a-fA-F]{3,8}\b/
const THIRD_PARTY_RESOURCES: [string, string][] = [['img', 'src'], ['script', 'src'], ['link', 'href'], ['iframe', 'src'], ['source', 'src'], ['video', 'src']]

interface SitePage {
  route: string
  url: string
  html: string
  $: CheerioAPI
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

function routeFor(file: string): string {
  const rel = path.relative(DIST, file).split(path.sep).join('/')
  if (rel === 'index.html') return ''
  if (rel.endsWith('/index.html')) return rel.slice(0, -'index.html'.length)
  return rel
}

const pages: SitePage[] = walk(DIST)
  .filter((f) => f.endsWith('.html'))
  .sort()
  .map((file) => {
    const route = routeFor(file)
    const html = readFileSync(file, 'utf8')
    return { route, url: ORIGIN + BASE + route, html, $: load(html) }
  })

const contentRoutes = ['', ...portfolioData.projects.map((p) => 'work/' + p.id + '/')]

// Resolves a reference from a page to a file in dist. External origins are reported, not checked.
function resolveRef(ref: string, pageUrl: string): { external: boolean; exists: boolean } {
  if (!ref || ref.startsWith('#') || /^(mailto|tel|javascript|data):/.test(ref)) return { external: false, exists: true }
  const url = new URL(ref, pageUrl)
  if (url.origin !== ORIGIN) return { external: true, exists: true }
  if (!url.pathname.startsWith(BASE)) return { external: false, exists: false }
  const rel = url.pathname.slice(BASE.length)
  const direct = path.join(DIST, rel)
  const exists = [direct, path.join(direct, 'index.html')].some((c) => existsSync(c) && statSync(c).isFile())
  return { external: false, exists }
}

function headingLevels($: CheerioAPI): number[] {
  return $('h1, h2, h3, h4, h5, h6')
    .toArray()
    .map((el) => Number(el.tagName.slice(1)))
}

describe('build output: pages', () => {
  it('emits home, one page per project and the 404 page', () => {
    expect(pages.map((p) => p.route).sort()).toEqual([...contentRoutes, '404.html'].sort())
  })
  it('shows the agreed experience figure "2.5+ years" on the home page', () => {
    const home = pages.find((p) => p.route === '')
    expect(home?.$.text()).toContain('2.5+ years')
    expect(home?.$.text()).not.toMatch(/\b3\+ years\b/)
  })
  it('has a unique title on every page within the length limit', () => {
    const titles = pages.map((p) => p.$('title').text())
    for (const t of titles) expect(t.length, t).toBeGreaterThan(0)
    for (const t of titles) expect(t.length, t).toBeLessThanOrEqual(TITLE_MAX)
    expect(new Set(titles).size).toBe(titles.length)
  })
  it('gives every page an og:image and twitter:image that exist in the build', () => {
    const problems: string[] = []
    for (const page of pages) {
      const og = page.$('meta[property="og:image"]').attr('content') ?? ''
      const tw = page.$('meta[name="twitter:image"]').attr('content') ?? ''
      const tag = page.route || '/'
      if (tw !== og) problems.push(tag + ': twitter:image differs from og:image')
      if (!og.startsWith(ABSOLUTE_BASE)) problems.push(tag + ': og:image not absolute under base: ' + og)
      else if (!existsSync(path.join(DIST, og.slice(ABSOLUTE_BASE.length)))) problems.push(tag + ': missing file for ' + og)
    }
    expect(problems).toEqual([])
  })
  it('has the per-page checks below pass on every page', () => {
    const problems: string[] = []
    for (const page of pages) {
      const { $ } = page
      const tag = page.route || '/'
      const note = (msg: string) => problems.push(tag + ': ' + msg)

      if ($('h1').length !== 1) note('expected exactly one h1, found ' + $('h1').length)
      const levels = headingLevels($)
      if (levels.length && levels[0] !== 1) note('first heading is h' + levels[0])
      levels.forEach((lvl, i) => {
        if (i > 0 && lvl > levels[i - 1] + 1) note('heading order skips from h' + levels[i - 1] + ' to h' + lvl)
      })

      const description = $('meta[name="description"]').attr('content') ?? ''
      if (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX) {
        note('meta description length ' + description.length + ' outside ' + DESCRIPTION_MIN + '-' + DESCRIPTION_MAX)
      }

      const canonical = $('link[rel="canonical"]').attr('href') ?? ''
      if (page.route !== '404.html' && canonical !== page.url) note('canonical is ' + canonical + ', expected ' + page.url)
      if (page.route !== '404.html' && !canonical.startsWith(ABSOLUTE_BASE)) note('canonical outside ' + ABSOLUTE_BASE)

      for (const prop of ['og:title', 'og:description', 'og:image']) {
        if (!$('meta[property="' + prop + '"]').attr('content')) note('missing ' + prop)
      }
      const ogImage = $('meta[property="og:image"]').attr('content') ?? ''
      if (ogImage && !ogImage.startsWith(ORIGIN)) note('og:image is not absolute on the site origin: ' + ogImage)

      if ($('html').attr('lang') !== 'en') note('html lang is ' + $('html').attr('lang'))

      $('img').each((_, el) => {
        if ($(el).attr('alt') === undefined) note('img without alt: ' + ($(el).attr('src') ?? '?'))
      })

      $('script[type="application/ld+json"]').each((_, el) => {
        try {
          JSON.parse($(el).html() ?? '')
        } catch {
          note('JSON-LD does not parse')
        }
      })

      const headScripts = $('head script').toArray()
      const themeScript = headScripts.map((el) => $(el).html() ?? '').find((s) => s.includes('localStorage'))
      if (!themeScript || !themeScript.includes('data-theme')) note('no pre-paint theme script in head')

      $('[style]').each((_, el) => {
        if (HEX_IN_STYLE.test($(el).attr('style') ?? '')) note('hex colour in inline style on ' + el.tagName)
      })
      // The flow figure packet colours are the documented exception (src/constants/flow.ts FLOW_PACKET_FILL).
      $('[fill], [stroke]').each((_, el) => {
        for (const attr of ['fill', 'stroke']) {
          const v = ($(el).attr(attr) ?? '').toLowerCase()
          if (HEX_IN_STYLE.test(v) && !(FLOW_PACKET_FILL as readonly string[]).includes(v)) note('hex ' + attr + ' attribute on ' + el.tagName)
        }
      })

      for (const [sel, attr] of THIRD_PARTY_RESOURCES) {
        $(sel).each((_, el) => {
          const v = $(el).attr(attr) ?? ''
          if (/^https?:\/\//.test(v) && !v.startsWith(ORIGIN)) note('third-party ' + sel + ' ' + attr + ': ' + v)
        })
      }

      $('a[target="_blank"]').each((_, el) => {
        const rel = ($(el).attr('rel') ?? '').split(/\s+/)
        if (!rel.includes('noopener')) note('target=_blank without noopener: ' + $(el).attr('href'))
      })

      const refs: [string, string][] = []
      $('a[href]').each((_, el) => {
        refs.push(['a', $(el).attr('href') ?? ''])
      })
      $('link[href]').each((_, el) => {
        if ($(el).attr('rel') !== 'canonical') refs.push(['link', $(el).attr('href') ?? ''])
      })
      $('script[src], img[src]').each((_, el) => {
        refs.push([el.tagName, $(el).attr('src') ?? ''])
      })
      for (const [kind, ref] of refs) {
        const r = resolveRef(ref, page.url)
        if (!r.external && !r.exists) note('broken internal ' + kind + ': ' + ref)
      }
    }
    expect(problems).toEqual([])
  })
})

describe('build output: site-wide files', () => {
  it('lists every content URL in sitemap-0.xml and nothing else', () => {
    const xml = readFileSync(path.join(DIST, 'sitemap-0.xml'), 'utf8')
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort()
    const expected = contentRoutes.map((r) => ABSOLUTE_BASE + r).sort()
    expect(locs).toEqual(expected)
    expect(locs).toHaveLength(portfolioData.projects.length + 1)
  })
  it('links sitemap-0.xml from sitemap-index.xml', () => {
    expect(readFileSync(path.join(DIST, 'sitemap-index.xml'), 'utf8')).toContain('sitemap-0.xml')
  })
  it('ships robots.txt that points to the sitemap', () => {
    expect(existsSync(path.join(DIST, 'robots.txt'))).toBe(true)
    expect(readFileSync(path.join(DIST, 'robots.txt'), 'utf8').toLowerCase()).toContain('sitemap')
  })
  it('ships a 404.html page with a heading', () => {
    const notFound = pages.find((p) => p.route === '404.html')
    expect(notFound?.$('h1').text().trim()).toBe('Page not found')
  })
})

describe('build output: provenance and 404 head', () => {
  const PROVENANCE_MARKERS = ['portfolio.ts:', 'GitHub README', 'README: TienDat11']
  it.each(PROVENANCE_MARKERS)('no page serialises the authoring-provenance string %s', (marker) => {
    expect(pages.filter((p) => p.html.includes(marker)).map((p) => p.route)).toEqual([])
  })
  it('the noindex 404 page has no canonical link', () => {
    const notFound = pages.find((p) => p.route === '404.html')
    expect(notFound?.$('meta[name="robots"]').length).toBe(1)
    expect(notFound?.$('link[rel="canonical"]').length).toBe(0)
  })
  it('every JSON-LD block has no raw "<" so it cannot close its script element', () => {
    for (const p of pages) p.$('script[type="application/ld+json"]').each((_i, el) => expect(p.$(el).html()).not.toContain('<'))
  })
})

describe('case page source links', () => {
  it('links the omp-harness GitHub repository from its case page', () => {
    const html = readFileSync(path.join(DIST, 'work', 'omp-harness', 'index.html'), 'utf8')
    expect(html).toContain('https://github.com/TienDat11/omp-harness-plugin')
  })
})
