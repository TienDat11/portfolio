import { describe, expect, it } from 'vitest'
import { portfolioData } from '@/data/portfolio'
import { workPath } from '@/utils/routes'

describe('workPath', () => {
  it('builds a relative case-study path with a trailing slash', () => {
    expect(workPath('uniguide-ai-v2')).toBe('work/uniguide-ai-v2/')
  })
  it('never starts with a slash, so the base path is applied once by the caller', () => {
    expect(workPath('facefind').startsWith('/')).toBe(false)
  })
  it('produces a unique, slug-shaped path for every project', () => {
    const paths = portfolioData.projects.map((p) => workPath(p.id))
    expect(new Set(paths).size).toBe(paths.length)
    for (const path of paths) expect(path).toMatch(/^work\/[a-z0-9]+(-[a-z0-9]+)*\/$/)
  })
})
