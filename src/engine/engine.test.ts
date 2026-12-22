import { describe, expect, it } from 'vitest'
import { briefings, caseTemplates, days, deskNotes, districts, fixedCases, lastDay, rules, supers } from '../data'
import type { CaseResult, ClaimCase, GameDay, ShopItemId, StoryVerdicts, Verdict } from '../types/game'
import { drawClient, getVisits, LINE_LENGTH, nameSwindler, rememberClients, type RunHistory } from './caseGenerator'
import { buildDayReport, getDueExpenses } from './economy'
import { isAudited } from './bribe'
import { getHomeAnswers, getLandedNotes, settleNotes } from './deskNotes'
import { getIncidentLog } from './incidents'
import { getCampaignEnding } from './endings'
import { getLastNight, getZeMonth } from './lastDay'
import { getDayEdition, getFinalEdition, getMemo } from './newspaper'
import { getCasesOnMap, isClosingTime } from './shift'
import { countClues, getKnownSupers, isMet, isTrusted } from './story'
import { getGuilt } from './stress'
import { evaluateDecision, findViolatedRules, getExpectedVerdict } from './rules'

const [ze, fakeWeb, frankie] = fixedCases
const mechaDoom = fixedCases.find(({ id }) => id === 'day6-mecha-doom')!
const celeste = fixedCases.find(({ id }) => id === 'day8-celeste-amaral')!
const BRANCHING = [ze, fakeWeb, frankie, mechaDoom, celeste]
/** The ways the story can branch after each of the cases that branch it. */
const ALL_APPROVED: StoryVerdicts = Object.fromEntries(BRANCHING.map(({ id }) => [id, 'approved']))
const BY_THE_MANUAL: StoryVerdicts = {
  ...Object.fromEntries(BRANCHING.map(({ id, expectedVerdict }) => [id, expectedVerdict])),
}
const ZE_DENIED: StoryVerdicts = { ...BY_THE_MANUAL, [ze.id]: 'denied', [mechaDoom.id]: 'denied' }
const ALL_DENIED: StoryVerdicts = Object.fromEntries(fixedCases.map(({ id }) => [id, 'denied' as const]))
const STORIES = [ALL_APPROVED, BY_THE_MANUAL, ZE_DENIED]
const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919)

const result = (
  isCorrect: boolean,
  verdict: Exclude<Verdict, 'denied' | 'settlement'> = 'approved',
): CaseResult => ({
  caseId: 'x',
  decision: { verdict },
  isCorrect,
  outcome: null,
})

const drawLine = (day: GameDay, seed: number, history: RunHistory = {}, length = LINE_LENGTH) =>
  Array.from({ length }, (_, turn) => drawClient(day, seed, turn, history))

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

  it('denies who names the wrong super, and keeps fraud for staged damage', () => {
    const drawn = SEEDS.slice(0, 40).flatMap((seed) => drawLine(5, seed, {}, 8))
    const mistaken = drawn.filter(({ truth, form }) => truth.actualSuperId && truth.actualSuperId !== form.claimedSuperId)
    const staged = drawn.filter(({ truth }) => truth.actualSuperId === null)
    expect(mistaken.length).toBeGreaterThan(0)
    expect(staged.length).toBeGreaterThan(0)
    for (const { expectedVerdict, violatedRuleIds } of mistaken)
      expect([expectedVerdict, violatedRuleIds]).toEqual(['denied', ['evidence-match']])
    for (const { expectedVerdict, violatedRuleIds } of staged) {
      expect(expectedVerdict).toBe('fraud')
      expect(violatedRuleIds).toContain('evidence-forged')
    }
  })

  it('requires a denial to cite the right clause', () => {
    const cite = (citedRuleId: string) =>
      evaluateDecision(frankie, { verdict: 'denied', citedRuleId })
    expect(cite('laser-exclusion').isCorrect).toBe(true)
    expect(cite('coverage-limit').isCorrect).toBe(false)
    expect(cite('laser-exclusion').outcome?.villainOriginId).toBe('frankie-reyes')
    expect(evaluateDecision(ze, { verdict: 'approved' }).isCorrect).toBe(true)
  })

  it('requires a partial settlement for covered claims strictly above $12.000 on day 10', () => {
    const lurdes = fixedCases.find(({ id }) => id === 'day10-dona-lurdes')!
    const verdictAt = (claimedAmount: number) =>
      getExpectedVerdict(findViolatedRules({ ...lurdes, form: { ...lurdes.form, claimedAmount } }, 10))
    expect(verdictAt(12000)).toBe('approved')
    expect(verdictAt(12050)).toBe('settlement')
    expect(verdictAt(20000)).toBe('settlement')
    expect(verdictAt(20050)).toBe('denied')
    expect(evaluateDecision(lurdes, { verdict: 'settlement', rate: 30 }).isCorrect).toBe(true)
    expect(evaluateDecision(lurdes, { verdict: 'settlement', rate: 50 }).isCorrect).toBe(true)
    expect(evaluateDecision(lurdes, { verdict: 'approved' }).isCorrect).toBe(false)
  })
})

