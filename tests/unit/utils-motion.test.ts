// @vitest-environment happy-dom
import { createElement } from 'react'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { REDUCED_MOTION_QUERY } from '@/constants/media'
import { usePrefersReducedMotion } from '@/utils/motion'

interface FakeQuery {
  matches: boolean
  listeners: Set<() => void>
  addEventListener: (type: string, cb: () => void) => void
  removeEventListener: (type: string, cb: () => void) => void
  set: (value: boolean) => void
}

const seen: boolean[] = []
const globals = globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }

function fakeQuery(matches: boolean): FakeQuery {
  const listeners = new Set<() => void>()
  const query: FakeQuery = {
    matches,
    listeners,
    addEventListener: (_type, cb) => listeners.add(cb),
    removeEventListener: (_type, cb) => listeners.delete(cb),
    set: (value) => {
      query.matches = value
      listeners.forEach((cb) => cb())
    },
  }
  return query
}

function Probe(): null {
  seen.push(usePrefersReducedMotion())
  return null
}

let query: FakeQuery
let root: Root | null = null
let container: HTMLDivElement
const originalMatchMedia = (window as unknown as { matchMedia?: unknown }).matchMedia

function install(matches: boolean): void {
  query = fakeQuery(matches)
  ;(window as unknown as { matchMedia: (q: string) => FakeQuery }).matchMedia = (q: string) => {
    if (q !== REDUCED_MOTION_QUERY) throw new Error('unexpected query ' + q)
    return query
  }
}

beforeEach(() => {
  globals.IS_REACT_ACT_ENVIRONMENT = true
  seen.length = 0
  container = document.createElement('div')
  document.body.appendChild(container)
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container.remove()
  ;(window as unknown as { matchMedia?: unknown }).matchMedia = originalMatchMedia
})

describe('usePrefersReducedMotion', () => {
  it('starts false when the preference is not set', () => {
    install(false)
    root = createRoot(container)
    act(() => root?.render(createElement(Probe)))
    expect(seen[seen.length - 1]).toBe(false)
  })
  it('starts true when the preference is set', () => {
    install(true)
    root = createRoot(container)
    act(() => root?.render(createElement(Probe)))
    expect(seen[seen.length - 1]).toBe(true)
  })
  it('follows changes to the media query', () => {
    install(false)
    root = createRoot(container)
    act(() => root?.render(createElement(Probe)))
    act(() => query.set(true))
    expect(seen[seen.length - 1]).toBe(true)
    act(() => query.set(false))
    expect(seen[seen.length - 1]).toBe(false)
  })
  it('removes its change listener on unmount', () => {
    install(false)
    root = createRoot(container)
    act(() => root?.render(createElement(Probe)))
    expect(query.listeners.size).toBe(1)
    act(() => root?.unmount())
    root = null
    expect(query.listeners.size).toBe(0)
  })
})
