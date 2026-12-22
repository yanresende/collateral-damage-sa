import { beforeEach, describe, expect, it } from 'vitest'
import { bribe, days, economy, shopItems, stress } from '../data'
import { getVisits } from '../engine/caseGenerator'
import { FACT_FIELDS } from '../engine/inspection'
import { getMemo } from '../engine/newspaper'
import { evaluateDecision } from '../engine/rules'
import type { ClaimCase, Decision, GameDay, StoryVerdicts } from '../types/game'
import {
  selectAbsence,
  selectAiredBulletin,
  selectCaseBulletin,
  selectCurrentCase,
  selectIsHeadlightOn,
  selectShutOut,
  selectShutter,
  useGameStore,
  type GameState,
} from './gameStore'
import { getEarlyEnding } from './calendar'

const game = () => useGameStore.getState()

const byTheManual = ({ expectedVerdict, violatedRuleIds }: ClaimCase): Decision =>
  expectedVerdict === 'denied'
    ? { verdict: 'denied', citedRuleId: violatedRuleIds[0] }
    : expectedVerdict === 'settlement'
      ? { verdict: 'settlement', rate: 40 }
      : { verdict: expectedVerdict }

function wait(seconds: number) {
  for (let i = 0; i < seconds; i++) game().tick()
}

/** Contests only what does not match the form. */
function contestSlips(claim: ClaimCase) {
  claim.dialogue.testimony?.forEach(
    ({ isWrong, fact }, index) => isWrong && game().inspect(`line:${index}`, FACT_FIELDS[fact]),
  )
}

/** One client per real minute, until the booth closes. */
function playDay(choose: (claim: ClaimCase) => Decision) {
  game().startShift()
  game().callNextClient()
  for (let claim = selectCurrentCase(game()); claim; claim = selectCurrentCase(game())) {
    wait(60)
    contestSlips(claim)
    game().decide(choose(claim))
    game().callNextClient()
  }
  expect(game().phase).toBe('closing')
  game().closeDay()
}

function playDayAndSkipShop(choose: (claim: ClaimCase) => Decision) {
  playDay(choose)
  game().leaveShop()
}