describe('case generator', () => {
  it('is deterministic for a seed', () => {
    expect(drawLine(2, 42)).toEqual(drawLine(2, 42))
    expect(drawLine(2, 42)).not.toEqual(drawLine(2, 43))
  })

  it('never runs out of clients, and repeats nobody until all have come', () => {
    const line = drawLine(2, 42, {}, 40)
    expect(new Set(line.map(({ id }) => id)).size).toBe(40)
    expect(new Set(line.slice(0, 19).map(({ claimant }) => claimant.name)).size).toBe(19)
  })

  it('calls new faces first, and greets who came before as such', () => {
    const { returningGreetings, releasedGreetings } = caseTemplates.dialogue
    for (const seed of SEEDS.slice(0, 50)) {
      const yesterday = drawLine(2, seed, {}, 10)
      const results = yesterday.map(({ id, expectedVerdict }) => ({
        ...result(true),
        caseId: id,
        decision:
          expectedVerdict === 'denied'
            ? { verdict: expectedVerdict, citedRuleId: 'x' }
            : expectedVerdict === 'settlement'
              ? { verdict: expectedVerdict, rate: 40 as const }
              : { verdict: expectedVerdict },
      }))
      const clients = rememberClients({}, yesterday, results)
      expect(Object.keys(clients)).toHaveLength(10)

      const everyone = caseTemplates.claimants.length
      const today = drawLine(3, seed, { clients }, everyone)
      today.forEach(({ claimant, dialogue }, turn) => {
        const past = clients[claimant.portraitId]
        expect(past === undefined).toBe(turn < everyone - 10)
        expect(releasedGreetings.includes(dialogue.greeting)).toBe(past === 'arrested')
        expect(returningGreetings.includes(dialogue.greeting)).toBe(past === 'served' && turn % 2 === 0)
      })
    }
  })

  it('remembers only the drawn clients who were served', () => {
    const line = drawLine(2, 42)
    const clients = rememberClients({}, [fakeWeb, ...line], [
      evaluateDecision(fakeWeb, { verdict: 'fraud' }),
      { ...result(true), caseId: line[0].id },
    ])
    expect(clients).toEqual({ [line[0].claimant.portraitId]: 'served' })
  })

  it('schedules the fixed cases that fit the story, within the shift', () => {
    for (const verdicts of STORIES) {
      for (const { day, visitTimes } of days) {
        const visits = getVisits(day, verdicts)
        expect(visits).toHaveLength(visitTimes.length)
        expect(visits.map(({ at }) => at)).toEqual(visits.map(({ at }) => at).sort((a, b) => a - b))
        for (const { at, claimCase } of visits) {
          expect(isClosingTime(at)).toBe(false)
          expect(isMet(claimCase.requires, verdicts)).toBe(true)
        }
      }
    }
  })

  it('brings Valdir back seven times, marked by the last stamp, and honest only once', () => {
    const visits = fixedCases.filter(({ claimant }) => claimant.name === 'Valdir Trambique')
    expect(visits.map(({ day }) => day)).toEqual([2, 5, 11, 18, 22, 25, 28])
    expect(visits.map(({ expectedVerdict }) => expectedVerdict)).toEqual([...Array(6).fill('fraud'), 'approved'])
    for (const [index, { id, day }] of visits.entries()) {
      if (index === 0) continue
      const last = visits[index - 1]
      const faces = days[last.day - 1].stamps.map((verdict) => {
        const { claimCase } = getVisits(day, { [last.id]: verdict }).find((visit) => visit.claimCase.id === id)!
        expect(claimCase.dialogue.greeting, `${id} ${verdict}`).not.toBe(visits[index].dialogue.greeting)
        const violated = findViolatedRules(claimCase, day)
        expect(violated.map((rule) => rule.id), `${id} ${verdict}`).toEqual(claimCase.violatedRuleIds)
        expect(getExpectedVerdict(violated)).toBe(visits[index].expectedVerdict)
        return claimCase.claimant.portraitId
      })
      expect(new Set(faces).size).toBe(3)
    }
  })

  it('stains every photo that names the Ácido Vivo, forged or not, and never over a detail', () => {
    const claims = SEEDS.flatMap((seed) => drawLine(22, seed, {}, 40)).filter(({ polaroid }) => polaroid)
    const acid = claims.filter(({ form }) => form.claimedSuperId === 'living-acid')
    expect(acid.length).toBeGreaterThan(0)
    expect(acid.some(({ expectedVerdict }) => expectedVerdict === 'fraud')).toBe(true)
    for (const { polaroid } of acid) {
      const stain = polaroid!.stain!
      expect(stain).toBeDefined()
      for (const spot of polaroid!.hotspots) {
        expect(Math.hypot(spot.x - stain.x, spot.y - stain.y)).toBeGreaterThan(spot.radius + stain.radius)
      }
    }
    for (const { form, polaroid } of claims.filter(({ form }) => form.claimedSuperId !== 'living-acid')) {
      expect(polaroid!.stain, form.claimedSuperId).toBeUndefined()
    }
  })

  it('denies the real damage of the Voltagem off the map, but still calls a forged one fraud', () => {
    const claims = SEEDS.flatMap((seed) => drawLine(14, seed, {}, 40))
    const voltage = claims.filter(({ form }) => form.claimedSuperId === 'voltage')
    const offRecord = voltage.filter(({ violatedRuleIds }) => violatedRuleIds.includes('unrecorded-voltage'))
    expect(offRecord.length).toBeGreaterThan(0)
    for (const claim of offRecord) {
      expect(claim.mapRecord).toBeNull()
      expect(claim.expectedVerdict).toBe('denied')
      expect(claim.violatedRuleIds).not.toContain('incident-on-record')
    }
    for (const claim of voltage.filter(({ polaroid }) => polaroid?.hotspots.some(({ matchesSignatureId }) => !matchesSignatureId))) {
      expect(claim.expectedVerdict).toBe('fraud')
    }
  })

  it('fines on day 29 the papers the audit finds in the drawer, unless they hide in a false bottom', () => {
    const fines = (verdicts: StoryVerdicts, owned: ShopItemId[] = []) =>
      buildDayReport(29, [], 500, [], verdicts, owned).paidExpenses.some(({ id }) => id === 'drawer-fine')
    const audited: StoryVerdicts = { 'day28-severino-log': 'approved' }
    expect(isAudited(29, audited)).toBe(true)
    expect(fines({ ...audited, 'day14-reporter': 'approved' })).toBe(true)
    expect(fines({ ...audited, 'day13-frankie-notebook': 'approved' })).toBe(true)
    expect(fines({ ...audited, 'day14-reporter': 'approved' }, ['false-bottom'])).toBe(false)
    expect(fines({ ...audited, 'day14-reporter': 'denied' })).toBe(false)
    // No audit, no search.
    expect(fines({ 'day14-reporter': 'approved' })).toBe(false)
  })

  it('counts the clues of the scheme kept, and from three the company opens the drawers on day 29', () => {
    const three: StoryVerdicts = {
      'day13-frankie-notebook': 'approved',
      'day14-reporter': 'approved',
      'day28-severino-log': 'denied',
    }
    expect(countClues({})).toBe(0)
    expect(countClues({ 'day14-reporter': 'approved', 'day17-helena-glue': 'approved' })).toBe(1)
    expect(countClues(three)).toBe(3)
    expect(isAudited(29, three)).toBe(true)
    expect(isAudited(29, { 'day13-frankie-notebook': 'approved', 'day14-reporter': 'approved' })).toBe(false)
    expect(getMemo(29, three).some((line) => line.includes('gavetas'))).toBe(true)
  })

  it('tells the endings another way for whoever knew of the scheme', () => {
    const knew: StoryVerdicts = { 'day13-frankie-notebook': 'approved', 'day14-reporter': 'approved', 'day28-severino-log': 'approved' }
    expect(getCampaignEnding({ ...knew, 'day27-dossier': 'approved' }, 50).epilogue).toContain('fundo da gaveta')
    expect(getCampaignEnding({ 'day27-dossier': 'approved' }, 50).epilogue).not.toContain('fundo da gaveta')
  })

  it('weighs on the conscience only the honest people hurt, as much as the city minds', () => {
    const honest = { truth: { isLegitimate: true }, expectedVerdict: 'approved' } as ClaimCase
    const swindler = { truth: { isLegitimate: false }, expectedVerdict: 'fraud' } as ClaimCase
    expect(getGuilt(honest, { verdict: 'approved' })).toBe(0)
    expect(getGuilt(honest, { verdict: 'denied', citedRuleId: '1-A' })).toBe(2)
    expect(getGuilt(honest, { verdict: 'fraud' })).toBe(3)
    expect(getGuilt({ ...honest, expectedVerdict: 'denied' }, { verdict: 'denied', citedRuleId: '1-A' })).toBe(1)
    expect(getGuilt(swindler, { verdict: 'fraud' })).toBe(0)
    // The city cheers when the boss is denied: no guilt there.
    expect(getGuilt({ ...honest, publicOpinion: { denied: 6 } } as ClaimCase, { verdict: 'denied', citedRuleId: '1-B' })).toBe(0)
  })

  it('brings the last four supers of the GDD, each on its day', () => {
    const known = (day: GameDay) => getKnownSupers(day, {}).map(({ id }) => id)
    const arrivals = { voltage: 11, 'urban-phoenix': 14, 'shadow-mistress': 16, 'living-acid': 19 }
    for (const [id, day] of Object.entries(arrivals)) {
      expect(known((day - 1) as GameDay)).not.toContain(id)
      expect(known(day as GameDay)).toContain(id)
    }
    // A Syndicate villain is only claimed against where the 5-A applies.
    const claims = SEEDS.flatMap((seed) => drawLine(20, seed, {}, 12))
    for (const claim of claims.filter(({ form }) => form.claimedSuperId === 'shadow-mistress')) {
      expect(claim.violatedRuleIds).toContain('5-A')
    }
  })

  it('makes every case solvable with the day tools, with a single possible verdict', () => {
    for (const seed of SEEDS) {
      for (const { day, stamps, tools } of days) {
        const verdicts = STORIES[seed % 3]
        const known = getKnownSupers(day, verdicts).map(({ id }) => id)
        const fixed = getVisits(day, verdicts).map(({ claimCase }) => claimCase)
        for (const claim of [...fixed, ...drawLine(day, seed, { verdicts }, 12)]) {
          expect(known).toContain(claim.form.claimedSuperId)
          expect(stamps).toContain(claim.expectedVerdict)
          const verdicts = rules
            .filter(({ id }) => claim.violatedRuleIds.includes(id))
            .map(({ verdictOnViolation }) => verdictOnViolation)
          // Staged evidence comes before any other clause, as the manual says.
          if (!claim.violatedRuleIds.includes('evidence-forged')) expect(new Set(verdicts).size).toBeLessThanOrEqual(1)
          expect(claim.polaroid !== null).toBe(tools.includes('polaroid'))
          if (!tools.includes('map')) expect(claim.mapRecord).toBeNull()
          expect(claim.form.description).not.toContain('{')
          expect(claim.form.claimedAmount).toBeGreaterThan(0)
          if (!claim.truth.isLegitimate) expect(claim.expectedVerdict).toBe('fraud')
        }
      }
    }
  }, 15_000)

  it('exercises the rules of each day before repeating any kind of case', () => {
    for (const seed of SEEDS) {
      const violated = (day: GameDay) =>
        drawLine(day, seed, { verdicts: BY_THE_MANUAL }, days[day - 1].proceduralSlots.length).flatMap(
          ({ violatedRuleIds }) => violatedRuleIds,
        )
      expect(violated(1).sort()).toEqual(['coverage-limit', 'signature-required'])
      expect(violated(2)).toContain('evidence-match')
      expect(violated(2)).toContain('evidence-forged')
      expect(violated(3)).toContain('laser-exclusion')
      expect(violated(3)).toContain('incident-on-record')
      expect(violated(4)).toContain('terrorism-exclusion')
      expect(violated(7)).toContain('villain-policy')
      expect(violated(10)).toContain('partial-settlement')
      expect(violated(12)).toContain('unregistered-entity')
      expect(violated(13)).toContain('police-report')
      expect(violated(15)).toContain('identity-match')
      expect(violated(17)).toContain('price-table')
      expect(violated(19)).toContain('duplicate-claim')
      expect(violated(21)).toContain('warzone-exclusion')
      expect(violated(22)).toContain('chronos-aging')
      expect(violated(26)).toContain('absurd-clause')
    }
  })

  it('brings villains on day 7, judged only by the policy stapled to the form', () => {
    for (const seed of SEEDS.slice(0, 60)) {
      const villains = drawLine(7, seed, { verdicts: BY_THE_MANUAL }, 12).filter(({ form }) => form.villainPolicy)
      expect(villains.length).toBeGreaterThan(0)
      for (const { form, expectedVerdict, violatedRuleIds, claimant } of villains) {
        const policy = form.villainPolicy!
        const isCovered = policy.declaredItems.includes(policy.item) && !policy.isCrime
        expect(expectedVerdict).toBe(isCovered ? 'approved' : 'denied')
        expect(violatedRuleIds).toEqual(isCovered ? [] : ['villain-policy'])
        expect(supers.find(({ id }) => id === form.claimedSuperId)?.alignment).toBe('hero')
        expect(caseTemplates.villains.claimants).toContainEqual(claimant)
      }
    }
    for (const day of [1, 2, 3, 4, 5, 6] as GameDay[])
      expect(drawLine(day, 7, { verdicts: BY_THE_MANUAL }, 12).some(({ form }) => form.villainPolicy)).toBe(false)
  })

  it('has a day 3 fraud that only the map reveals, and an honest client to approve', () => {
    for (const seed of SEEDS) {
      const line = drawLine(3, seed, {}, days[2].proceduralSlots.length)
      const mapOnly = line.filter(({ violatedRuleIds }) => violatedRuleIds.join() === 'incident-on-record')
      expect(mapOnly).toHaveLength(1)
      expect(mapOnly[0].mapRecord?.incident.district).not.toBe(mapOnly[0].form.incident.district)
      expect(line.some(({ expectedVerdict }) => expectedVerdict === 'approved')).toBe(true)
    }
  })

  it('opens day 3 with Frankie, while the new clause is fresh', () => {
    expect(getVisits(3, {})[0]).toMatchObject({ at: 0, claimCase: { id: frankie.id } })
  })

  it('brings Frankie back with a true tip, or O Cobrador in his place', () => {
    for (const seed of SEEDS) {
      const [frankieBack] = getVisits(4, ALL_APPROVED)
      expect(frankieBack.at).toBe(0)
      expect(frankieBack.claimCase.claimant).toEqual(frankie.claimant)
      const line = drawLine(4, seed, { verdicts: ALL_APPROVED })
      const [tip] = nameSwindler(frankieBack.claimCase, line).dialogue.statements
      expect(tip).not.toContain('{swindler}')
      const swindler = line.find(({ claimant }) => tip.includes(claimant.name))
      expect(swindler?.expectedVerdict).toBe('fraud')
    }
    const has = (verdicts: StoryVerdicts, day: GameDay) =>
      getKnownSupers(day, verdicts).some(({ id }) => id === 'collector')
    expect([has(ALL_APPROVED, 5), has(BY_THE_MANUAL, 4), has(BY_THE_MANUAL, 5)]).toEqual([false, false, true])
    expect(getVisits(5, BY_THE_MANUAL).at(-1)?.claimCase.form.claimedSuperId).toBe('collector')
  })

  it('logs on the map, in order, who is at the booth, who is in line and the next visit', () => {
    const [current, ...line] = drawLine(3, 42, {}, 5)
    const visits = getVisits(3)
    const onMap = getCasesOnMap(current, line, visits)
    expect(onMap).toEqual([current, ...line, visits[0].claimCase])
    const times = getIncidentLog(onMap).map(({ incident }) => `${incident.date} ${incident.time}`)
    expect(times).toEqual([...times].sort())
    expect(times).toHaveLength(onMap.filter(({ mapRecord }) => mapRecord).length)
    // Every district has room for all the pins.
    for (const { pins } of districts) expect(pins.length).toBeGreaterThanOrEqual(onMap.length)
  })
})

