import { beforeEach, describe, expect, it } from 'vitest'
import { days } from '../data'
import type { ClaimCase, Decision } from '../types/game'
import {
  selectAiredBulletin,
  selectCaseBulletin,
  selectCurrentCase,
  useGameStore,
} from './gameStore'

const game = () => useGameStore.getState()

const byTheManual = ({ expectedVerdict, violatedRuleIds }: ClaimCase): Decision =>
  expectedVerdict === 'denied'
    ? { verdict: 'denied', citedRuleId: violatedRuleIds[0] }
    : { verdict: expectedVerdict }

function wait(seconds: number) {
  for (let i = 0; i < seconds; i++) game().tick()
}

/** One client per real minute, until the booth closes. */
function playDay(choose: (claim: ClaimCase) => Decision) {
  game().startShift()
  game().callNextClient()
  for (let claim = selectCurrentCase(game()); claim; claim = selectCurrentCase(game())) {
    wait(60)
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

  it('finishes every day when playing by the manual, creating a villain', () => {
    for (let day = 1; day <= days.length; day++) {
      expect(game()).toMatchObject({ phase: 'briefing', day })
      playDayAndSkipShop(byTheManual)
    }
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

    playDay(byTheManual)
    expect(game()).toMatchObject({ phase: 'shop', day: 1 })
    useGameStore.setState({ balance: 130 })
    game().buyItem('search-terminal')
    game().buyItem('cork-notes')
    game().buyItem('cork-notes')
    expect(game()).toMatchObject({ balance: 70, ownedItems: ['cork-notes'] })

    game().leaveShop()
    expect(game()).toMatchObject({ phase: 'briefing', day: 2, balance: 70 })
    playDay(byTheManual)
    expect(game().reports[1].balanceBefore).toBe(70)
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
        'day5-valter-trambique',
        'day5-vance-collector',
        'day6-mecha-doom',
        'day7-ze-robot',
      ])
    }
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
    expect(affected.form.claimedSuperId).toBe(selectAiredBulletin(game())!.affected.superId)
  })
})
