import type { CaseStudy, Project } from '@/domain/types'

// Pure selectors. The case data and the project list are passed in; this module imports only domain types.
export function selectCaseStudy(caseStudies: CaseStudy[], projectId: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.projectId === projectId)
}

export interface AdjacentProjects {
  prev?: Project
  next?: Project
}

// Neighbours in portfolio order. The ends return undefined so the page can link back to the grid.
export function selectAdjacentProjects(projects: Project[], projectId: string): AdjacentProjects {
  const i = projects.findIndex((p) => p.id === projectId)
  if (i < 0) return {}
  return {
    prev: i > 0 ? projects[i - 1] : undefined,
    next: i < projects.length - 1 ? projects[i + 1] : undefined,
  }
}
