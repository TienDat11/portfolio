import { describe, expect, it } from 'vitest'
import * as flowsModule from '@/data/flows'
import { portfolioData } from '@/data/portfolio'
import { caseStudies } from '@/data/case'
import { PROJECT_DESCRIPTION_MAX, PROJECT_DESCRIPTION_MIN, STORE_APPS } from '@/constants/projects'
import { selectImpact } from '@/application/impact'
import type { FlowSpec, PortfolioData, Project } from '@/domain/types'

const { profile, projects, moreProjects, experience } = portfolioData
const flowSpecs = Object.values(flowsModule).find((v): v is FlowSpec[] => Array.isArray(v)) ?? []
const TRACKS = ['ai', 'fullstack', 'mobile']
const COMPANIES = ['Crosstechedu', 'HiveFive', 'Rikkeisoft']
const BANNED_VERBS = /\b(built|shipped|owned|owns|ownership)\b/i
const isUrl = (s: string): boolean => {
  try {
    new URL(s)
    return true
  } catch {
    return false
  }
}
const AUDIT_VOICE = /does not claim|not yet (?:verified|confirmed|reviewed|linked|found)|have not (?:yet )?(?:linked|found|re-run|verified)|not available to me|unverified|fact sheet|I could not|could not be confirmed|not confirmed/i
const textOf = (value: unknown): string => JSON.stringify(value)

describe('project data', () => {
  it('has 20 projects with unique ids', () => {
    expect(projects).toHaveLength(20)
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length)
  })
  it('uses slug-shaped ids', () => {
    for (const p of projects) expect(p.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })
  it('has unique titles', () => {
    expect(new Set(projects.map((p) => p.title)).size).toBe(projects.length)
  })
  it('fills every required field with non-empty content', () => {
    for (const p of projects) {
      expect(p.title.trim(), p.id).not.toBe('')
      expect(p.description.trim(), p.id).not.toBe('')
      expect(p.metric.trim(), p.id).not.toBe('')
      expect(p.tech.length, p.id).toBeGreaterThan(0)
      expect(p.highlights.length, p.id).toBeGreaterThan(0)
    }
  })
  it('keeps every card description one complete sentence within the length bounds', () => {
    for (const p of projects) {
      expect(p.description.length, p.id).toBeGreaterThanOrEqual(PROJECT_DESCRIPTION_MIN)
      expect(p.description.length, p.id).toBeLessThanOrEqual(PROJECT_DESCRIPTION_MAX)
      expect(p.description.trim().endsWith('.'), p.id).toBe(true)
      expect(p.description.slice(0, -1), p.id).not.toMatch(/[.] /)
    }
  })
  it('uses a known track for every project', () => {
    for (const p of projects) expect(TRACKS, p.id).toContain(p.track)
  })
  it('gives every link a well-formed https URL', () => {
    for (const p of projects) {
      for (const link of p.links) {
        expect(isUrl(link.url), p.id + ' ' + link.url).toBe(true)
        expect(new URL(link.url).protocol, p.id).toBe('https:')
      }
    }
  })
  it('keeps the compact moreProjects entries complete', () => {
    expect(moreProjects.length).toBeGreaterThan(0)
    for (const m of moreProjects) {
      expect(m.name.trim()).not.toBe('')
      expect(m.description.trim()).not.toBe('')
      expect(m.tech.length).toBeGreaterThan(0)
    }
  })
})

describe('flow data', () => {
  const ids = new Set(projects.map((p: Project) => p.id))
  it('has at least one flow', () => {
    expect(flowSpecs.length).toBeGreaterThan(0)
  })
  it('points every flow at an existing project', () => {
    for (const flow of flowSpecs) expect(ids.has(flow.projectId), flow.projectId).toBe(true)
  })
  it('keeps stage ids unique and every path inside the stage list', () => {
    for (const flow of flowSpecs) {
      const stageIds = flow.stages.map((s) => s.id)
      expect(new Set(stageIds).size, flow.projectId).toBe(stageIds.length)
      for (const path of flow.paths) for (const step of path) expect(stageIds, flow.projectId).toContain(step)
    }
  })
})

describe('wording rules', () => {
  it('keeps audit-voice phrases out of the project and case-study copy', () => {
    expect(textOf(projects)).not.toMatch(AUDIT_VOICE)
    expect(textOf(caseStudies)).not.toMatch(AUDIT_VOICE)
    expect(textOf(portfolioData.showcase)).not.toMatch(AUDIT_VOICE)
  })
  it('uses "worked on" for company repositories, never built, shipped or owned', () => {
    for (const e of experience) {
      if (!COMPANIES.includes(e.company)) continue
      expect(BANNED_VERBS.test(textOf(e)), e.company).toBe(false)
    }
    const companyScoped: [string, unknown][] = [...projects.map((p): [string, unknown] => [p.id, p]), ...moreProjects.map((m): [string, unknown] => [m.name, m]), ...flowSpecs.map((f): [string, unknown] => ['flow ' + f.projectId, f])]
    for (const [label, item] of companyScoped) {
      if (!COMPANIES.some((c) => textOf(item).includes(c))) continue
      expect(BANNED_VERBS.test(textOf(item)), label).toBe(false)
    }
  })
  it('never claims pgvector or LangGraph for UniGuide', () => {
    const uniguide = projects.find((p) => p.id === 'uniguide-ai-v2')
    expect(uniguide).toBeDefined()
    expect(textOf(uniguide)).not.toMatch(/pgvector|langgraph/i)
  })
  it('states experience years in the tagline with the same format the impact strip reads', () => {
    expect(profile.tagline).toMatch(/\d+(\.\d+)?\+? years/)
    expect(selectImpact(portfolioData)[0].value).toMatch(/\d/)
  })
  it('keeps the profile links well-formed', () => {
    expect(isUrl(profile.githubUrl)).toBe(true)
    for (const cv of Object.values(profile.cvs)) expect(cv.trim()).not.toBe('')
  })
})

export const _typecheck: PortfolioData = portfolioData

describe('employment dates', () => {
  it('does not show Crosstechedu as a current job', () => {
    expect(portfolioData.experience.find((j) => j.company === 'Crosstechedu')?.period).toBe('2026')
  })
})

describe('Flutter app count', () => {
  it('says five in the tagline, the bio and showcase act 03, as the store strip does', () => {
    expect(profile.tagline).toContain('5 Flutter apps')
    expect(profile.bio).toContain('five Flutter apps')
    const act = portfolioData.showcase.find((s) => s.id === '03')
    expect(act?.label).toBe('5 Flutter Mobile Apps')
    expect(act?.headline).toContain('Five Flutter')
    for (const name of ['Connect Car Booking', 'Family Health', 'HappyCo (Kho Mộc)', 'FamHub', 'GPLX 600']) expect(act?.body).toContain(name)
  })
  it('shows the HappyCo store card as HappyCo (Kho Mộc)', () => {
    expect(STORE_APPS.map((a) => a.name)).toContain('HappyCo (Kho Mộc)')
  })
})
