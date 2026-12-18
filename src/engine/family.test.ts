import { describe, expect, it } from 'vitest'
import { familyData } from '../data'
import { buildDayReport, getDueExpenses, getUpcomingExpenses } from './economy'
import { getDrawing, getFamilyMood, getHomeNotes, recordChoices } from './family'

describe('family', () => {
  it('asks on its day only, as an optional bill nobody warns about', () => {
    for (const { id, day } of familyData.requests) {
      expect(getDueExpenses(day).find((bill) => bill.id === id)?.isOptional).toBe(true)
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
})
