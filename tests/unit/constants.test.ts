import { describe, expect, it } from 'vitest'
import { BREAKPOINT_PX, FLOW_NARROW_PX } from '@/constants/breakpoints'
import { DOM_CLASS, DOM_ID } from '@/constants/dom'
import { FLOW_DWELL_MS, FLOW_STEP_MS, HEADER_SCROLL_THRESHOLD_PX } from '@/constants/timing'
import { REDUCED_MOTION_QUERY } from '@/constants/media'
import { SECTION_ID } from '@/constants/sections'
import { THEME_COLOR_BY_MODE, THEME_STORAGE_KEY } from '@/constants/theme'
import { TRACK_LABEL } from '@/constants/labels'

describe('constants integrity', () => {
  it('orders breakpoints from phone to desktop', () => {
    expect(BREAKPOINT_PX.tablet).toBeLessThan(BREAKPOINT_PX.desktop)
    expect(FLOW_NARROW_PX).toBeGreaterThan(0)
  })
  it('keeps timings positive', () => {
    for (const ms of [FLOW_STEP_MS, FLOW_DWELL_MS, HEADER_SCROLL_THRESHOLD_PX]) expect(ms).toBeGreaterThan(0)
  })
  it('uses unique DOM ids and class names', () => {
    const ids = Object.values(DOM_ID)
    const classes = Object.values(DOM_CLASS)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(classes).size).toBe(classes.length)
  })
  it('defines a hex colour for both theme modes', () => {
    for (const hex of Object.values(THEME_COLOR_BY_MODE)) expect(hex).toMatch(/^#[0-9a-f]{6}$/i)
  })
  it('uses a non-empty storage key and the standard reduced-motion query', () => {
    expect(THEME_STORAGE_KEY).toMatch(/^[a-z-]+$/)
    expect(REDUCED_MOTION_QUERY).toBe('(prefers-reduced-motion: reduce)')
  })
  it('gives every section a unique anchor id', () => {
    const ids = Object.values(SECTION_ID)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('labels all three project tracks', () => {
    expect(Object.keys(TRACK_LABEL).sort()).toEqual(['ai', 'fullstack', 'mobile'])
  })
})
