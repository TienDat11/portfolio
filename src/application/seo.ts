import { TITLE_SEPARATOR } from '@/constants/site'
import { OG_DIR, OG_EXT, SEO_DESC_FALLBACK, SEO_DESC_MAX, SEO_DESC_MIN, SEO_ELLIPSIS, SEO_TITLE_MAX } from '@/constants/seo'

// Pure SEO selectors. They take plain strings as arguments and import only constants (R4).
const clean = (text: string): string => text.normalize('NFC').replace(/\s+/g, ' ').trim()
const TRAILING_JOINER = /[\s,;:&(\-–—]+$/

// Cuts text to at most budget characters at the last word boundary and drops a dangling joiner.
function wordCut(text: string, budget: number): string {
  if (text.charAt(budget) === ' ') return text.slice(0, budget).replace(TRAILING_JOINER, '')
  const head = text.slice(0, budget)
  const at = head.lastIndexOf(' ')
  return (at > 0 ? head.slice(0, at) : head).replace(TRAILING_JOINER, '')
}

// End index (exclusive) of the last sentence that fits in max, or 0 when none does.
function lastSentenceEnd(text: string, max: number): number {
  let end = 0
  for (const m of text.matchAll(/[.!?](?= |$)/g)) {
    const next = (m.index ?? 0) + 1
    if (next <= max) end = next
  }
  return end
}

function fit(text: string, max: number, min: number): string {
  if (text.length <= max) return text
  const sentence = lastSentenceEnd(text, max)
  if (sentence > 0 && sentence >= min) return text.slice(0, sentence)
  return wordCut(text, max - SEO_ELLIPSIS.length) + SEO_ELLIPSIS
}

// Page title "<project title> | <site name>", at most max characters. Only the project title is shortened.
export function pageTitle(projectTitle: string, siteName: string, max: number = SEO_TITLE_MAX): string {
  const name = clean(projectTitle)
  if (!name) return siteName
  const suffix = TITLE_SEPARATOR + siteName
  const full = name + suffix
  if (full.length <= max) return full
  const budget = max - suffix.length - SEO_ELLIPSIS.length
  if (budget < 1) return full.slice(0, max - SEO_ELLIPSIS.length) + SEO_ELLIPSIS
  return wordCut(name, budget) + SEO_ELLIPSIS + suffix
}

// Meta description at most max characters, cut at a sentence end when one fits, else at a word with an ellipsis.
// Falls back to "<title>. <constant sentence>" when the result would be shorter than min.
export function metaDescription(text: string, title: string, max: number = SEO_DESC_MAX, min: number = SEO_DESC_MIN): string {
  const body = fit(clean(text), max, min)
  if (body.length >= min) return body
  return fit(clean(title + '. ' + SEO_DESC_FALLBACK), max, min)
}

// Path of an Open Graph image under public/, relative to the site base.
export function ogImagePath(slug: string): string {
  return OG_DIR + slug + OG_EXT
}
