import { describe, expect, it } from 'vitest'
import { selectImpact } from '@/application/impact'
import { portfolioData } from '@/data/portfolio'
import type { PortfolioData } from '@/domain/types'

const withTagline = (tagline: string): PortfolioData => ({ ...portfolioData, profile: { ...portfolioData.profile, tagline } })

describe('selectImpact', () => {
  it('returns four impact items with a value, label and source each', () => {
    const items = selectImpact(portfolioData)
    expect(items).toHaveLength(4)
    for (const item of items) {
      expect(item.value).not.toBe('')
      expect(item.label).not.toBe('')
      expect(item.source).toMatch(/^(profile\.tagline|showcase\[\d\]\.(headline|stats\[\d\]))$/)
    }
  })
  it('reads the years figure from the tagline', () => {
    expect(selectImpact(portfolioData)[0].value).toMatch(/^\d+(\.\d+)?\+? years$/)
  })
  it('reads the hallucination figure as a negative percentage from the RAG headline', () => {
    expect(selectImpact(portfolioData)[2].value).toBe('-38%')
  })
  it('reads the sync figure as the N-way label from the second showcase act', () => {
    const sync = selectImpact(portfolioData)[3]
    expect(sync.value).toMatch(/^\d+-way$/)
  })
  it('throws a named error when the years sentence is missing', () => {
    expect(() => selectImpact(withTagline('Engineer with live apps.'))).toThrow(/"years" not found/)
  })
  it('throws a named error when the live-apps sentence is missing', () => {
    expect(() => selectImpact(withTagline('Engineer with 3 years of work.'))).toThrow(/"live apps" not found/)
  })
  it('throws when the hallucination headline no longer carries a percentage', () => {
    const showcase = portfolioData.showcase.map((act, i) => (i === 0 ? { ...act, headline: 'RAG got better.' } : act))
    expect(() => selectImpact({ ...portfolioData, showcase })).toThrow(/"hallucination" not found/)
  })
})
