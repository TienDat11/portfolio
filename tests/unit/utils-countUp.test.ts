import { describe, expect, it } from 'vitest'
import { countUpText } from '@/utils/countUp'

describe('countUpText', () => {
  it('scales the leading number and keeps the rest', () => {
    expect(countUpText('2.5+ years', 0)).toBe('0.0+ years')
    expect(countUpText('2.5+ years', 1)).toBe('2.5+ years')
    expect(countUpText('4', 0.5)).toBe('2')
    expect(countUpText('0.96', 1)).toBe('0.96')
    expect(countUpText('Production', 0)).toBe('Production')
  })
})
