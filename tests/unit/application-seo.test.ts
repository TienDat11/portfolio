import { describe, expect, it } from 'vitest'
import { metaDescription, ogImagePath, pageTitle } from '@/application/seo'
import { SEO_DESC_MAX, SEO_DESC_MIN, SEO_TITLE_MAX } from '@/constants/seo'

// Suffix " | Dat portfolio" is 16 characters, so a 65 limit leaves 49 for the project title.
const SITE = 'Dat portfolio'

describe('pageTitle', () => {
  it('keeps a title that is exactly at the limit', () => {
    const name = 'x'.repeat(49)
    expect(pageTitle(name, SITE, SEO_TITLE_MAX)).toBe(name + ' | ' + SITE)
    expect(pageTitle(name, SITE, SEO_TITLE_MAX).length).toBe(SEO_TITLE_MAX)
  })
  it('truncates one character over the limit with an ellipsis', () => {
    const out = pageTitle('x'.repeat(50), SITE, SEO_TITLE_MAX)
    expect(out).toBe('x'.repeat(48) + '…' + ' | ' + SITE)
    expect(out.length).toBe(SEO_TITLE_MAX)
  })
  it('cuts at a word boundary', () => {
    expect(pageTitle('aaaa bbbb cccc dddd', SITE, 27)).toBe('aaaa bbbb… | Dat portfolio')
  })
  it('drops a dangling joiner before the ellipsis', () => {
    const out = pageTitle('Connect Car Booking — Ride-Hailing (Driver & Passenger)', SITE, SEO_TITLE_MAX)
    expect(out.length).toBeLessThanOrEqual(SEO_TITLE_MAX)
    expect(out).toBe('Connect Car Booking — Ride-Hailing (Driver… | Dat portfolio')
  })
  it('returns the site name alone for an empty title', () => {
    expect(pageTitle('   ', SITE)).toBe(SITE)
    expect(pageTitle('', SITE)).toBe(SITE)
  })
  it('keeps Vietnamese diacritics intact and counts precomposed characters', () => {
    const vi = 'Ngô Đức Phan Tiến Đạt'
    expect(pageTitle(vi, SITE, SEO_TITLE_MAX)).toBe(vi + ' | ' + SITE)
    expect(pageTitle(vi.normalize('NFD'), SITE, SEO_TITLE_MAX)).toBe(vi + ' | ' + SITE)
  })
  it('keeps long Vietnamese titles within the limit', () => {
    const long = 'Hệ thống quản lý đặt xe điện tử cho tài xế và hành khách trên toàn quốc'
    const out = pageTitle(long, SITE, SEO_TITLE_MAX)
    expect(out.length).toBeLessThanOrEqual(SEO_TITLE_MAX)
    expect(out.endsWith('… | ' + SITE)).toBe(true)
  })
  it('falls back to a hard ellipsis cut when the site name leaves no room', () => {
    const out = pageTitle('abc', 'y'.repeat(70), SEO_TITLE_MAX)
    expect(out.length).toBe(SEO_TITLE_MAX)
    expect(out.endsWith('…')).toBe(true)
  })
})

describe('metaDescription', () => {
  it('keeps a description of exactly max characters', () => {
    const text = 'x'.repeat(SEO_DESC_MAX - 1) + '.'
    expect(metaDescription(text, 'T')).toBe(text)
  })
  it('cuts at the last sentence that fits', () => {
    const text = 'x'.repeat(SEO_DESC_MAX - 1) + '. y'
    expect(metaDescription(text, 'T')).toBe(text.slice(0, SEO_DESC_MAX))
  })
  it('prefers a sentence end over a later word cut', () => {
    const first = 'First sentence is here and it is long enough to pass the minimum length rule.'
    const text = first + ' Second sentence that pushes the text well beyond the maximum allowed length for a meta description tag yes indeed.'
    expect(metaDescription(text, 'T')).toBe(first)
  })
  it('cuts at a word boundary with an ellipsis when no sentence fits the minimum', () => {
    const text = 'Short one. ' + 'lorem ipsum dolor sit amet '.repeat(10).trim()
    const out = metaDescription(text, 'T')
    expect(out.length).toBeLessThanOrEqual(SEO_DESC_MAX)
    expect(out.length).toBeGreaterThanOrEqual(SEO_DESC_MIN)
    expect(out.endsWith('…')).toBe(true)
    const words = out.slice(0, -1).split(' ')
    expect(words.every((w) => ['Short', 'one.', 'lorem', 'ipsum', 'dolor', 'sit', 'amet'].includes(w))).toBe(true)
  })
  it('never exceeds max on a long word-cut text', () => {
    const out = metaDescription('lorem ipsum dolor sit amet '.repeat(12), 'T')
    expect(out.length).toBeLessThanOrEqual(SEO_DESC_MAX)
    expect(out.endsWith('…')).toBe(true)
  })
  it('falls back to title plus the constant sentence when the text is short', () => {
    const out = metaDescription('Short.', 'Connect Car Booking')
    expect(out).toBe('Connect Car Booking. Case study of the architecture, stack and results behind this project.')
    expect(out.length).toBeGreaterThanOrEqual(SEO_DESC_MIN)
  })
  it('falls back when the text is empty', () => {
    expect(metaDescription('', 'Title').startsWith('Title. ')).toBe(true)
  })
  it('collapses whitespace and normalises diacritics', () => {
    expect(metaDescription('  a   b  ', 'T', SEO_DESC_MAX, 0)).toBe('a b')
    expect(metaDescription('Đạt'.normalize('NFD'), 'T', SEO_DESC_MAX, 0)).toBe('Đạt')
  })
  it('respects explicit max and min', () => {
    expect(metaDescription('one two three four', 'T', 10, 0)).toBe('one two…')
    expect(metaDescription('one two three four', 'Title', 160, 100).startsWith('Title. ')).toBe(true)
  })
  it('keeps Vietnamese text within the limit', () => {
    const vi = 'Hệ thống trợ lý ảo tư vấn tuyển sinh dựa trên RAG, đánh giá tự động và triển khai trên đám mây. '.repeat(3)
    const out = metaDescription(vi, 'Trợ lý tuyển sinh')
    expect(out.length).toBeLessThanOrEqual(SEO_DESC_MAX)
    expect(out.length).toBeGreaterThanOrEqual(SEO_DESC_MIN)
  })
})

describe('ogImagePath', () => {
  it('builds the image path under og/ for a slug', () => {
    expect(ogImagePath('home')).toBe('og/home.png')
    expect(ogImagePath('uniguide-ai-v2')).toBe('og/uniguide-ai-v2.png')
  })
})