describe('game store', () => {
  beforeEach(() => game().startGame(42))

  it('starts the shift late after a day without food, and bills the doctor after two in a row', () => {
    const playAndSkip = (skipped: string[]) => {
      game().startShift()
      game().callNextClient()
      for (let claim = selectCurrentCase(game()); claim; claim = selectCurrentCase(game())) {
        wait(60)
        contestSlips(claim)
        game().decide(byTheManual(claim))
        game().callNextClient()
      }
      game().closeDay(skipped)
      if (game().phase === 'shop') game().leaveShop()
    }
    const billed = (id: string) => game().reports.at(-1)?.paidExpenses.some((expense) => expense.id === id)
    playAndSkip([stress.foodId])
    expect(game()).toMatchObject({ hunger: 1, clock: stress.hungryMinutes })
    expect(billed(stress.foodId)).toBe(false)
    playAndSkip([stress.foodId])
    expect(game().hunger).toBe(2)
    playAndSkip([])
    expect(billed(stress.doctor.id)).toBe(true)
    expect(game()).toMatchObject({ hunger: 0, clock: 0 })
  })

  it('bills therapy past the guilt limit, and a night without it starts the next shift late', () => {
    useGameStore.setState({ guilt: stress.limit })
    playDay(byTheManual)
    expect(game().guilt).toBe(0)
    expect(game().reports.at(-1)?.paidExpenses.some(({ id }) => id === stress.therapy.id)).toBe(true)

    useGameStore.setState({ guilt: stress.limit })
    game().startShift()
    game().callNextClient()
    for (let claim = selectCurrentCase(game()); claim; claim = selectCurrentCase(game())) {
      wait(60)
      contestSlips(claim)
      game().decide(byTheManual(claim))
      game().callNextClient()
    }
    game().closeDay([stress.therapy.id])
    expect(game()).toMatchObject({ phase: 'briefing', isSleepless: true, clock: stress.sleeplessMinutes })
    expect(game().guilt).toBeGreaterThanOrEqual(stress.limit)
  })

  it('finishes every day when playing by the manual, creating a villain', () => {
    for (let day = 1; day <= days.length; day++) {
      expect(game()).toMatchObject({ phase: 'briefing', day })
      playDayAndSkipShop(byTheManual)
    }
    expect(game().phase).toBe('last_night')
    game().leaveOffice()
    expect(game().phase).toBe('finished')
    expect(game().reports.every(({ errorCount }) => errorCount === 0)).toBe(true)
    expect(game().balance).toBeGreaterThan(0)
    expect(game().villainOriginIds).toEqual(['frankie-reyes'])
  })

  it('lets the player spare Frankie at the cost of one error', () => {
    playDayAndSkipShop(byTheManual)
    playDayAndSkipShop(byTheManual)
    playDayAndSkipShop((claim) => (claim.isMoralDilemma ? { verdict: 'approved' } : byTheManual(claim)))
    expect(game().storyVerdicts['day3-frankie-reyes']).toBe('approved')
    expect(game().visits[0].claimCase.id).toBe('day4-frankie-returns')
    expect(game().reports[2]).toMatchObject({ errorCount: 1, fines: 0, isQuotaMet: true })
    expect(game().villainOriginIds).toEqual([])
  })

  it('ends the game when the balance goes negative', () => {
    playDay(() => ({ verdict: 'denied', citedRuleId: 'nope' }))
    expect(game().phase).toBe('game_over')
    expect(game().balance).toBeLessThan(0)
  })

  it('fires on the third warning, but never after the last day, and eviction comes first', () => {
    const bad = { correctCount: 3, errorCount: 3, isQuotaMet: false } as GameState['reports'][number]
    const close = (day: GameDay, balance: number) => {
      game().startGame(1)
      const [client] = game().line
      const results = Array.from({ length: 3 }, () =>
        evaluateDecision(client, { verdict: 'denied', citedRuleId: 'nope' }),
      )
      useGameStore.setState({ phase: 'closing', day, balance, reports: [bad, bad], results })
      game().closeDay()
      return [game().phase, getEarlyEnding(game())]
    }
    expect(close(12, 500)).toEqual(['game_over', 'fired'])
    expect(close(12, 0)).toEqual(['game_over', 'evicted'])
    expect(close(30, 500)[0]).toBe('last_night')
  })

  it('ends the game the night O Cobrador comes for the office, on the cruelest way only', () => {
    const close = (verdicts: Record<string, 'approved' | 'denied' | 'fraud'>, balance = 500) => {
      game().startGame(1)
      useGameStore.setState({ phase: 'closing', day: 29, balance, storyVerdicts: verdicts, results: [] })
      game().closeDay()
      return [game().phase, getEarlyEnding(game())]
    }
    const turnedIn = { 'day13-norma-note': 'denied' } as const
    expect(close({ ...turnedIn, 'day29-collector': 'fraud' })).toEqual(['game_over', 'attacked'])
    expect(close({ ...turnedIn, 'day29-collector': 'denied' }, -500)).toEqual(['game_over', 'attacked'])
    expect(close({ ...turnedIn, 'day29-collector': 'approved' })[0]).not.toBe('game_over')
    expect(close({ 'day13-norma-note': 'approved', 'day29-collector': 'denied' })[0]).not.toBe('game_over')
    // The shutter sends him away unstamped.
    expect(close({ ...turnedIn, 'day29-shutter': 'approved' })[0]).not.toBe('game_over')
  })

  it('ignores locked stamps, double stamps and early dismissal', () => {
    game().decide({ verdict: 'approved' })
    expect(game().results).toHaveLength(0)

    game().startShift()
    game().decide({ verdict: 'approved' })
    expect(game().results).toHaveLength(0)
    game().callNextClient()
    game().decide({ verdict: 'fraud' })
    game().callNextClient()
    expect(game()).toMatchObject({ results: [], caseIndex: 0 })

    game().decide({ verdict: 'approved' })
    game().decide({ verdict: 'approved' })
    expect(game().results).toHaveLength(1)
  })

  it('sells each item once, and only for money the player has', () => {
    game().buyItem('cork-notes')
    expect(game().ownedItems).toEqual([])

    // No shop until the evening of day 4.
    for (let day = 1; day <= 3; day++) {
      playDay(byTheManual)
      expect(game()).toMatchObject({ phase: 'briefing', day: day + 1 })
    }
    playDay(byTheManual)
    expect(game()).toMatchObject({ phase: 'shop', day: 4 })
    useGameStore.setState({ balance: 130 })
    game().buyItem('search-terminal')
    game().buyItem('cork-notes')
    game().buyItem('cork-notes')
    expect(game()).toMatchObject({ balance: 40, ownedItems: ['cork-notes'] })

    game().leaveShop()
    expect(game()).toMatchObject({ phase: 'briefing', day: 5, balance: 40 })
    playDay(byTheManual)
    expect(game().reports[4].balanceBefore).toBe(40)
    expect(game().ownedItems).toEqual(['cork-notes'])
  })

  it('starts the clock with the first client, and stops it at closing time', () => {
    wait(5)
    game().startShift()
    wait(5)
    expect(game()).toMatchObject({ clock: 0, caseIndex: -1 })
    game().callNextClient()
    wait(5)
    expect(game().clock).toBe(5)
    wait(1000)
    expect(game()).toMatchObject({ clock: 480, phase: 'shift' })

    // Whoever is at the booth is served to the end; then nobody else comes in.
    game().decide({ verdict: 'approved' })
    expect(game().results).toHaveLength(1)
    game().callNextClient()
    expect(game()).toMatchObject({ phase: 'closing', caseIndex: 0 })
  })

  it('never loses a character of the story, however slow the player is', () => {
    for (const pace of [10, 60, 200, 2000]) {
      game().startGame(pace)
      const met: string[] = []
      while (game().phase === 'briefing') {
        // Out of money, the slow ones would stop at the first bills.
        useGameStore.setState({ balance: 1000 })
        game().startShift()
        game().callNextClient()
        for (let claim = selectCurrentCase(game()); claim; claim = selectCurrentCase(game())) {
          met.push(claim.id)
          wait(pace)
          game().decide(byTheManual(claim))
          game().callNextClient()
        }
        game().closeDay()
        game().leaveShop()
      }
      const fixed = met.filter((id) => !id.includes('drawn'))
      expect(fixed).toEqual([
        'day1-ze-da-banca',
        'day2-fake-web',
        'day3-frankie-reyes',
        'day4-norma-reyes',
        'day4-ze-newsstand',
        'day5-valdir-fire',
        'day5-vance-collector',
        'day6-mecha-doom',
        'day7-ze-robot',
        'day8-celeste-amaral',
        'day9-captain-comet',
        'day9-osvaldo-brito',
        'day10-dona-lurdes',
        'day10-ze-da-banca',
        'day11-celso-bastos',
        'day11-valdir-ice',
        'day12-helena-vasconcelos',
        'day13-ademir-furtado',
        'day14-vera-lins',
        'day15-mimic-impostor',
        'day16-marquinhos',
        'day16-celeste-paid',
        'day17-gilson-inflated',
        'day18-pedro-soares',
        'day18-valdir-ghost',
        'day19-waldemar-paiva',
        'day20-mecha-attack',
        'day21-dona-marlene-warzone',
        'day22-otavio-chronos',
        'day22-valdir-rust',
        'day23-claudio-rival',
        'day24-isotope-contaminated',
        'day25-terremoto-mass',
        'day25-valdir-quake',
        'day26-absurd-sigh',
        'day27-vera-dossier',
        'day28-metro-collateral-claim',
        'day28-valdir-truth',
        'day29-blackout-attack',
        'day29-collector',
        'day30-ze-final',
      ])
    }
  })

  /** The afternoon of day 29, with Frankie at the booth. */
  function meetFrankieInTheDark(verdict: 'approved' | 'denied') {
    const storyVerdicts = { 'day3-frankie-reyes': verdict }
    useGameStore.setState({ day: 29, storyVerdicts, visits: getVisits(29, storyVerdicts) })
    game().startShift()
    game().callNextClient()
    while (selectCurrentCase(game())!.claimant.name !== 'Frankie Reyes') {
      expect(selectIsHeadlightOn(game())).toBe(false)
      wait(60)
      game().decide(byTheManual(selectCurrentCase(game())!))
      game().callNextClient()
    }
    expect(selectIsHeadlightOn(game())).toBe(true)
  }

  it('lets the panic button send O Cobrador away unstamped, and goes on', () => {
    meetFrankieInTheDark('denied')
    const served = game().results.length
    game().triggerPanicShutter()
    expect(selectCurrentCase(game())).toBeNull()
    expect(selectShutOut(game())?.id).toBe('day29-collector')
    expect(selectIsHeadlightOn(game())).toBe(false)
    game().decide({ verdict: 'approved' })
    expect(game().results).toHaveLength(served)
    wait(600)
    game().callNextClient()
    expect(game().phase).toBe('closing')
    expect(game().cases).toHaveLength(served)
    expect(game().storyVerdicts).toMatchObject({ 'day29-shutter': 'approved' })
    expect(game().storyVerdicts).not.toHaveProperty('day29-collector')
  })

  it('lowers the shutter before the Mecha-Doom is stamped, at the cost of an hour', () => {
    const meetMecha = (press: 'before' | 'after' | 'never') => {
      game().startGame(42)
      useGameStore.setState({ day: 20, visits: getVisits(20, {}) })
      game().startShift()
      game().callNextClient()
      while (selectCurrentCase(game())!.claimant.name !== 'Mecha-Doom') {
        wait(60)
        game().decide(byTheManual(selectCurrentCase(game())!))
        game().callNextClient()
      }
      const clock = game().clock
      if (press === 'before') game().triggerPanicShutter()
      game().decide({ verdict: 'denied', citedRuleId: 'villain-policy' })
      if (press === 'after') game().triggerPanicShutter()
      return [game().clock - clock, selectShutter(game())?.caseId ?? null, game().storyVerdicts['day20-shutter']]
    }
    expect(meetMecha('before')).toEqual([60, 'day20-shutter', 'approved'])
    // The visit goes on: the stamp still counts.
    expect(game().results.at(-1)?.isCorrect).toBe(true)
    expect(meetMecha('after')).toEqual([0, null, 'denied'])
    expect(meetMecha('never')).toEqual([0, null, 'denied'])
  })

  it('keeps or loses the headlight with the stamp', () => {
    const lights = (path: 'approved' | 'denied', decision: Decision) => {
      game().startGame(42)
      meetFrankieInTheDark(path)
      game().decide(decision)
      // Before closing time, so that someone else comes in.
      useGameStore.setState({ clock: 450 })
      const before = selectIsHeadlightOn(game())
      game().callNextClient()
      return [before, selectIsHeadlightOn(game())]
    }
    const deny: Decision = { verdict: 'denied', citedRuleId: 'laser-exclusion' }
    expect(lights('denied', deny)).toEqual([false, false])
    expect(lights('denied', { verdict: 'approved' })).toEqual([true, true])
    expect(lights('denied', { verdict: 'settlement', rate: 40 })).toEqual([true, false])
    expect(lights('approved', deny)).toEqual([true, true])
    expect(lights('approved', { verdict: 'fraud' })).toEqual([false, false])
  })

  it('serves one coffee a day, if bought, while the clock runs', () => {
    game().startShift()
    game().callNextClient()
    game().drinkCoffee()
    expect(game().coffeeSeconds).toBeNull()

    game().startGame(42)
    useGameStore.setState({ ownedItems: ['coffee'] })
    game().startShift()
    game().drinkCoffee()
    expect(game().coffeeSeconds).toBeNull()

    game().callNextClient()
    game().drinkCoffee()
    wait(120)
    expect(game()).toMatchObject({ coffeeSeconds: 0, clock: 60 })
    game().drinkCoffee()
    wait(10)
    expect(game()).toMatchObject({ coffeeSeconds: 0, clock: 70 })

    game().decide(byTheManual(game().cases[0]))
    game().callNextClient()
    wait(1000)
    game().decide(byTheManual(game().cases[1]))
    game().callNextClient()
    useGameStore.setState({ balance: 500 })
    game().closeDay()
    game().leaveShop()
    expect(game()).toMatchObject({ day: 2, coffeeSeconds: null, clock: 0 })
  })

  it('asks about each discrepancy once, which clears the slip', () => {
    game().startShift()
    game().callNextClient()
    expect(game().inspect('line:0', 'form:when')).toBe('none')
    let claim = selectCurrentCase(game())!
    while (!claim.dialogue.testimony?.some(({ isWrong }) => isWrong)) {
      game().decide(byTheManual(claim))
      game().callNextClient()
      claim = selectCurrentCase(game())!
    }
    const slip = claim.dialogue.testimony.findIndex(({ isWrong }) => isWrong)
    const { testimony } = claim.dialogue
    const field = FACT_FIELDS[testimony[slip].fact]
    const right = (slip + 1) % 3
    expect(game().inspect(`line:${right}`, FACT_FIELDS[testimony[right].fact])).toBe('none')
    expect(game().inspect(field, `line:${slip}`)).toBe('found')
    expect(game().inspect(`line:${slip}`, field)).toBe('known')
    expect(game().challenges).toHaveLength(1)
    game().decide(byTheManual(claim))
    expect(game().results.at(-1)?.isCorrect).toBe(true)
    game().callNextClient()
    expect(game().challenges).toEqual([])
  })

  it('changes the rules with the TV bulletin, from the next client on', () => {
    playDayAndSkipShop(byTheManual)
    playDayAndSkipShop(byTheManual)
    game().startShift()
    const { bulletin } = game()
    expect(bulletin).not.toBeNull()
    game().callNextClient()
    // Serves clients until the one at the booth came in just before the bulletin.
    while (game().clock < bulletin!.at - 10) {
      wait(10)
      game().decide(byTheManual(selectCurrentCase(game())!))
      game().callNextClient()
    }
    const before = selectCurrentCase(game())!
    expect(selectCaseBulletin(game())).toBeNull()
    wait(60)
    expect(game().clock).toBeGreaterThanOrEqual(bulletin!.at)
    expect(selectAiredBulletin(game())?.id).toBe(bulletin!.id)
    // The client at the booth keeps the manual of the morning.
    expect(selectCurrentCase(game())).toBe(before)
    expect(selectCaseBulletin(game())).toBeNull()

    game().decide(byTheManual(before))
    game().callNextClient()
    const affected = selectCurrentCase(game())!
    expect(selectCaseBulletin(game())?.id).toBe(bulletin!.id)
    expect(affected.form.claimedSuperId).toBe(selectAiredBulletin(game())!.affected!.superId)
  })
})