describe('the last day', () => {
  const HELPED: StoryVerdicts = { [ze.id]: 'approved', 'day4-ze-newsstand': 'approved', 'day10-ze-da-banca': 'settlement' }
  const REFUSED: StoryVerdicts = { [ze.id]: 'denied', 'day4-ze-cart': 'denied', 'day10-ze-da-banca': 'settlement' }
  const last = (verdicts: StoryVerdicts) => getVisits(30, verdicts)[0].claimCase
  const notes = (verdicts: StoryVerdicts, clock: number, called: ClaimCase[] = []) =>
    getLandedNotes(30, verdicts, clock, called).map(({ caseId }) => caseId)
  const names = (verdicts: StoryVerdicts) => getLastNight(verdicts).map(({ name }) => name)

  it('sums up the month of Seu Zé, with a settlement as half a help', () => {
    expect(getZeMonth({})).toBe('settlement')
    expect(getZeMonth(HELPED)).toBe('approved')
    expect(getZeMonth(REFUSED)).toBe('denied')
    // By the manual: paid once, refused when the Sindicato did it, and settled.
    const manual = { [ze.id]: 'approved', 'day4-ze-newsstand': 'denied', 'day10-ze-da-banca': 'settlement' } as const
    expect(getZeMonth(manual)).toBe('settlement')
    expect(getZeMonth({ ...manual, 'day7-ze-robot': 'denied' })).toBe('settlement')
  })

  it('brings him with a gift, as always, or not at all', () => {
    expect(last(HELPED).polaroid?.props).toHaveLength(1)
    expect(last(HELPED).absence).toBeUndefined()
    expect(notes(HELPED, 480)).toEqual([])
    expect(notes(HELPED, 240, [last(HELPED)])).toEqual(['day30-ze-paper'])
    expect(last({}).absence).toBeUndefined()
    expect(last({}).polaroid?.props).toBeUndefined()
    expect(notes({}, 480, [last({})])).toEqual([])
    expect(last(REFUSED).absence?.text).toContain('Ninguém veio')
    expect(notes(REFUSED, 259)).toEqual([])
    expect(notes(REFUSED, 260)).toEqual(['day30-bia-newsstand'])
    expect(getCasesOnMap(null, [], getVisits(30, REFUSED))).toEqual([])
  })

  it('closes the newsstand in the final newspaper, and in the ending that mentions him', () => {
    const lead = (verdicts: StoryVerdicts) => getFinalEdition([], [], 'neutral', verdicts)[0].headline
    expect(lead(REFUSED)).toContain('NÃO ABRE MAIS')
    expect(lead(HELPED)).not.toContain('NÃO ABRE MAIS')
    expect(getCampaignEnding(REFUSED, 80).epilogue).not.toContain('Seu Zé')
    expect(getCampaignEnding(REFUSED, 80).newspaper.body).not.toContain('Seu Zé')
    expect(getCampaignEnding(HELPED, 80).epilogue).toContain('Seu Zé')
  })

  it('fills the street with who was paid, unless arrested the last time', () => {
    const cases = new Set([...fixedCases.map(({ id }) => id), ...deskNotes.map(({ caseId }) => caseId)])
    for (const { visits } of lastDay.street.people) for (const id of visits) expect(cases).toContain(id)
    for (const id of lastDay.ze.visits) expect(cases).toContain(id)
    expect(names({})).toEqual([])
    expect(names(ALL_DENIED)).toEqual([])
    expect(names(Object.fromEntries([...cases].map((id) => [id, 'approved'])))).toHaveLength(7)
    expect(names({ 'day8-celeste-amaral': 'denied', 'day16-celeste-denied': 'approved' })).toEqual(['Celeste Amaral'])
    expect(names({ 'day3-frankie-reyes': 'approved', 'day29-frankie-headlight': 'denied' })).toEqual(['Frankie Reyes'])
    expect(names({ 'day3-frankie-reyes': 'approved', 'day29-frankie-headlight': 'fraud' })).toEqual([])
    // Paying his scams does not count: only the day he told the truth.
    expect(names({ 'day2-fake-web': 'approved', 'day28-valdir-truth': 'denied' })).toEqual([])
  })
})

