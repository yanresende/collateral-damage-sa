import { describe, expect, it } from 'vitest'
import { briefings, caseTemplates, days, districts, fixedCases, rules, supers } from '../data'
import type { CaseResult, Verdict } from '../types/game'
import { generateDayCases } from './caseGenerator'
import { buildDayReport, getDueExpenses } from './economy'
import { getIncidentLog } from './incidents'
import { getDayEdition, getFinalEdition } from './newspaper'
import { evaluateDecision, findViolatedRules, getExpectedVerdict } from './rules'

const [ze, fakeWeb, frankie] = fixedCases
const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919)

const result = (isCorrect: boolean, verdict: Exclude<Verdict, 'denied'> = 'approved'): CaseResult => ({
  caseId: 'x',
  decision: { verdict },
  isCorrect,
  outcome: null,
})

describe('rules', () => {
  it('agrees with the verdicts written in fixedCases.json', () => {
    for (const fixed of fixedCases) {
      const violated = findViolatedRules(fixed, fixed.day)
      expect(violated.map(({ id }) => id)).toEqual(fixed.violatedRuleIds)
      expect(getExpectedVerdict(violated)).toBe(fixed.expectedVerdict)
    }
  })

  it('treats both money thresholds as inclusive for the claimant', () => {
    const violatedAt = (claimedAmount: number) =>
      findViolatedRules({ ...frankie, form: { ...frankie.form, claimedAmount } }, 3).map(
        ({ code }) => code,
      )
    expect(violatedAt(14999)).toEqual(['4-B'])
    expect(violatedAt(15000)).toEqual([])
    expect(violatedAt(20000)).toEqual([])
    expect(violatedAt(20001)).toEqual(['1-B'])
  })

  it('ignores rules that are not active yet', () => {
    expect(findViolatedRules(frankie, 2)).toEqual([])
  })

  it('ranks fraud above denial', () => {
    const unsigned = { ...fakeWeb, form: { ...fakeWeb.form, isSigned: false } }
    expect(getExpectedVerdict(findViolatedRules(unsigned, 2))).toBe('fraud')
  })

  it('requires a denial to cite the right clause', () => {
    const cite = (citedRuleId: string) =>
      evaluateDecision(frankie, { verdict: 'denied', citedRuleId })
    expect(cite('laser-exclusion').isCorrect).toBe(true)
    expect(cite('coverage-limit').isCorrect).toBe(false)
    expect(cite('laser-exclusion').outcome?.villainOriginId).toBe('frankie-reyes')
    expect(evaluateDecision(ze, { verdict: 'approved' }).isCorrect).toBe(true)
  })
})

describe('case generator', () => {
  it('is deterministic for a seed', () => {
    expect(generateDayCases(2, 42)).toEqual(generateDayCases(2, 42))
    expect(generateDayCases(2, 42)).not.toEqual(generateDayCases(2, 43))
  })

  it('serves 4, 5 and 5 clients, never repeating a claimant', () => {
    for (const seed of SEEDS) {
      const queues = days.map(({ day }) => generateDayCases(day, seed))
      expect(queues.map((queue) => queue.length)).toEqual([4, 5, 5])
      expect(new Set(queues.flat().map(({ claimant }) => claimant.name)).size).toBe(14)
      days.forEach(({ fixedCasePosition }, i) =>
        expect(queues[i][fixedCasePosition]).toBe(fixedCases[i]),
      )
    }
  })

  it('makes every case solvable with the day tools, with a single possible verdict', () => {
    for (const seed of SEEDS) {
      for (const { day, stamps, tools } of days) {
        for (const claim of generateDayCases(day, seed)) {
          expect(stamps).toContain(claim.expectedVerdict)
          const verdicts = rules
            .filter(({ id }) => claim.violatedRuleIds.includes(id))
            .map(({ verdictOnViolation }) => verdictOnViolation)
          expect(new Set(verdicts).size).toBeLessThanOrEqual(1)
          expect(claim.polaroid !== null).toBe(tools.includes('polaroid'))
          if (!tools.includes('map')) expect(claim.mapRecord).toBeNull()
          expect(claim.form.description).not.toContain('{')
          expect(claim.form.claimedAmount).toBeGreaterThan(0)
          if (!claim.truth.isLegitimate) expect(claim.expectedVerdict).toBe('fraud')
        }
      }
    }
  })

  it('reaches every verdict on days 2 and 3, and each day exercises its new rule', () => {
    for (const seed of SEEDS) {
      const violated = (day: 1 | 2 | 3) =>
        generateDayCases(day, seed).flatMap(({ violatedRuleIds }) => violatedRuleIds)
      expect(violated(1).sort()).toEqual(['coverage-limit', 'signature-required'])
      expect(violated(2)).toContain('evidence-match')
      expect(violated(3).filter((id) => id === 'laser-exclusion')).toHaveLength(2)
      expect(violated(3)).toContain('incident-on-record')
    }
  })

  it('has a day 3 fraud that only the map reveals, and an honest client to approve', () => {
    for (const seed of SEEDS) {
      const queue = generateDayCases(3, seed)
      const mapOnly = queue.filter(({ violatedRuleIds }) => violatedRuleIds.join() === 'incident-on-record')
      expect(mapOnly).toHaveLength(1)
      expect(mapOnly[0].mapRecord?.incident.district).not.toBe(mapOnly[0].form.incident.district)
      expect(queue.some(({ expectedVerdict }) => expectedVerdict === 'approved')).toBe(true)
    }
  })

  it('logs the recorded incidents in order', () => {
    const queue = generateDayCases(3, 42)
    const times = getIncidentLog(queue).map(({ incident }) => `${incident.date} ${incident.time}`)
    expect(times).toEqual([...times].sort())
    expect(times).toHaveLength(queue.filter(({ mapRecord }) => mapRecord).length)
  })
})

