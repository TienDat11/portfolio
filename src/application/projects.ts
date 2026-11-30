import type { MoreProject, PortfolioData, Project } from '@/domain/types'
import { HERO_PREVIEW_KIND, HERO_PROJECT_ID } from '@/constants/projects'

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
