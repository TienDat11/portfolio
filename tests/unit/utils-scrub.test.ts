import { describe, expect, it } from 'vitest'
import { backingStoreSize, buildLoadPasses, coverRect, frameFileName, frameIndexForProgress, nearestLoadedIndex, scrollProgress } from '@/utils/scrub'

// The frame schedule the loading helpers were built for (old desk-sequence hero, kept in
// scripts/gen-desk-sequence.mjs). Lives here now that the hero is a CSS-3D device scene.
const FRAME_COUNTS = [192, 96]
const LOAD_STRIDES = [8, 4, 2, 1]
const INITIAL_FRAME_CAP = 26

describe('scrollProgress', () => {
  it('is 0 before the track, fractional inside and 1 after', () => {
    expect(scrollProgress(100, 3000, 800)).toBe(0)
    expect(scrollProgress(-1100, 3000, 800)).toBeCloseTo(0.5)
    expect(scrollProgress(-5000, 3000, 800)).toBe(1)
  })
  it('is 0 when the track is not taller than the viewport', () => {
    expect(scrollProgress(-50, 800, 800)).toBe(0)
  })
})

describe('frameIndexForProgress', () => {
  it('maps the ends and is monotonic', () => {
    expect(frameIndexForProgress(0, 192)).toBe(0)
    expect(frameIndexForProgress(1, 192)).toBe(191)
    let prev = -1
    for (let p = 0; p <= 1; p += 0.01) {
      const i = frameIndexForProgress(p, 192)
      expect(i).toBeGreaterThanOrEqual(prev)
      prev = i
    }
  })
  it('clamps out of range progress and handles a single frame', () => {
    expect(frameIndexForProgress(-1, 10)).toBe(0)
    expect(frameIndexForProgress(2, 10)).toBe(9)
    expect(frameIndexForProgress(0.7, 1)).toBe(0)
  })
})

describe('frameFileName', () => {
  it('pads one-based numbers', () => {
    expect(frameFileName(0, 'f', 4, '.webp')).toBe('f0001.webp')
    expect(frameFileName(191, 'f', 4, '.webp')).toBe('f0192.webp')
  })
})

describe('buildLoadPasses', () => {
  it('covers every frame exactly once, in the stride order', () => {
    for (const count of FRAME_COUNTS) {
      const passes = buildLoadPasses(count, LOAD_STRIDES)
      const all = passes.flat()
      expect(all).toHaveLength(count)
      expect(new Set(all).size).toBe(count)
      expect(passes[0]?.[0]).toBe(0)
      expect(passes[0]).toContain(count - 1)
      expect(passes[0]?.length).toBeLessThanOrEqual(INITIAL_FRAME_CAP)
    }
  })
  it('does not duplicate the last frame when it already falls on the stride', () => {
    expect(buildLoadPasses(9, [8, 1])[0]).toEqual([0, 8])
  })
  it('handles an empty sequence', () => {
    expect(buildLoadPasses(0, [8, 1])).toEqual([[], []])
  })
})

describe('nearestLoadedIndex', () => {
  it('returns the target when loaded, the nearest otherwise, preferring the earlier', () => {
    expect(nearestLoadedIndex(5, new Set([5, 8]), 20)).toBe(5)
    expect(nearestLoadedIndex(6, new Set([4, 8]), 20)).toBe(4)
    expect(nearestLoadedIndex(7, new Set([0, 8]), 20)).toBe(8)
    expect(nearestLoadedIndex(0, new Set([3]), 20)).toBe(3)
    expect(nearestLoadedIndex(19, new Set([0]), 20)).toBe(0)
  })
  it('returns -1 when nothing is loaded', () => {
    expect(nearestLoadedIndex(3, new Set(), 10)).toBe(-1)
  })
})

describe('backingStoreSize', () => {
  it('uses min(dpr, cap) and rounds', () => {
    expect(backingStoreSize(1440, 900, 1, 2)).toEqual({ width: 1440, height: 900 })
    expect(backingStoreSize(390, 844, 3, 2)).toEqual({ width: 780, height: 1688 })
    expect(backingStoreSize(333, 100, 1.5, 2)).toEqual({ width: 500, height: 150 })
  })
  it('falls back to 1 for a bad dpr and never returns 0', () => {
    expect(backingStoreSize(100, 50, 0, 2)).toEqual({ width: 100, height: 50 })
    expect(backingStoreSize(0, 0, 2, 2)).toEqual({ width: 1, height: 1 })
  })
})

describe('coverRect', () => {
  it('crops the sides when the box is narrower than the image', () => {
    const r = coverRect(1920, 1080, 390, 844)
    expect(r.height).toBeCloseTo(844)
    expect(r.x).toBeLessThan(0)
    expect(r.x + r.width / 2).toBeCloseTo(195)
  })
  it('crops top and bottom when the box is wider', () => {
    const r = coverRect(1920, 1080, 1920, 600)
    expect(r.width).toBeCloseTo(1920)
    expect(r.y).toBeCloseTo((600 - 1080) / 2)
  })
})