describe('content data', () => {
  it('has templates and evidence for every super signature', () => {
    for (const { id, visualSignatures } of supers) {
      const template = caseTemplates.superTemplates[id]
      expect(Object.keys(template.signatureEvidence)).toEqual(visualSignatures.map((s) => s.id))
    }
  })

  it('has a place on every subject for each clue, and one large mark per forgery', () => {
    for (const { id, damageType } of supers) {
      const { signatureEvidence, forgedEvidence } = caseTemplates.superTemplates[id]
      const genuine = Object.values(signatureEvidence)
      for (const clues of [genuine, forgedEvidence])
        expect(clues.filter(({ spot }) => spot === 'main')).toHaveLength(1)
      for (const { id: subjectId, damageSpots } of caseTemplates.subjects)
        for (const { spot } of [...genuine, ...forgedEvidence])
          expect(damageSpots[damageType], `${subjectId} ${damageType}`).toHaveProperty(spot)
    }
  })

  it('places every address in a district of the map', () => {
    const names = districts.map(({ name }) => name)
    for (const { district } of caseTemplates.locations) expect(names).toContain(district)
    for (const { form } of fixedCases) expect(names).toContain(form.incident.district)
  })

  it('only uses known ids and union values', () => {
    for (const { verdictOnViolation } of rules)
      expect(['denied', 'fraud']).toContain(verdictOnViolation)
    for (const { form, outcomes, day } of fixedCases) {
      expect(supers.map(({ id }) => id)).toContain(form.claimedSuperId)
      expect(Object.keys(outcomes).sort()).toEqual([...days[day - 1].stamps].sort())
    }
  })
})

describe('newspaper', () => {
  const approveZe = evaluateDecision(ze, { verdict: 'approved' })

  it('has a briefing for every day', () => {
    expect(briefings.days.map(({ day }) => day)).toEqual(days.map(({ day }) => day))
  })

  it('leads with the consequences of the previous day', () => {
    const [lead, ...rest] = getDayEdition(2, [result(true), approveZe])
    expect(lead).toEqual({ ...approveZe.outcome?.newspaper, claimant: ze.claimant })
    expect(rest).toHaveLength(briefings.days[1].stories.length)
    expect(getDayEdition(1, [])[0].headline).toBe(briefings.days[0].stories[0].headline)
  })

  it('ends with the state of the home insurance', () => {
    const ending = (skipped: string[]) =>
      getFinalEdition([], [buildDayReport(3, [], 100, skipped)], 'neutral').at(-1)?.body
    expect(ending([])).toBe(briefings.epilogue.homeInsured.body)
    expect(ending(['home-insurance'])).toBe(briefings.epilogue.homeUninsured.body)
  })
})

describe('economy', () => {
  it('charges home insurance only every third day', () => {
    const ids = (day: number) => getDueExpenses(day).map(({ id }) => id)
    expect(ids(1)).toEqual(['rent', 'food'])
    expect(ids(3)).toEqual(['rent', 'food', 'home-insurance'])
  })

  it('pays a perfect day 1', () => {
    const report = buildDayReport(1, Array(4).fill(result(true)), 40)
    expect(report).toMatchObject({ casePay: 60, quotaBonus: 25, fines: 0, balanceAfter: 65 })
  })

  it('warns on the first error and fines from the second', () => {
    const wrong = (count: number) => buildDayReport(1, Array(count).fill(result(false)), 0).fines
    expect([wrong(1), wrong(2), wrong(3)]).toEqual([0, 10, 20])
  })

  it('pays the fraud bonus only when fraud was the right call', () => {
    const report = buildDayReport(2, [result(true, 'fraud'), result(false, 'fraud')], 0)
    expect(report.fraudBonus).toBe(15)
  })

  it('lets the player skip insurance but not rent', () => {
    const report = buildDayReport(3, [], 100, ['home-insurance', 'rent'])
    expect(report.paidExpenses.map(({ id }) => id)).toEqual(['rent', 'food'])
    expect(report.balanceAfter).toBe(40)
  })
})
