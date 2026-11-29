import { portfolioData } from '../data/portfolio'

export default function MoreProjects() {
  return (
    <div className="more">
      <h3 className="lbl">More work</h3>
      <div className="proof-grid">
        {portfolioData.moreProjects.map((m) => (
          <article key={m.name} className="card">
            <h4 className="card-title">{m.name}</h4>
            <p className="card-body">{m.description}</p>
            <ul className="chips">
              {m.tech.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  )
}