describe('an empty booth', () => {
  it('shows that Seu Zé did not come, and the next client is called without a ruling', () => {
    const storyVerdicts: StoryVerdicts = { 'day1-ze-da-banca': 'denied', 'day4-ze-cart': 'denied' }
    useGameStore.getState().startGame(42)
    useGameStore.setState({ day: 30, storyVerdicts, visits: getVisits(30, storyVerdicts), clock: 300 })
    game().startShift()
    game().callNextClient()
    expect(selectCurrentCase(game())).toBeNull()
    expect(selectAbsence(game())).toContain('Seu Zé')
    game().decide({ verdict: 'approved' })
    expect(game().results).toEqual([])
    game().callNextClient()
    expect(selectAbsence(game())).toBeNull()
    expect(game().cases).toHaveLength(1)
    expect(selectCurrentCase(game())?.claimant.name).not.toBe('Seu Zé da Banca')
    expect(game().storyVerdicts).toEqual(storyVerdicts)
  })
})

describe('the apology of day 6', () => {
  it('disappoints the city when signed, and only then', () => {
    for (const [answer, morale] of [['approved', 44], ['denied', 50]] as const) {
      game().startGame(42)
      useGameStore.setState({ phase: 'shift', day: 6, publicMorale: 50, storyVerdicts: { 'day5-vance-pyro': 'denied' } })
      game().answerNote('day6-vance-apology', answer)
      game().answerNote('day6-vance-apology', 'approved')
      expect(game().publicMorale).toBe(morale)
      expect(game().storyVerdicts['day6-vance-apology']).toBe(answer)
    }
  })
})

