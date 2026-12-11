import type { MoreProject, PortfolioData, Project, ProjectLink } from '@/domain/types'
import { FEATURED_PROJECT_IDS, HERO_PREVIEW_KIND, HERO_PROJECT_ID, OTHER_PROJECT_IDS } from '@/constants/projects'

// Pure selectors over the portfolio data. The data is passed in, so this layer imports nothing but domain and constants.
export function selectProjects(data: PortfolioData): Project[] {
  return data.projects
}

export function selectMoreProjects(data: PortfolioData): MoreProject[] {
  return data.moreProjects
}

export function selectHeroPreviewLines(data: PortfolioData): string[] {
  const featured = data.projects.find((p) => p.id === HERO_PROJECT_ID)
  if (!featured || featured.preview.kind !== HERO_PREVIEW_KIND) {
    throw new Error('hero: ' + HERO_PROJECT_ID + ' terminal preview missing')
  }
  return featured.preview.lines
}

export function selectFeaturedProjects(data: PortfolioData): Project[] {
  return FEATURED_PROJECT_IDS.map((id) => {
    const project = data.projects.find((p) => p.id === id)
    if (!project) throw new Error('featured: unknown project id ' + id)
    return project
  })
}

export function selectOtherProjects(data: PortfolioData): Project[] {
  return OTHER_PROJECT_IDS.map((id) => {
    const project = data.projects.find((p) => p.id === id)
    if (!project) throw new Error('rows: unknown project id ' + id)
    return project
  })
}

export function selectStoreLinks(project: Project): ProjectLink[] {
  return project.links.filter((l) => l.kind === 'store-play' || l.kind === 'store-appstore')
}
