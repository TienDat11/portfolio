import { lazy, Suspense } from 'react'
import type { Project, ProjectPreview, ProjectTrack } from '../types'
import { flowFor, HERO_FLOW_ID } from '../data/flows'

const FlowFigure = lazy(() => import('./flow/FlowFigure'))

const TRACK_LABEL: Record<ProjectTrack, string> = {
  ai: 'Applied AI & RAG',
  fullstack: 'Full-Stack & Cloud',
  mobile: 'Mobile',
}

function Preview({ preview }: { preview: ProjectPreview }) {
  if (preview.kind === 'terminal') {
    return <pre className="term" aria-label="Sample output">{preview.lines.join('\n')}</pre>
  }
  if (preview.kind === 'diagram') {
    return (
      <ul className="chips" aria-label="Components">
        {preview.nodes.map((n) => (
          <li key={n} className="chip">
            {n}
          </li>
        ))}
      </ul>
    )
  }
  return <p className="store-badge">Live app: {preview.app}</p>
}

export default function ProjectCard({ project }: { project: Project }) {
  const flow = flowFor(project.id)
  const showFlow = flow !== undefined && project.id !== HERO_FLOW_ID
  const headingId = 'proj-' + project.id

  return (
    <article className={showFlow ? 'card proj proj-wide' : 'card proj'} aria-labelledby={headingId}>
      <p className="lbl">{TRACK_LABEL[project.track]}</p>
      <h3 id={headingId} className="card-title">
        {project.title}
      </h3>
      <p className="card-body">{project.description}</p>
      <div className="metric-card">
        <span className="lbl">Metric</span>
        <span className="metric-val">{project.metric}</span>
      </div>
      <Preview preview={project.preview} />
      <ul className="bullets">
        {project.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <ul className="chips">
        {project.tech.map((t) => (
          <li key={t} className="chip">
            {t}
          </li>
        ))}
      </ul>
      {project.links.length > 0 && (
        <ul className="proj-links">
          {project.links.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noopener noreferrer">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
      {showFlow && flow && (
        <div className="dark-panel">
          <Suspense fallback={<div className="flow-fallback" aria-hidden="true" />}>
            <FlowFigure spec={flow} />
          </Suspense>
        </div>
      )}
    </article>
  )
}
