import { describe, expect, it } from 'vitest'
import type { CaseResult } from '../types/game'
import { getEfficiency, getShiftTime } from './shift'

describe('shift', () => {
  it('moves the clock from 09:00 to 17:00', () => {
    expect([0, 1, 5].map((served) => getShiftTime(served, 5))).toEqual(['09:00', '10:36', '17:00'])
    expect(getShiftTime(0, 0)).toBe('09:00')
  })

  it('reports efficiency as the share of correct decisions', () => {
    const results = [true, true, false].map(
      (isCorrect): CaseResult => ({
        caseId: 'x',
        decision: { verdict: 'approved' },
        isCorrect,
        outcome: null,
      }),
    )
    expect(getEfficiency(results)).toBe(67)
    expect(getEfficiency([])).toBeNull()
  })
})
