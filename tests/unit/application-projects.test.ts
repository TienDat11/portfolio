import { describe, expect, it } from 'vitest'
import { selectHeroPreviewLines, selectMoreProjects, selectProjects } from '@/application/projects'
import { portfolioData } from '@/data/portfolio'
import { HERO_PREVIEW_KIND, HERO_PROJECT_ID } from '@/constants/projects'
import type { PortfolioData } from '@/domain/types'

describe('project selectors', () => {
  it('selectProjects returns the data projects unchanged', () => {
    expect(selectProjects(portfolioData)).toBe(portfolioData.projects)
  })
  it('selectMoreProjects returns the compact list unchanged', () => {
    expect(selectMoreProjects(portfolioData)).toBe(portfolioData.moreProjects)
  })
  it('selectHeroPreviewLines returns the terminal lines of the hero project', () => {
    const lines = selectHeroPreviewLines(portfolioData)
    expect(lines.length).toBeGreaterThan(0)
    const hero = portfolioData.projects.find((p) => p.id === HERO_PROJECT_ID)
    expect(hero?.preview.kind).toBe(HERO_PREVIEW_KIND)
  })
  it('selectHeroPreviewLines throws when the hero project is missing', () => {
    const data: PortfolioData = { ...portfolioData, projects: portfolioData.projects.filter((p) => p.id !== HERO_PROJECT_ID) }
    expect(() => selectHeroPreviewLines(data)).toThrow(/terminal preview missing/)
  })
  it('selectHeroPreviewLines throws when the hero preview is not a terminal', () => {
    const projects = portfolioData.projects.map((p) =>
      p.id === HERO_PROJECT_ID ? { ...p, preview: { kind: 'store' as const, app: 'x' } } : p,
    )
    expect(() => selectHeroPreviewLines({ ...portfolioData, projects })).toThrow(/terminal preview missing/)
  })
})
