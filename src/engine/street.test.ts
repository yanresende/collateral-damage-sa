import { describe, expect, it } from 'vitest'
import type { Decision } from '../types/game'
import { getQueue, isArrest } from './street'

const ruled = (decision: Decision, isCorrect: boolean) => ({
  caseId: 'x',
  decision,
  isCorrect,
  outcome: null,
})

describe('street', () => {
  it('keeps outside only the clients not called yet', () => {
    expect(getQueue(-1, 4)).toEqual([0, 1, 2, 3])
    expect(getQueue(3, 4)).toEqual([4, 5, 6, 7])
    expect(getQueue(3, 0)).toEqual([])
  })

  it('arrests swindlers, not honest clients stamped as fraud', () => {
    expect(isArrest(ruled({ verdict: 'fraud' }, true))).toBe(true)
    expect(isArrest(ruled({ verdict: 'fraud' }, false))).toBe(false)
    expect(isArrest(ruled({ verdict: 'approved' }, true))).toBe(false)
    expect(isArrest(undefined)).toBe(false)
  })
})
