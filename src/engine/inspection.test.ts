import { describe, expect, it } from 'vitest'
import { days, fixedCases, inspectionLines, manualGuide, rules } from '../data'
import type { ClaimCase } from '../types/game'
import { drawClient } from './caseGenerator'
import { findDiscrepancy } from './inspection'
import { getActiveRules } from './rules'

const FIELDS = [
  'name',
  'policy',
  'when',
  'amount',
  'place',
  'super',
  'account',
  'signature',
  'activity',
  'police',
  'absurd',
]

/** Everything on screen that can be pointed at, for a case. */
const getThings = ({ form, dialogue }: ClaimCase) => [
  ...FIELDS.map((field) => `form:${field}`),
  ...[manualGuide, ...rules].map(({ id }) => `rule:${id}`),
  ...(dialogue.testimony ?? []).map((_, index) => `line:${index}`),
  ...['photo', 'phone', 'id', 'face', 'policy', 'prices'],
  `catalog:${form.claimedSuperId}`,
  `map:${form.incident.district}`,
  `archive:${form.policyNumber}`,
]

describe('inspection', () => {
  it('exposes every violated clause and every slip, and nothing else', () => {
    for (const { day } of days) {
      const active = getActiveRules(day)
      const claims = [
        ...fixedCases.filter((fixed) => fixed.day === day),
        ...Array.from({ length: 24 }, (_, turn) => drawClient(day, 11, turn)),
      ]
      for (const claim of claims) {
        const things = getThings(claim)
        const found = things
          .flatMap((a) => things.map((b) => findDiscrepancy(claim, a, b, active)))
          .filter((challenge) => challenge !== null)
        const slips = (claim.dialogue.testimony ?? []).flatMap(({ isWrong }, index) =>
          isWrong ? [`line:${index}`] : [],
        )
        expect([...new Set(found.map(({ id }) => id))].sort(), claim.id).toEqual(
          [...claim.violatedRuleIds, ...slips].sort(),
        )
        for (const { question, reply } of found) expect(question + reply).not.toMatch(/[{}]/)
      }
    }
  })

  it('shows that the photo has the mark of another super, which is denied', () => {
    const claim = Array.from({ length: 40 }, (_, turn) => drawClient(2, 5, turn)).find(
      ({ truth, form }) => truth.actualSuperId && truth.actualSuperId !== form.claimedSuperId,
    )!
    const active = getActiveRules(2)
    for (const other of ['form:super', `catalog:${claim.form.claimedSuperId}`]) {
      expect(findDiscrepancy(claim, other, 'photo', active)?.question).toContain('A foto não mostra')
    }
    expect(findDiscrepancy(claim, 'photo', 'form:amount', active)).toBeNull()
    expect(claim.expectedVerdict).toBe('denied')
  })

  it('keeps what is said short', () => {
    const lines = Object.values(inspectionLines).flatMap(({ question, replies }) => [question, ...replies])
    expect(lines.filter((line) => line.length > 50)).toEqual([])
  })
})
