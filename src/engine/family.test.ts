import { describe, expect, it } from 'vitest'
import { familyData } from '../data'
import { buildDayReport, getDueExpenses, getUpcomingExpenses } from './economy'
import { getDrawing, getFamilyMood, getFamilyRequests, getHomeNotes, recordChoices } from './family'

describe('family', () => {
  it('asks on its day only, as an optional bill nobody warns about', () => {
    for (const { id, day, requires } of familyData.requests) {
      const verdicts = Object.fromEntries([requires ?? []].flat().map(({ caseId, verdicts: [verdict] }) => [caseId, verdict]))
      expect(getDueExpenses(day, verdicts).find((bill) => bill.id === id)?.isOptional).toBe(true)
      expect(getDueExpenses(day + 1).some((bill) => bill.id === id)).toBe(false)
      expect(getUpcomingExpenses((day - 1) as 1).some((bill) => bill.id === id)).toBe(false)
    }
  })

  it('charges what was not refused', () => {
    const paid = buildDayReport(4, [], 200)
    const refused = buildDayReport(4, [], 200, ['brother-loan'])
    expect(refused.balanceAfter - paid.balanceAfter).toBe(30)
  })

  it('answers the next morning, and the mood follows what home got', () => {
    const choices = recordChoices({}, 4, ['brother-loan'])
    expect(choices).toEqual({ 'school-trip': 'paid', 'brother-loan': 'refused' })
    expect(recordChoices(choices, 1, [])).toBe(choices)

    const notes = getHomeNotes(5, choices).map(({ text }) => text)
    const [trip, loan] = familyData.requests.filter(({ day }) => day === 4)
    expect(notes).toEqual([trip.replies.paid, loan.replies.refused])
    expect(getHomeNotes(1, {})).toEqual(familyData.mornings[1])

    expect(getFamilyMood({})).toBe('warm')
    expect(getFamilyMood(choices)).toBe('mixed')
    expect(getDrawing({ ...choices, 'tooth-fairy': 'refused' })).toBe('rain')
  })

  it('has a morning note for every day of the run', () => {
    for (const day of [1, 2, 3, 4, 5]) expect(getHomeNotes(day, recordChoices({}, day - 1, []))).not.toHaveLength(0)
  })

  it('keeps asking after day 14, and some asks follow the story', () => {
    const asked = (day: number, verdicts = {}) => getFamilyRequests(day, verdicts).map(({ id }) => id)
    expect([15, 19, 21, 22, 25, 27, 29].map((day) => asked(day).length)).toEqual([1, 1, 1, 1, 1, 1, 1])
    expect(asked(17)).toEqual([])
    expect(asked(17, { 'day16-marquinhos': 'denied' })).toEqual(['brother-lawyer'])
    expect(asked(17, { 'day16-marquinhos': 'settlement' })).toEqual(['brother-shop'])
    expect(asked(24, { 'day3-frankie-reyes': 'approved' })).toEqual([])
    expect(asked(24, { 'day3-frankie-reyes': 'denied' })).toEqual(['door-lock'])
    // The answer comes only to what was asked.
    const choices = recordChoices({}, 17, [], { 'day16-marquinhos': 'fraud' })
    expect(choices).toEqual({ 'brother-lawyer': 'paid' })
    expect(getHomeNotes(18, choices)).toHaveLength(1)
  })
})
