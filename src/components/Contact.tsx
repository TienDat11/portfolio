import { portfolioData } from '../data/portfolio'
import CvMenu from './CvMenu'

export default function Contact() {
  const { profile } = portfolioData
  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="cta">
          <h2 id="contact-title" className="civ-h2">
            Get In Touch
          </h2>
          <p className="lead">
            I'm currently open to new opportunities. Whether you have a question or just want to say hi, feel free to reach out!
          </p>
          <div className="cta-row">
            <a className="btn-vanilla" href={'mailto:' + profile.email}>
              Say Hello
            </a>
            <CvMenu tone="dark" />
          </div>
          <ul className="contact-list">
            <li>
              <a href={'mailto:' + profile.email}>{profile.email}</a>
            </li>
            <li>
              <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
                GitHub / {profile.github}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
