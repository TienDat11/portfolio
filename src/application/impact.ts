import type { ImpactItem, PortfolioData } from '@/domain/types'

// Impact strip values are read from the portfolio text at build time. If a source sentence changes so the
// pattern no longer matches, the build fails instead of showing a stale or typed-in number.
const YEARS_PATTERN = /\d+(?:\.\d+)?\+? years/
const LIVE_APPS_PATTERN = /(\d+) live Flutter apps/
const HALLUCINATION_PATTERN = /(\d+)%/
const SYNC_PATTERN = /^(\d+-way)\s+(.+)$/

function need(text: string, re: RegExp, what: string): RegExpMatchArray {
  const m = text.match(re)
  if (!m) throw new Error('impact: "' + what + '" not found in portfolio.ts')
  return m
}

export function selectImpact(data: PortfolioData): ImpactItem[] {
  const { profile, showcase } = data
  const years = need(profile.tagline, YEARS_PATTERN, 'years')
  const apps = need(profile.tagline, LIVE_APPS_PATTERN, 'live apps')
  const hallu = need(showcase[0].headline, HALLUCINATION_PATTERN, 'hallucination')
  const sync = need(showcase[1].stats[0], SYNC_PATTERN, 'sync')
  return [
    { value: years[0], label: 'production experience', source: 'profile.tagline' },
    { value: apps[1], label: 'live apps on Google Play and the App Store', source: 'profile.tagline' },
    { value: '-' + hallu[1] + '%', label: 'hallucination rate, UniGuide AI v2 RAG evaluation', source: 'showcase[0].headline' },
    { value: sync[1], label: sync[2] + ', apartment CRM', source: 'showcase[1].stats[0]' },
  ]
}