describe('the trust of Vera Lins', () => {
  const SIGNS: StoryVerdicts[] = [
    { 'day8-bribe': 'denied' },
    { 'day14-reporter': 'approved' },
    { 'day14-vera-lins': 'approved' },
    { 'day13-norma-note': 'approved' },
  ]
  const ALL_SIGNS: StoryVerdicts = Object.assign({}, ...SIGNS)
  const without = (index: number): StoryVerdicts => Object.assign({}, ...SIGNS.filter((_, sign) => sign !== index))
  const dossier = (verdicts: StoryVerdicts) => getLandedNotes(27, verdicts, 0)
  const vera = (verdicts: StoryVerdicts) => getVisits(27, verdicts)[0].claimCase
  const headlines = (verdicts: StoryVerdicts) =>
    getDayEdition(28, [], 'neutral', verdicts).map(({ headline }) => headline).join()

  it('takes any three of the four signs, and Frankie counts once', () => {
    expect(isTrusted({})).toBe(false)
    expect(isTrusted(ALL_SIGNS)).toBe(true)
    for (const index of SIGNS.keys()) expect(isTrusted(without(index))).toBe(true)
    for (const sign of SIGNS) expect(isTrusted(sign)).toBe(false)
    expect(isTrusted({ ...SIGNS[0], ...SIGNS[1] })).toBe(false)
    expect(isTrusted({ ...SIGNS[0], ...SIGNS[3], 'day13-frankie-notebook': 'approved' })).toBe(false)
    expect(isTrusted({ ...without(3), 'day8-bribe': 'fraud' })).toBe(false)
    expect(isTrusted({ ...without(0), 'day8-bribe': 'approved' })).toBe(true)
  })

  it('brings the dossier only to who earned it', () => {
    expect(dossier(ALL_SIGNS).map(({ caseId }) => caseId)).toEqual(['day27-dossier'])
    expect(dossier(SIGNS[0])).toEqual([])
    expect(settleNotes(27, SIGNS[0])).not.toHaveProperty('day27-dossier')
    const withNotebook = { ...without(3), 'day13-frankie-notebook': 'approved' } as const
    expect(dossier(withNotebook)[0].lines.join()).toContain('A caderneta do Frankie')
    expect(dossier(ALL_SIGNS)[0].lines.join()).not.toContain('A caderneta do Frankie')
  })

  it('changes what she says, but never the stamp', () => {
    expect(vera(ALL_SIGNS).dialogue.statements.join()).toContain('entrevista')
    expect(vera(ALL_SIGNS).dialogue.statements.join()).toContain('Norma Reyes')
    expect(vera(SIGNS[0]).dialogue.statements).toEqual([
      'Eu tinha uma coisa para lhe entregar. Mudei de ideia.',
      expect.any(String),
    ])
    expect(vera(ALL_SIGNS).form).toEqual(vera(SIGNS[0]).form)
  })

  it('tells on day 28 what became of the special edition, once', () => {
    expect(headlines({ ...ALL_SIGNS, 'day27-dossier': 'approved' })).toMatch(/^VERA LINS RECEBE[^,]*,METRO/)
    expect(headlines({ ...ALL_SIGNS, 'day27-dossier': 'denied' })).toMatch(/^EDIÇÃO EXTRA É ADIADA[^,]*,METRO/)
    expect(headlines(SIGNS[0])).toMatch(/^EDIÇÃO EXTRA É CANCELADA[^,]*,METRO/)
  })
})

