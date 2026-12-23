export interface CvLinks {
  fullstack: string
  ai: string
  mobile: string
}

export interface Profile {
  name: string
  title: string
  tagline: string
  location: string
  openTo: string
  bio: string
  email: string
  ragFaithfulness: string
  storeApps: string
  github: string
  githubUrl: string
  cvs: CvLinks
}

export interface SkillCategory {
  category: string
  items: string[]
}

export type ProjectTrack = 'ai' | 'fullstack' | 'mobile'

export interface ProjectLink {
  label: string
  url: string
  kind: 'github' | 'live' | 'store-play' | 'store-appstore'
}

export type ProjectPreview =
  | { kind: 'terminal'; lines: string[] }
  | { kind: 'diagram'; nodes: string[] }
  | { kind: 'store'; app: string }

export interface Project {
  id: string
  title: string
  track: ProjectTrack
  description: string
  metric: string
  outcome?: string
  tech: string[]
  highlights: string[]
  links: ProjectLink[]
  preview: ProjectPreview
}

export interface MoreProject {
  name: string
  description: string
  tech: string[]
}

export interface Experience {
  company: string
  role: string
  period: string
  highlights: string[]
}

export interface Education {
  school: string
  degree: string
  period: string
}

export interface ShowcaseAct {
  id: string
  label: string
  headline: string
  body: string
  stats: string[]
}

export interface PortfolioData {
  profile: Profile
  showcase: ShowcaseAct[]
  skills: SkillCategory[]
  projects: Project[]
  moreProjects: MoreProject[]
  experience: Experience[]
  education: Education[]
}
export interface FlowStage {
  id: string
  label: string
  sub?: string
  detail: string
  col: number
  row: number
}

export interface FlowSpec {
  projectId: string
  title: string
  note?: string
  stages: FlowStage[]
  paths: string[][]
  sources: string[]
}

// What the flow island receives: authoring provenance (sources) stays out of the HTML.
export type FlowFigureSpec = Omit<FlowSpec, 'sources'>

export interface CaseSection {
  heading: string
  paragraphs: string[]
}

export interface CaseMeta {
  label: string
  value: string
}

export interface CaseProof {
  value: string
  label: string
  source: string
}

export interface CaseShot {
  src: string
  alt: string
  caption: string
  width: number
  height: number
}

export interface CaseStudy {
  projectId: string
  lead: string
  stack: string[]
  meta: CaseMeta[]
  sections: CaseSection[]
  proof: CaseProof[]
  shots?: CaseShot[]
}

export interface ImpactItem {
  value: string
  label: string
  source: string
}
