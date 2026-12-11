import type { ImpactItem, PortfolioData } from '@/domain/types'

// Impact strip values are read from the portfolio text at build time. If a source sentence changes so the
// pattern no longer matches, the build fails instead of showing a stale or typed-in number.
const YEARS_PATTERN = /\d+(?:\.\d+)?\+? years/
const FAITHFULNESS_PATTERN = /^(\d\.\d+) faithfulness/
const STORE_APPS_PATTERN = /^(\d+) apps live/

function need(text: string, re: RegExp, what: string): RegExpMatchArray {
  const m = text.match(re)
  if (!m) throw new Error('impact: "' + what + '" not found in portfolio.ts')
  return m
}

export function selectImpact(data: PortfolioData): ImpactItem[] {
  const { profile } = data
  const years = need(profile.tagline, YEARS_PATTERN, 'years')
  const faithfulness = need(profile.ragFaithfulness, FAITHFULNESS_PATTERN, 'faithfulness')
  const apps = need(profile.storeApps, STORE_APPS_PATTERN, 'store apps')
  return [
    { value: years[0], label: 'production experience', source: 'profile.tagline' },
    { value: faithfulness[1], label: 'RAG faithfulness, HUSC admissions chatbot', source: 'profile.ragFaithfulness' },
    { value: apps[1], label: 'apps live on App Store + Google Play', source: 'profile.storeApps' },
  ]
}
