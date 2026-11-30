import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { type CheerioAPI, load } from 'cheerio'
import { describe, expect, it } from 'vitest'

// Claims that were removed or corrected because they were unverified or contradicted by the repositories.
// The scan reads the built HTML (visible text, headings, aria-labels, alt text, <title> and meta tags), so a
// claim cannot hide in an attribute or a card. It runs through npm run test:integration, which builds first.
const DIST = path.resolve(process.cwd(), 'dist')
const UNIGUIDE = 'uniguide-ai-v2'
const MIN_LONGEST_PAGE_CHARS = 200

// The Skills section is a personal skills list, not a statement about one project, so it is not scanned.
// Whether its LangGraph, pgvector and Redis Streams chips should stay is an open product question.
const SKIPPED_SECTION = '#skills'

// Removed figures. Case-insensitive; "512-D", "512-d" and "512 D" all count.
const REMOVED_FIGURES: [string, RegExp][] = [
  ['-38%', /[-−–]\s?38\s?%/],
  ['512-D', /\b512[-\s]?d\b/i],
  ['two-way / 2-way', /\b(?:two|2)[-\s]way\b/i],
  ['Redis Streams', /\bRedis\s+Streams\b/i],
]

const ORG = '(?:Crosstechedu|HiveFive|Rikkeisoft)'
// "built" or "owns" within one sentence of a company name, either order. "self-built" is not a claim about the company.
const CLAIM = '(?<![-\\w])(?:built|owns|owned)\\b'
const COMPANY_CLAIM = new RegExp(ORG + '[^.!?]{0,80}' + CLAIM + '|' + CLAIM + '[^.!?]{0,80}' + ORG, 'i')

// LangGraph and Qdrant may appear only in a first-person line about an earlier iteration.
const EARLIER_ITERATION = /^I (?:started|began|first|initially)\b.*\b(?:then|later|before)\b.*\b(?:rebuilt|replaced|moved|switched)\b/
const FORMER_STACK = /\b(?:LangGraph|Qdrant)\b/i

function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function formerStackViolations(text: string): string[] {
  return sentences(text).filter((s) => FORMER_STACK.test(s) && !EARLIER_ITERATION.test(s))
}

function companyClaimViolations(text: string): string[] {
  return sentences(text).filter((s) => COMPANY_CLAIM.test(s))
}

function removedFigureViolations(text: string): string[] {
  return REMOVED_FIGURES.filter(([, re]) => re.test(text)).map(([name]) => name)
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

// Everything a reader or assistive technology can get from the page, minus the skills list.
function pageText($: CheerioAPI): string {
  const root = load($.html())
  root('script, style, noscript, template').remove()
  root(SKIPPED_SECTION).remove()
  const parts = [root('title').text(), root('body').text()]
  root('[aria-label], [alt], [title]').each((_, el) => {
    for (const attr of ['aria-label', 'alt', 'title']) parts.push(root(el).attr(attr) ?? '')
  })
  root('meta[content]').each((_, el) => {
    parts.push(root(el).attr('content') ?? '')
  })
  return parts.join('\n')
}

interface Scanned {
  route: string
  text: string
  $: CheerioAPI
}

const pages: Scanned[] = walk(DIST)
  .filter((f) => f.endsWith('.html'))
  .sort()
  .map((file) => {
    const $ = load(readFileSync(file, 'utf8'))
    return { route: path.relative(DIST, file).split(path.sep).join('/'), text: pageText($), $ }
  })

const uniguide = pages.find((p) => p.route === 'work/' + UNIGUIDE + '/index.html')
const home = pages.find((p) => p.route === 'index.html')

describe('forbidden claims: the matchers themselves', () => {
  it('flag the removed figures in any spelling', () => {
    for (const bad of ['cut hallucinations by -38%', 'a −38% drop', '512-D embeddings', '512-d vectors', 'two-way sync', '2-way sync', 'Two way sync', 'Redis Streams carry work']) {
      expect(removedFigureViolations(bad), bad).not.toEqual([])
    }
    expect(removedFigureViolations('Google Sheets API sync, 2.5+ years, 1512 rows, Redis cache')).toEqual([])
  })
  it('flag built and owns next to a company, in both orders, and ignore unrelated uses', () => {
    for (const bad of ['Crosstechedu built the CRM.', 'HiveFive owns the apps.', 'The system was built at Rikkeisoft.', 'Built for Crosstechedu.']) {
      expect(companyClaimViolations(bad), bad).toHaveLength(1)
    }
    for (const ok of ['I worked on it; Crosstechedu runs the system.', 'A self-built RAG framework.', 'I built the retrieval layer. Rikkeisoft was my first job.']) {
      expect(companyClaimViolations(ok), ok).toEqual([])
    }
  })
  it('allow LangGraph and Qdrant only in the first-person earlier-iteration line', () => {
    const allowed = 'I started on LangGraph and Qdrant, then rebuilt the pipeline myself on LanceDB and GraphRAG.'
    expect(formerStackViolations(allowed)).toEqual([])
    for (const bad of ['The pipeline runs on LangGraph.', 'Vectors live in Qdrant.', 'Built on LangGraph and Qdrant, then LanceDB.', 'Skills: LangGraph']) {
      expect(formerStackViolations(bad), bad).toHaveLength(1)
    }
  })
})

describe('forbidden claims: built site', () => {
  it('scans home, every case page and the 404 page', () => {
    expect(pages.length).toBeGreaterThanOrEqual(2)
    expect(Math.max(...pages.map((p) => p.text.length))).toBeGreaterThan(MIN_LONGEST_PAGE_CHARS)
    expect(uniguide, 'uniguide case page missing from dist').toBeDefined()
    expect(home, 'home page missing from dist').toBeDefined()
  })

  it('contains none of the removed figures on any page', () => {
    const found = pages.flatMap((p) => removedFigureViolations(p.text).map((name) => p.route + ': ' + name))
    expect(found).toEqual([])
  })

  it('never puts "built" or "owns" next to Crosstechedu, HiveFive or Rikkeisoft', () => {
    const found = pages.flatMap((p) => companyClaimViolations(p.text).map((s) => p.route + ': ' + s))
    expect(found).toEqual([])
  })

  it('mentions LangGraph and Qdrant only as the first-person earlier iteration', () => {
    const found = pages.flatMap((p) => formerStackViolations(p.text).map((s) => p.route + ': ' + s))
    expect(found).toEqual([])
  })

  it('keeps the earlier-iteration line on the UniGuide page (allow-list is not vacuous)', () => {
    const lines = sentences(uniguide?.text ?? '').filter((s) => FORMER_STACK.test(s))
    expect(lines.length).toBeGreaterThanOrEqual(1)
    for (const line of lines) expect(line).toMatch(EARLIER_ITERATION)
  })

  it('does not mention pgvector on the UniGuide case page', () => {
    expect(uniguide?.text ?? '').not.toMatch(/pgvector/i)
  })

  it('does not mention pgvector on the UniGuide card on the home page', () => {
    const card = home?.$('a.read-link[href$="work/' + UNIGUIDE + '/"]').first().closest('.project-card')
    expect(card?.length, 'UniGuide card not found on home').toBe(1)
    expect(card?.text() ?? '').not.toMatch(/pgvector/i)
    expect(card?.html() ?? '').not.toMatch(/pgvector/i)
  })
})
