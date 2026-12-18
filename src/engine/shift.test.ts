import { describe, expect, it } from 'vitest'
import type { CaseResult } from '../types/game'
import { shiftConfig } from '../data'
import { getVisits } from './caseGenerator'
import { advanceClock, formatClock, getDueVisit, getEfficiency, isClosingTime } from './shift'

describe('shift', () => {
  it('moves the clock from 09:00 to 17:00', () => {
    expect([0, 96.5, 480].map(formatClock)).toEqual(['09:00', '10:36', '17:00'])
  })

  it('lasts the real minutes of the config, and half as fast with coffee', () => {
    const run = (hasCoffee: boolean) => {
      let seconds = 0
      for (let clock = 0; !isClosingTime(clock); seconds++) clock = advanceClock(clock, hasCoffee)
      return seconds
    }
    expect(run(false)).toBe(shiftConfig.realMinutes * 60)
    expect(run(true)).toBe((shiftConfig.realMinutes * 60) / shiftConfig.coffee.clockSpeed)
    expect(advanceClock(480, false)).toBe(480)
  })

  it('calls a fixed client once their time comes, or when the shift ends', () => {
    const [late] = getVisits(3)
    expect(getDueVisit([late], late.at - 1)).toBeUndefined()
    expect(getDueVisit([late], late.at)).toBe(late)
    expect(getDueVisit([{ ...late, at: 999 }], 480)).toBeDefined()
    expect(getDueVisit([], 480)).toBeUndefined()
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
