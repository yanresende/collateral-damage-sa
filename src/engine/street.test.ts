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
    expect(getQueue(0, 5)).toEqual([1, 2, 3, 4])
    expect(getQueue(3, 5)).toEqual([4])
    expect(getQueue(4, 5)).toEqual([])
    expect(getQueue(0, 0)).toEqual([])
  })

  it('arrests swindlers, not honest clients stamped as fraud', () => {
    expect(isArrest(ruled({ verdict: 'fraud' }, true))).toBe(true)
    expect(isArrest(ruled({ verdict: 'fraud' }, false))).toBe(false)
    expect(isArrest(ruled({ verdict: 'approved' }, true))).toBe(false)
    expect(isArrest(undefined)).toBe(false)
  })
})