describe('the arc of O Cobrador', () => {
  const HUNTED: StoryVerdicts = { ...BY_THE_MANUAL, 'day4-norma-reyes': 'approved' }
  const CALLED: StoryVerdicts = { ...HUNTED, 'day13-norma-note': 'denied' }
  const SILENT: StoryVerdicts = { ...HUNTED, 'day13-norma-note': 'approved' }
  const FRIEND: StoryVerdicts = { ...ALL_APPROVED, 'day4-frankie-returns': 'approved' }
  const headlines = (day: GameDay, verdicts: StoryVerdicts) =>
    getDayEdition(day, [], 'neutral', verdicts).map(({ headline }) => headline).join()
  const billsOf = (day: GameDay, verdicts: StoryVerdicts) =>
    getDueExpenses(day, verdicts).map(({ id, amount }) => `${id} ${amount}`)

  it('asks for one choice on day 13, about Norma or about the notebook', () => {
    const landed = (verdicts: StoryVerdicts, clock: number) =>
      getLandedNotes(13, verdicts, clock).map(({ caseId }) => caseId)
    expect(landed(HUNTED, 329)).toEqual([])
    expect(landed(HUNTED, 330)).toEqual(['day13-norma-note'])
    expect(landed(FRIEND, 330)).toEqual(['day13-frankie-notebook'])
    expect(landed({ ...FRIEND, 'day4-frankie-returns': 'fraud' }, 330)).toEqual([])
    expect(settleNotes(13, HUNTED)['day13-norma-note']).toBe('approved')
    expect(settleNotes(13, CALLED)['day13-norma-note']).toBe('denied')
  })

  it('pays for the call, and charges for it on day 21, with or without the armored glass', () => {
    const total = (verdicts: StoryVerdicts) => buildDayReport(13, [], 0, [], verdicts).balanceAfter
    expect(total(CALLED) - total(SILENT)).toBe(150)
    expect(billsOf(21, CALLED)).toContain('collector-norma 40')
    expect(buildDayReport(21, [], 0, [], CALLED, ['armored-glass']).paidExpenses.map(({ id }) => id)).toContain(
      'collector-norma',
    )
    expect(billsOf(21, SILENT)).not.toContain('collector-norma 40')
  })

  it('gives a free ride on day 25 to who has a friend', () => {
    expect(billsOf(25, FRIEND)).toContain('transport 0')
    expect(billsOf(24, FRIEND)).toContain('transport 20')
    expect(billsOf(25, HUNTED)).toContain('transport 20')
  })

  it('tells the story in the newspaper', () => {
    expect(headlines(10, HUNTED)).toContain('COBRADOR ARROMBA')
    expect(headlines(10, FRIEND)).not.toContain('COBRADOR')
    const story = (verdicts: StoryVerdicts) => getDayEdition(10, [], 'neutral', verdicts)[0].body
    expect(story({ ...HUNTED, 'day8-celeste-amaral': 'denied', 'day4-norma-reyes': 'denied' })).toContain('Celeste')
    expect(headlines(14, CALLED)).toMatch(/PRESA DE UNIFORME(,|$)/)
    expect(headlines(14, { ...CALLED, 'day4-norma-reyes': 'fraud' })).toContain('SEGUNDA VEZ')
    expect(headlines(14, SILENT)).not.toContain('ENFERMEIRA')
    expect(headlines(21, SILENT)).toContain('PÉ SOLDADO')
  })

  it('brings the same form back on day 29, and what he says depends on the past', () => {
    const last = (verdicts: StoryVerdicts) => getVisits(29, verdicts).at(-1)!.claimCase
    const { form, polaroid } = last(SILENT)
    expect(form).toEqual({ ...frankie.form, oldStampFrom: frankie.id })
    expect(polaroid?.hotspots.map(({ description }) => description)).toEqual(
      frankie.polaroid?.hotspots.map(({ description }) => description),
    )
    expect(last(SILENT).dialogue.statements.at(-1)).toContain('onze pessoas')
    expect(last(CALLED).dialogue.statements.at(-1)).toContain('minha irmã')
    expect(last({ ...CALLED, [frankie.id]: 'fraud' }).dialogue.statements.at(-1)).toContain('a palavra')
    expect(last(FRIEND).id).toBe('day29-frankie-headlight')
    // Above $12.000, but a barred claim is denied, never settled.
    expect(evaluateDecision(last(SILENT), { verdict: 'denied', citedRuleId: 'partial-settlement' }).isCorrect).toBe(false)
  })

  it('leaves on day 30 what the last stamp decided, always within the page', () => {
    const titles = (verdicts: StoryVerdicts) => getLandedNotes(30, verdicts, 0).map(({ caseId }) => caseId)
    expect(titles({ ...SILENT, 'day29-collector': 'approved' })).toEqual(['day30-key'])
    expect(titles({ ...CALLED, 'day29-collector': 'approved' })).toEqual(['day30-key-mail'])
    expect(titles({ ...SILENT, 'day29-shutter': 'approved' })).toEqual(['day30-form'])
    expect(titles({ ...SILENT, 'day29-collector': 'denied' })).toEqual([])
    for (const verdicts of [CALLED, SILENT, { ...FRIEND, 'day13-frankie-notebook': 'denied' as const }, { ...CALLED, 'day12-helena-vasconcelos': 'denied' as const, 'day24-marlene-offer': 'denied' as const }])
      for (const { day } of days.slice(1)) {
        const yesterday = getVisits((day - 1) as GameDay, verdicts).map(({ claimCase }) =>
          evaluateDecision(claimCase, { verdict: 'approved' }),
        )
        expect(getDayEdition(day, yesterday, 'loved', verdicts).length, `day ${day}`).toBeLessThanOrEqual(3)
      }
  })
})

