import { portfolioData } from '../data/portfolio'

export default function Skills() {
  const { skills } = portfolioData
  return (
    <section id="skills" className="section alt" aria-labelledby="skills-title">
      <div className="wrap">
        <h2 id="skills-title" className="civ-h2">
          Skills
        </h2>
        <div className="skill-grid">
          {skills.map((group) => (
            <div key={group.category} className="card">
              <h3 className="lbl">{group.category}</h3>
              <ul className="chips">
                {group.items.map((item) => (
                  <li key={item} className="chip">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
