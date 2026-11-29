import { portfolioData } from '../data/portfolio'
import Education from './Education'

export default function Experience() {
  const { experience } = portfolioData
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title" className="civ-h2">
          Experience
        </h2>
        <div className="timeline">
          {experience.map((job) => (
            <article key={job.company + job.period} className="job">
              <p className="lbl">{job.period}</p>
              <h3 className="card-title">
                {job.role} · {job.company}
              </h3>
              <ul className="bullets">
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <Education />
      </div>
    </section>
  )
}
