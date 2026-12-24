import { describe, expect, it } from 'vitest'
import { selectFeaturedProjects, selectHeroPreviewLines, selectMoreProjects, selectOtherProjects, selectProjects, selectStoreLinks } from '@/application/projects'
import { portfolioData } from '@/data/portfolio'
import { FEATURED_PROJECT_IDS, HERO_PREVIEW_KIND, HERO_PROJECT_ID, OTHER_PROJECT_IDS } from '@/constants/projects'
import type { PortfolioData } from '@/domain/types'

const TRACK_RANK: Record<string, number> = { ai: 0, mobile: 1, fullstack: 2 }

describe('home page project order', () => {
  it('pins the featured cards to the explicit order', () => {
    expect(FEATURED_PROJECT_IDS).toEqual(['uniguide-ai-v2', 'realestate-legal-rag', 'thailand-fintech-app', 'connect-car-booking'])
  })
  it('pins the More projects rows to the explicit order', () => {
    expect(selectOtherProjects(portfolioData).map((p) => p.id)).toEqual([...OTHER_PROJECT_IDS])
    expect(OTHER_PROJECT_IDS).toEqual([
      'channelpilot',
      'orderpilot',
      'ticketflow-edu',
      'huec-it-chatbot',
      'facefind',
      'tennis-analytics',
      'omp-harness',
      'maestro',
      'family-health',
      'happyco',
      'gplx-600',
      'famhub',
      'bstories',
      'docqueue',
      'crosstechedu-crm',
      'mail-infrastructure',
      'room-rental',
      'kintai',
      'atlas-hrm',
      'conjob-mvp',
    ])
  })
  it('lists every project exactly once, as featured or as a row', () => {
    expect([...FEATURED_PROJECT_IDS, ...OTHER_PROJECT_IDS].sort()).toEqual(portfolioData.projects.map((p) => p.id).sort())
  })
  it('lists AI projects first, then mobile, then the rest, in both the featured cards and the rows', () => {
    for (const list of [selectFeaturedProjects(portfolioData), selectOtherProjects(portfolioData)]) {
      const ranks = list.map((p) => TRACK_RANK[p.track])
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
    }
  })
})

describe('featured projects', () => {
  it('returns the four in order, each with an outcome, and the rest separately', () => {
    expect(selectFeaturedProjects(portfolioData).map((p) => p.id)).toEqual([...FEATURED_PROJECT_IDS])
    for (const p of selectFeaturedProjects(portfolioData)) expect(p.outcome).toBeTruthy()
    expect(selectOtherProjects(portfolioData)).toHaveLength(portfolioData.projects.length - FEATURED_PROJECT_IDS.length)
  })
  it('gives both store links to the five apps that are on both stores', () => {
    for (const id of ['connect-car-booking', 'family-health', 'happyco', 'famhub', 'gplx-600']) {
      const project = portfolioData.projects.find((p) => p.id === id)!
      expect(selectStoreLinks(project).map((l) => l.kind)).toEqual(['store-play', 'store-appstore'])
    }
  })
  it('throws on a missing featured project', () => {
    expect(() => selectFeaturedProjects({ ...portfolioData, projects: [] })).toThrow(/unknown project id/)
  })
})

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