describe('the envelope of day 8', () => {
  /** Plays by the manual up to the shift of day 8, with money to spare. */
  function reachDay8() {
    game().startGame(42)
    for (let day = 1; day < 8; day++) {
      useGameStore.setState({ balance: 1000 })
      playDayAndSkipShop(byTheManual)
    }
    game().startShift()
    expect(game().day).toBe(8)
  }
  const bribeVerdict = () => game().storyVerdicts[bribe.caseId]
  /** Denies the florist, as the envelope asks: by a clause she does not break. */
  const denyingTheFlorist = (claim: ClaimCase): Decision =>
    claim.id === bribe.targetCaseId
      ? { verdict: 'denied', citedRuleId: 'signature-required' }
      : byTheManual(claim)

  it('goes back if the player does not answer it, and pays nothing', () => {
    reachDay8()
    playDay(byTheManual)
    expect(bribeVerdict()).toBe('denied')
    expect(game().reports.at(-1)?.bribe).toBe(0)
  })

  it('pays when kept, and nobody knows if the florist is denied and nothing is bought', () => {
    reachDay8()
    game().answerBribe(true)
    playDay(denyingTheFlorist)
    expect(game().reports.at(-1)?.bribe).toBe(bribe.amount)
    game().leaveShop()
    expect(bribeVerdict()).toBe('approved')
    expect(getMemo(9, game().storyVerdicts).join()).not.toContain('auditoria')
  })

  it('is found out when the florist is paid anyway, with an audit and the money back twice', () => {
    reachDay8()
    game().answerBribe(true)
    playDay(byTheManual)
    expect(bribeVerdict()).toBe('fraud')
    game().leaveShop()
    expect(getMemo(9, game().storyVerdicts).join()).toContain('auditoria')
    playDay((claim) => ({ verdict: claim.expectedVerdict === 'approved' ? 'fraud' : 'approved' }))
    const report = game().reports.at(-1)!
    expect(report.fines).toBe(report.errorCount * economy.errorFine)
    expect(report.paidExpenses.map(({ id }) => id)).toContain('bribe-repayment')
  })

  it('is found out when the money pays for something at the shop that night', () => {
    reachDay8()
    game().answerBribe(true)
    playDay(denyingTheFlorist)
    const item = shopItems.find(({ id }) => id === 'cork-notes')!
    useGameStore.setState({ balance: item.price + bribe.amount - 1 })
    game().buyItem(item.id)
    expect(bribeVerdict()).toBe('fraud')
  })

  it('is not found out at the shop by who already has a false bottom', () => {
    reachDay8()
    game().answerBribe(true)
    playDay(denyingTheFlorist)
    const item = shopItems.find(({ id }) => id === 'cork-notes')!
    useGameStore.setState({ balance: item.price + bribe.amount - 1, ownedItems: ['false-bottom'] })
    game().buyItem(item.id)
    expect(bribeVerdict()).toBe('approved')
  })
})
