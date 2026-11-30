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
    expect(selectImpact(portfolioData)[0].value).toBe('2.5+ years')
  })
  it('reads the Flutter app count from the tagline', () => {
    expect(selectImpact(portfolioData)[1].value).toBe('4')
  })
  it('reads the retrieval store from the RAG act stats, not an unverified percentage', () => {
    const retrieval = selectImpact(portfolioData)[2]
    expect(retrieval.value).toBe('LanceDB')
    expect(retrieval.source).toBe('showcase[0].stats[1]')
  })
  it('reads the sync tool from the second showcase act', () => {
    const sync = selectImpact(portfolioData)[3]
    expect(sync.value).toBe('Google Sheets')
    expect(sync.label).toBe('API sync, apartment CRM')
  })
  it('throws a named error when the years sentence is missing', () => {
    expect(() => selectImpact(withTagline('Engineer with live apps.'))).toThrow(/"years" not found/)
  })
  it('throws a named error when the Flutter apps sentence is missing', () => {
    expect(() => selectImpact(withTagline('Engineer with 3 years of work.'))).toThrow(/"Flutter apps" not found/)
  })
  it('throws a named error when the retrieval stat no longer names LanceDB and GraphRAG', () => {
    const showcase = portfolioData.showcase.map((act, i) => (i === 0 ? { ...act, stats: ['Self-built RAG', 'Pinecone'] } : act))
    expect(() => selectImpact({ ...portfolioData, showcase })).toThrow(/"retrieval" not found/)
  })
})
