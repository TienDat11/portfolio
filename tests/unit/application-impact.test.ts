import { describe, expect, it } from 'vitest'
import { selectImpact } from '@/application/impact'
import { portfolioData } from '@/data/portfolio'
import type { PortfolioData } from '@/domain/types'

const withTagline = (tagline: string): PortfolioData => ({ ...portfolioData, profile: { ...portfolioData.profile, tagline } })

describe('selectImpact', () => {
  it('returns the three figures with their sources', () => {
    const items = selectImpact(portfolioData)
    expect(items.map((i) => i.value)).toEqual(['2.5+ years', '0.96', '5'])
    expect(items.map((i) => i.source)).toEqual(['profile.tagline', 'profile.ragFaithfulness', 'profile.storeApps'])
    for (const item of items) expect(item.label).not.toBe('')
  })
  it('throws a named error when the years sentence is missing', () => {
    expect(() => selectImpact(withTagline('Engineer with live apps.'))).toThrow(/"years" not found/)
  })
})