describe('the four who used to vanish', () => {
  const [helena, pedro, marlene, severino] = [
    'day12-helena-vasconcelos',
    'day18-pedro-soares',
    'day21-dona-marlene-warzone',
    'day25-terremoto-mass',
  ]
  const notes = (day: GameDay, verdicts: StoryVerdicts) => getLandedNotes(day, verdicts, 480).map(({ caseId }) => caseId)
  const bill = (day: GameDay, verdicts: StoryVerdicts, id: string) =>
    getDueExpenses(day, verdicts).find((expense) => expense.id === id)?.amount
  const headlines = (day: GameDay, verdicts: StoryVerdicts) =>
    getDayEdition(day, [], 'neutral', verdicts).map(({ headline }) => headline).join()

  it('lets Helena undo the shredder, and repair the counter', () => {
    const shredded: StoryVerdicts = { 'day14-reporter': 'denied', 'day8-bribe': 'denied', 'day14-vera-lins': 'approved' }
    expect(notes(17, { ...shredded, [helena]: 'settlement' })).toEqual(['day17-helena-glue'])
    expect(notes(17, { ...shredded, [helena]: 'denied' })).toEqual([])
    expect(notes(17, { 'day14-reporter': 'approved', [helena]: 'approved' })).toEqual([])
    expect(isTrusted(shredded)).toBe(false)
    expect(isTrusted({ ...shredded, 'day17-helena-glue': 'approved' })).toBe(true)
    expect(isTrusted({ ...shredded, 'day17-helena-glue': 'denied' })).toBe(false)
    const punched: StoryVerdicts = { 'day20-shutter': 'denied', 'day20-mecha-attack': 'denied' }
    expect([bill(20, { ...punched, [helena]: 'approved' }, 'counter-repair'), bill(20, { ...punched, [helena]: 'denied' }, 'counter-repair')]).toEqual([0, 25])
    expect(headlines(18, { [helena]: 'denied' })).toContain('ATELIÊ')
    expect(headlines(18, { [helena]: 'approved' })).not.toContain('ATELIÊ')
  })

  it('breaks the glass only for who stamps against the Mecha-Doom with the shutter up', () => {
    const glass = (day: GameDay, shutter: Verdict, verdict: Verdict) => {
      const [id, attack] = day === 20 ? ['counter-repair', 'day20-mecha-attack'] : ['blackout-bandage', 'day29-blackout-attack']
      return bill(day, { [`day${day}-${day === 20 ? '' : 'blackout-'}shutter`]: shutter, [attack]: verdict }, id)
    }
    expect([glass(20, 'denied', 'denied'), glass(20, 'approved', 'denied'), glass(20, 'denied', 'approved')]).toEqual([25, undefined, undefined])
    expect([glass(29, 'denied', 'fraud'), glass(29, 'approved', 'fraud'), glass(29, 'denied', 'approved')]).toEqual([20, undefined, undefined])
  })

  it('makes the bus of Bia depend on the motorcycle', () => {
    expect(notes(23, { [pedro]: 'settlement' })).toEqual(['day23-bia-bus'])
    expect(notes(23, { [pedro]: 'fraud' })).toEqual(['day23-bia-cast'])
    expect([bill(23, { [pedro]: 'approved' }, 'bia-cast'), bill(23, { [pedro]: 'denied' }, 'bia-cast')]).toEqual([undefined, 30])
  })

  it('feeds the house on a Friday to who helped Dona Marlene, sooner or later', () => {
    const friday = days[25].date
    expect(new Date(`${friday}T12:00:00Z`).getUTCDay()).toBe(5)
    const late: StoryVerdicts = { [marlene]: 'denied', 'day24-marlene-offer': 'approved' }
    expect(notes(24, { [marlene]: 'approved' })).toEqual([])
    expect(notes(24, { [marlene]: 'denied' })).toEqual(['day24-marlene-offer'])
    expect(bill(24, late, 'marlene-gas')).toBe(25)
    expect(notes(26, late)).toEqual(['day26-marlene-gas'])
    expect(notes(26, { [marlene]: 'approved' })).toEqual(['day26-marlene-friday'])
    expect([bill(26, late, 'food'), bill(26, { [marlene]: 'approved' }, 'food'), bill(26, { [marlene]: 'denied' }, 'food')]).toEqual([0, 0, 20])
    const sold = settleNotes(24, { [marlene]: 'fraud' })
    expect(headlines(25, sold)).toContain('QUIOSQUE')
    expect(headlines(25, late)).not.toContain('QUIOSQUE')
    expect([getLastNight(late), getLastNight(sold)].map((people) => people.length)).toEqual([1, 0])
  })

  it('brings Severino to the stairs of the inspector, or a page against the boss', () => {
    const open: StoryVerdicts = { [severino]: 'denied', 'day26-severino-stairs': 'approved' }
    const shut = settleNotes(26, { [severino]: 'denied' })
    expect([25, 26, 30].map((day) => bill(day as GameDay, open, 'severino-meals'))).toEqual([undefined, 10, 10])
    expect(bill(26, shut, 'severino-meals')).toBeUndefined()
    expect(getHomeAnswers(26, open)).toEqual({ 'day26-severino-stairs': 'paid' })
    expect(getHomeAnswers(26, shut)).toEqual({ 'day26-severino-stairs': 'refused' })
    expect(notes(28, open)).toEqual(['day28-bia-guests'])
    expect(notes(28, shut)).toEqual([])
    expect(getLastNight(open).map(({ name }) => name)).toEqual(['Severino Mota'])
    expect(notes(28, { [severino]: 'approved' })).toEqual(['day28-severino-log'])
    expect(isAudited(29, { 'day28-severino-log': 'approved' })).toBe(true)
    expect(isAudited(29, { 'day28-severino-log': 'denied' })).toBe(false)
    expect(getMemo(29, { 'day28-severino-log': 'approved' }).join()).toContain('intuição')
  })
})

