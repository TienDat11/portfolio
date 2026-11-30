import { describe, expect, it } from 'vitest'
import { selectAdjacentProjects, selectCaseStudy } from '@/application/caseStudy'
import type { CaseStudy, Project } from '@/domain/types'

// Minimal fixtures: the selectors only read projectId and id.
const study = (projectId: string): CaseStudy => ({ projectId, lead: '', stack: [], meta: [], sections: [], proof: [] })
const project = (id: string): Project => ({ id }) as Project

describe('selectCaseStudy', () => {
  const studies = [study('a'), study('b')]
  it('returns the study whose projectId matches', () => {
    expect(selectCaseStudy(studies, 'b')).toBe(studies[1])
  })
  it('returns undefined for an unknown project id', () => {
    expect(selectCaseStudy(studies, 'zzz')).toBeUndefined()
  })
  it('returns undefined for an empty list', () => {
    expect(selectCaseStudy([], 'a')).toBeUndefined()
  })
})

describe('selectAdjacentProjects', () => {
  const list = [project('a'), project('b'), project('c')]
  it('returns both neighbours for a middle project', () => {
    const { prev, next } = selectAdjacentProjects(list, 'b')
    expect(prev?.id).toBe('a')
    expect(next?.id).toBe('c')
  })
  it('has no prev for the first project', () => {
    const { prev, next } = selectAdjacentProjects(list, 'a')
    expect(prev).toBeUndefined()
    expect(next?.id).toBe('b')
  })
  it('has no next for the last project', () => {
    const { prev, next } = selectAdjacentProjects(list, 'c')
    expect(prev?.id).toBe('b')
    expect(next).toBeUndefined()
  })
  it('returns an empty object for an unknown id', () => {
    expect(selectAdjacentProjects(list, 'zzz')).toEqual({})
  })
  it('has neither neighbour for a single-item list', () => {
    expect(selectAdjacentProjects([project('a')], 'a')).toEqual({ prev: undefined, next: undefined })
  })
})
