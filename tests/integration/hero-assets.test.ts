import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { load } from 'cheerio'
import { describe, expect, it } from 'vitest'
import { HERO_FRAME_COUNT, HERO_FRAME_DIGITS, HERO_FRAME_EXT, HERO_FRAME_PREFIX, HERO_POSTER_MAX_BYTES, HERO_POSTER_PATH, HERO_SEQ_DIR, HERO_SEQ_MAX_BYTES } from '@/constants/hero'
import type { HeroVariant } from '@/constants/hero'
import { frameFileName } from '@/utils/scrub'

// Hero assets are checked in public/ and again in the build output in dist/.
const ROOTS = { public: path.resolve(process.cwd(), 'public'), dist: path.resolve(process.cwd(), 'dist') }
const VARIANTS: HeroVariant[] = ['desktop', 'mobile']

describe.each(Object.entries(ROOTS))('hero assets in %s', (_name, root) => {
  it.each(VARIANTS)('%s sequence has the exact frame count, contiguous names and stays under the byte cap', (variant) => {
    const dir = path.join(root, HERO_SEQ_DIR[variant])
    const files = readdirSync(dir).sort()
    const expected = Array.from({ length: HERO_FRAME_COUNT[variant] }, (_, i) => frameFileName(i, HERO_FRAME_PREFIX, HERO_FRAME_DIGITS, HERO_FRAME_EXT))
    expect(files).toEqual(expected)
    const bytes = files.reduce((sum, f) => sum + statSync(path.join(dir, f)).size, 0)
    expect(bytes).toBeLessThanOrEqual(HERO_SEQ_MAX_BYTES[variant])
  })

  it('poster stays under the byte cap', () => {
    expect(statSync(path.join(root, HERO_POSTER_PATH)).size).toBeLessThanOrEqual(HERO_POSTER_MAX_BYTES)
  })
})

describe('hero poster markup in the home page', () => {
  const $ = load(readFileSync(path.join(ROOTS.dist, 'index.html'), 'utf8'))
  const poster = $('img.hero-poster')

  it('is a single server-rendered image with size, high fetch priority and no lazy loading', () => {
    expect(poster).toHaveLength(1)
    expect(poster.attr('src')).toContain(HERO_POSTER_PATH)
    expect(Number(poster.attr('width'))).toBeGreaterThan(0)
    expect(Number(poster.attr('height'))).toBeGreaterThan(0)
    expect(poster.attr('fetchpriority')).toBe('high')
    expect(poster.attr('loading')).toBeUndefined()
  })

  it('has no canvas in the static HTML, so no-JS shows the poster only', () => {
    expect($('canvas')).toHaveLength(0)
  })
})