describe('the grudge of the Sr. Vance', () => {
  const VISITS = ['day5-vance-collector', 'day5-vance-pyro']
  const bills = (day: GameDay, verdicts: StoryVerdicts) =>
    getDueExpenses(day, verdicts)
      .filter(({ id }) => /chair|frame|fraud-stamp/.test(id))
      .map(({ id, amount }) => `${id} ${amount}`)
  const notes = (day: GameDay, verdicts: StoryVerdicts) =>
    getLandedNotes(day, verdicts, 480).map(({ caseId }) => caseId)
  const greeting = (verdicts: StoryVerdicts) =>
    getVisits(28, verdicts).find(({ claimCase }) => claimCase.id === 'day28-metro-collateral-claim')!.claimCase.dialogue
      .greeting

  it('comes whichever villain burned the car, and only when he was turned down', () => {
    for (const visit of VISITS) {
      expect(notes(6, { [visit]: 'approved' })).toEqual([])
      expect(notes(6, { [visit]: 'denied' })).toEqual(['day6-vance-apology'])
      expect(getLandedNotes(6, { [visit]: 'denied' }, 0)[0].lines).toHaveLength(3)
      expect(getLandedNotes(6, { [visit]: 'fraud' }, 0)[0].lines).toHaveLength(4)
      expect(getMemo(6, { [visit]: 'approved' })).toHaveLength(3)
      expect(getMemo(6, { [visit]: 'denied' })).toHaveLength(3)
    }
    expect(getMemo(6, {})).toHaveLength(2)
    expect(notes(6, {})).toEqual([])
  })

  it('charges for the chair until day 10, or for the frame once', () => {
    const [visit] = VISITS
    const proud = settleNotes(6, { [visit]: 'denied' })
    expect(proud['day6-vance-apology']).toBe('denied')
    expect([5, 6, 10, 11].map((day) => bills(day as GameDay, proud))).toEqual([[], ['chair-rent 5'], ['chair-rent 5'], []])
    expect(bills(10, { ...proud, [visit]: 'fraud' })).toEqual(['chair-rent 5', 'fraud-stamp-rent 15'])
    const sorry: StoryVerdicts = { [visit]: 'fraud', 'day6-vance-apology': 'approved' }
    expect([6, 7].map((day) => bills(day as GameDay, sorry))).toEqual([['apology-frame 10'], []])
  })

  it('is what he talks about on day 28', () => {
    const greetings = [
      {},
      { 'day5-vance-pyro': 'approved' },
      { 'day5-vance-pyro': 'denied', 'day6-vance-apology': 'approved' },
      { 'day5-vance-pyro': 'denied', 'day6-vance-apology': 'denied' },
    ].map((verdicts) => greeting(verdicts as StoryVerdicts))
    expect(new Set(greetings).size).toBe(4)
  })

  it('audits day 29 and offers the job to somebody else, if he is turned down again', () => {
    const claim = 'day28-metro-collateral-claim'
    for (const verdict of ['denied', 'fraud'] as const) {
      expect(isAudited(29, { [claim]: verdict })).toBe(true)
      expect(notes(29, { [claim]: verdict })).toEqual(['day29-job-ad'])
    }
    expect(isAudited(29, { [claim]: 'approved' })).toBe(false)
    expect(notes(29, { [claim]: 'approved' })).toEqual([])
    expect([isAudited(11, {}), isAudited(10, {}), isAudited(30, { [claim]: 'denied' })]).toEqual([true, false, false])
  })

  it('makes him promote the inspector against his will', () => {
    const twice: StoryVerdicts = { 'day5-vance-collector': 'denied', 'day28-metro-collateral-claim': 'denied', 'day8-bribe': 'denied' }
    expect(getCampaignEnding(twice, 50).epilogue).toContain('dois formulários barrados')
    expect(getCampaignEnding({ ...twice, 'day5-vance-collector': 'approved' }, 50).epilogue).not.toContain('barrados')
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
      expect(['denied', 'fraud', 'settlement']).toContain(verdictOnViolation)
    for (const { form, outcomes, day } of fixedCases) {
      expect(supers.map(({ id }) => id)).toContain(form.claimedSuperId)
      // Only the cases that make the news have outcomes, and then for every stamp.
      if (Object.keys(outcomes).length > 0)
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

  it('tells one version of the story, in what fits on the front page', () => {
    for (const verdicts of STORIES) {
      for (const { day } of days) {
        const results = fixedCases
          .filter((fixed) => fixed.day === day - 1 && isMet(fixed.requires, verdicts))
          .map((fixed) => evaluateDecision(fixed, { verdict: 'approved' }))
        const edition = getDayEdition(day, results, 'loved', verdicts)
        expect(edition.length).toBeLessThanOrEqual(3)
        const headlines = edition.map(({ headline }) => headline)
        const stories = briefings.days[day - 1].stories
        expect(stories.filter(({ headline }) => headlines.includes(headline)).length).toBe(
          // Day 28 also tells what became of the special edition.
          day === 28 ? 2 : day >= 4 ? 1 : stories.length,
        )
      }
    }
  })

  it('ends with the state of the home insurance', () => {
    const ending = (skipped: string[]) =>
      getFinalEdition([], [buildDayReport(3, [], 100, skipped)], 'neutral').at(-1)?.body
    expect(ending([])).toBe(briefings.epilogue.homeInsured.body)
    expect(ending(['home-insurance'])).toBe(briefings.epilogue.homeUninsured.body)
  })
})

/** The bills of the house, without the requests from home. */
const getBills = (day: number, verdicts: StoryVerdicts = {}) =>
  getDueExpenses(day, verdicts).filter(({ onDay }) => onDay === undefined)

describe('economy', () => {
  it('charges home insurance only every third day', () => {
    const ids = (day: number) => getBills(day).map(({ id }) => id)
    expect(ids(1)).toEqual(['rent', 'food'])
    expect(ids(3)).toEqual(['rent', 'food', 'home-insurance'])
  })

  it('charges the bus after the bridge falls, and the door only if O Cobrador exists', () => {
    const ids = (verdicts: StoryVerdicts) => getBills(5, verdicts).map(({ id }) => id)
    expect(getBills(4, BY_THE_MANUAL).map(({ id }) => id)).toEqual(['rent', 'food', 'transport'])
    expect(ids(ALL_APPROVED)).toEqual(['rent', 'food', 'transport'])
    expect(ids(BY_THE_MANUAL)).toEqual(['rent', 'food', 'transport', 'collector-visit'])
  })

  it('pays a perfect day 1', () => {
    const report = buildDayReport(1, Array(5).fill(result(true)), 40)
    expect(report).toMatchObject({ casePay: 55, quotaBonus: 35, fines: 0, balanceAfter: 70 })
  })

  it('pays little past the quota, and only the first frauds', () => {
    const report = buildDayReport(2, Array(18).fill(result(true, 'fraud')), 0)
    expect(report).toMatchObject({ casePay: 55, extraCount: 13, extraPay: 13, fraudBonus: 30 })
  })

  it('warns on the first error and fines from the second', () => {
    const wrong = (count: number) => buildDayReport(1, Array(count).fill(result(false)), 0).fines
    expect([wrong(1), wrong(2), wrong(3)]).toEqual([0, 10, 20])
  })

  it('fines even the first error during the day 11 surprise audit', () => {
    expect(buildDayReport(11, [result(false)], 100).fines).toBe(10)
  })

  it('pays the fraud bonus only when fraud was the right call', () => {
    const report = buildDayReport(2, [result(true, 'fraud'), result(false, 'fraud')], 0)
    expect(report.fraudBonus).toBe(15)
  })

  it('pays the settlement bonus only for correct 30% settlements', () => {
    const settlement = (isCorrect: boolean, rate: 30 | 40 | 50): CaseResult => ({
      caseId: 's',
      decision: { verdict: 'settlement', rate },
      isCorrect,
      outcome: null,
    })
    const report = buildDayReport(
      10,
      [settlement(true, 30), settlement(true, 50), settlement(false, 30)],
      100,
    )
    expect(report.settlementBonus).toBe(5)
  })

  it('lets the player skip insurance but not rent', () => {
    const report = buildDayReport(3, [], 100, ['home-insurance', 'rent', 'blood-pressure'])
    expect(report.paidExpenses.map(({ id }) => id)).toEqual(['rent', 'food'])
    expect(report.balanceAfter).toBe(40)
  })

  it('says every line once before repeating any, across the days of the run', () => {
    const { greetings, statements } = caseTemplates.dialogue
    const run = [
      ...Array.from({ length: 10 }, (_, turn) => drawClient(1, 77, turn)),
      ...Array.from({ length: 15 }, (_, turn) => drawClient(2, 77, turn, { served: 10 })),
    ]
    expect(new Set(run.map(({ dialogue }) => dialogue.greeting)).size).toBe(greetings.length)
    expect(new Set(run.flatMap(({ dialogue }) => dialogue.statements)).size).toBe(run.length)
    expect(statements.length).toBeGreaterThanOrEqual(run.length)
  })
})
