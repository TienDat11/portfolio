import { portfolioData } from '../data/portfolio'

export default function About() {
  const { profile, showcase } = portfolioData
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="wrap">
        <h2 id="about-title" className="civ-h2">
          About
        </h2>
        <p className="lead">{profile.bio}</p>
        <div className="proof-grid">
          {showcase.map((act) => (
            <article key={act.id} className="card">
              <p className="lbl">
                {act.id} · {act.label}
              </p>
              <p className="metric">{act.stats[0]}</p>
              <h3 className="card-title">{act.headline}</h3>
              <p className="card-body">{act.body}</p>
              <ul className="chips">
                {act.stats.slice(1).map((s) => (
                  <li key={s} className="chip">
                    {s}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
