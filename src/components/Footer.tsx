import { portfolioData } from '../data/portfolio'

export default function Footer() {
  const { profile } = portfolioData
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <p>Fonts: Space Grotesk and JetBrains Mono, self-hosted (SIL Open Font License).</p>
      </div>
    </footer>
  )
}
