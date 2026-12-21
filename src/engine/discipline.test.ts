import { describe, expect, it } from 'vitest'
import { countWarnings, getClosingWarning, getMemoWarning, isFired, isPromoted } from './discipline'

const day = (correctCount: number, errorCount: number) => ({ correctCount, errorCount, isQuotaMet: correctCount >= 6 })
const BAD = day(3, 3)
const CLEAN = day(6, 0)
const PLAIN = day(5, 1)

describe('discipline', () => {
  it('warns for three errors that are a third of the day, not for a busy one', () => {
    expect([day(4, 2), day(6, 3), day(7, 3), day(8, 4), day(0, 3)].map((one) => countWarnings([one]))).toEqual([0, 1, 0, 1, 1])
  })

  it('tears up one warning after a clean day that meets the quota', () => {
    expect(countWarnings([BAD, BAD, CLEAN])).toBe(1)
    expect(countWarnings([BAD, PLAIN])).toBe(1)
    expect(countWarnings([BAD, day(2, 0)])).toBe(1)
    expect(countWarnings([CLEAN, CLEAN, BAD])).toBe(1)
  })

  it('fires on the third warning on file, only on the day it comes', () => {
    expect(isFired([BAD, BAD])).toBe(false)
    expect(isFired([BAD, BAD, BAD])).toBe(true)
    expect(isFired([BAD, CLEAN, BAD, PLAIN, BAD])).toBe(false)
    expect(isFired([BAD, BAD, BAD, PLAIN])).toBe(false)
    expect(isFired([])).toBe(false)
  })

  it('says so before the day is closed, and on the next morning', () => {
    expect(getClosingWarning([PLAIN], false)).toBeNull()
    expect(getClosingWarning([BAD], false)).toMatchObject({ title: 'ADVERTÊNCIA 1 DE 3' })
    expect(getClosingWarning([BAD, BAD, BAD], false)?.text).toContain('será demitido')
    // Nobody is fired after the last day: the endings take over.
    expect(getClosingWarning([BAD, BAD, BAD], true)?.text).not.toContain('será demitido')
    expect(getClosingWarning([BAD, CLEAN], false)?.text).toContain('Restam 0')
    expect(getMemoWarning([BAD, CLEAN])).toBeNull()
    expect(getMemoWarning([BAD, BAD])).toContain('2 de 3')
    expect(getClosingWarning([BAD, BAD], false)?.text).not.toContain('{')
  })

  it('promotes whoever got 85% right', () => {
    expect(isPromoted([day(17, 3)])).toBe(true)
    expect(isPromoted([day(16, 4)])).toBe(false)
    expect(isPromoted([...Array(27).fill(CLEAN), BAD, BAD, BAD])).toBe(false)
  })
})
