import { lazy, Suspense } from 'react'
import { portfolioData } from '../data/portfolio'
import { flowFor, HERO_FLOW_ID } from '../data/flows'
import CvMenu from './CvMenu'

const FlowFigure = lazy(() => import('./flow/FlowFigure'))

export default function Hero() {
  const { profile, showcase } = portfolioData
  const heroFlow = flowFor(HERO_FLOW_ID)
  const tags = showcase.flatMap((act) => act.stats).slice(0, 6)

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <ul className="chips" aria-label="Highlights">
          {tags.map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
        </ul>
        <p className="lbl">{profile.title}</p>
        <h1 id="hero-title" className="hero-title">
          {profile.name}
        </h1>
        <p className="lead">{profile.tagline}</p>
        <ul className="meta">
          <li>{profile.location}</li>
          <li>{profile.openTo}</li>
          <li>
            <a href={'mailto:' + profile.email}>{profile.email}</a>
          </li>
          <li>
            <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub / {profile.github}
            </a>
          </li>
        </ul>
        <div className="cta-row">
          <CvMenu tone="light" />
          <a className="btn-ghost" href="#projects">
            See projects
          </a>
        </div>
        {heroFlow && (
          <div className="dark-panel">
            <Suspense fallback={<div className="flow-fallback" aria-hidden="true" />}>
              <FlowFigure spec={heroFlow} />
            </Suspense>
          </div>
        )}
      </div>
    </section>
  )
}
