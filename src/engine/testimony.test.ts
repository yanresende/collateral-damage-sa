import { describe, expect, it } from 'vitest'
import { caseTemplates, days, fixedCases, moraleConfig } from '../data'
import { formatMoney } from '../components/format'
import type { GameDay } from '../types/game'
import { drawClient } from './caseGenerator'
import { evaluateDecision } from './rules'

const clientsOf = (day: GameDay, seed: number, length = 9) =>
  Array.from({ length }, (_, turn) => drawClient(day, seed, turn))

describe('testimony', () => {
  it('has exactly one slip in every three drawn clients, from day 1 on', () => {
    for (const { day } of days) {
      const slips = clientsOf(day, 77).map(
        ({ dialogue }) => dialogue.testimony!.filter(({ isWrong }) => isWrong).length,
      )
      expect(Math.max(...slips)).toBe(1)
      for (const start of [0, 3, 6]) {
        expect(slips.slice(start, start + 3).reduce((sum, count) => sum + count)).toBe(1)
      }
    }
  })

  it('agrees with the form, except for the slips', () => {
    for (let seed = 0; seed < 60; seed++) {
      for (const { form, dialogue } of clientsOf(5, seed)) {
        const { incident } = form
        const [, month, date] = incident.date.split('-')
        for (const { fact, text, isWrong, challenge, reply } of dialogue.testimony!) {
          const value = {
            date: `${date}/${month}`,
            time: incident.time,
            district: incident.district,
            address: incident.address,
            amount: formatMoney(form.claimedAmount),
            super: null,
          }[fact]
          if (value) expect(text.includes(value), text).toBe(!isWrong)
          // Contested, the client always ends up saying what the form says.
          if (value) expect([challenge, reply].every((line) => line.includes(value))).toBe(true)
          expect(text + challenge + reply).not.toContain('{value}')
        }
      }
    }
  })

  it('makes paying an uncontested slip an error, and nothing else', () => {
    const claim = clientsOf(1, 42, 60).find(
      ({ dialogue, expectedVerdict }) =>
        expectedVerdict === 'approved' && dialogue.testimony!.some(({ isWrong }) => isWrong),
    )!
    const slip = claim.dialogue.testimony!.findIndex(({ isWrong }) => isWrong)
    const approve = (contested: number[]) => evaluateDecision(claim, { verdict: 'approved' }, contested)
    expect(approve([])).toMatchObject({ isCorrect: false, missedSlip: { isWrong: true } })
    expect(approve([(slip + 1) % 3]).isCorrect).toBe(false)
    expect(approve([slip])).toMatchObject({ isCorrect: true })

    const unsigned = clientsOf(1, 42, 60).find(
      ({ dialogue, expectedVerdict }) =>
        expectedVerdict === 'denied' && dialogue.testimony!.some(({ isWrong }) => isWrong),
    )!
    const [citedRuleId] = unsigned.violatedRuleIds
    expect(evaluateDecision(unsigned, { verdict: 'denied', citedRuleId }).isCorrect).toBe(true)
    expect(fixedCases.every(({ dialogue }) => !dialogue.testimony)).toBe(true)
  })

  it('keeps the lines of the drawn clients short', () => {
    const { dialogue, villains } = caseTemplates
    const { loved, hated } = moraleConfig.moods
    const lines = [
      ...dialogue.greetings,
      ...dialogue.returningGreetings,
      ...dialogue.releasedGreetings,
      ...dialogue.statements,
      ...Object.values(dialogue.honestReactions).flat(),
      ...Object.values(dialogue.dishonestReactions).flat(),
      ...villains.greetings,
      ...villains.statements,
      ...Object.values(villains.reactions).flat(),
      ...[loved, hated].flatMap(({ greetings, remarks }) => [...greetings, ...remarks]),
    ]
    expect(lines.filter((line) => line.length > 40)).toEqual([])
  })
})
