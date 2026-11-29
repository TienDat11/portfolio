import { useState } from 'react'
import { portfolioData } from '../data/portfolio'
import type { ProjectTrack } from '../types'
import ProjectCard from './ProjectCard'
import MoreProjects from './MoreProjects'

type Filter = 'all' | ProjectTrack

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'ai', label: 'Applied AI & RAG' },
  { key: 'fullstack', label: 'Full-Stack & Cloud' },
  { key: 'mobile', label: 'Mobile' },
]

export default function Projects() {
  const [filter, setFilter] = useState<Filter>('all')
  const projects = portfolioData.projects.filter((p) => filter === 'all' || p.track === filter)

  return (
    <section id="projects" className="section alt" aria-labelledby="projects-title">
      <div className="wrap">
        <h2 id="projects-title" className="civ-h2">
          Projects
        </h2>
        <div className="filters" role="group" aria-label="Filter projects by track">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className="filter"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <p className="lbl" aria-live="polite">
          Showing {projects.length} of {portfolioData.projects.length} projects
        </p>
        <div className="proj-grid">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
        <MoreProjects />
      </div>
    </section>
  )
}
