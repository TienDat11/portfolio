import type { ImpactItem, PortfolioData } from '@/domain/types'

// Impact strip values are read from the portfolio text at build time. If a source sentence changes so the
// pattern no longer matches, the build fails instead of showing a stale or typed-in number.
const YEARS_PATTERN = /\d+(?:\.\d+)?\+? years/
const FLUTTER_APPS_PATTERN = /(\d+) Flutter apps/
const RETRIEVAL_PATTERN = /^(LanceDB) · GraphRAG$/
const SYNC_PATTERN = /^(Google Sheets) (API sync)$/

function need(text: string, re: RegExp, what: string): RegExpMatchArray {
  const m = text.match(re)
  if (!m) throw new Error('impact: "' + what + '" not found in portfolio.ts')
  return m
}

export function selectImpact(data: PortfolioData): ImpactItem[] {
  const { profile, showcase } = data
  const years = need(profile.tagline, YEARS_PATTERN, 'years')
  const apps = need(profile.tagline, FLUTTER_APPS_PATTERN, 'Flutter apps')
  const retrieval = need(showcase[0].stats[1], RETRIEVAL_PATTERN, 'retrieval')
  const sync = need(showcase[1].stats[0], SYNC_PATTERN, 'sync')
  return [
    { value: years[0], label: 'production experience', source: 'profile.tagline' },
    { value: apps[1], label: 'Flutter apps I worked on', source: 'profile.tagline' },
    { value: retrieval[1], label: 'retrieval store, UniGuide AI v2', source: 'showcase[0].stats[1]' },
    { value: sync[1], label: sync[2] + ', apartment CRM', source: 'showcase[1].stats[0]' },
  ]
}
