import { portfolioData } from '../data/portfolio'

const LINKS = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
]

export default function Navbar() {
  const { profile } = portfolioData
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a href="#top" className="nav-brand" aria-label={profile.name + ' home'}>
          <span className="nv-mark" aria-hidden="true">TD</span>
          <span className="hide-sm">{profile.name}</span>
        </a>
        <nav aria-label="Primary">
          <ul>
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
