import { beforeEach, describe, expect, it } from 'vitest'
import type { ClaimCase, Decision } from '../types/game'
import { selectCurrentCase, useGameStore } from './gameStore'

const game = () => useGameStore.getState()

const byTheManual = ({ expectedVerdict, violatedRuleIds }: ClaimCase): Decision =>
  expectedVerdict === 'denied'
    ? { verdict: 'denied', citedRuleId: violatedRuleIds[0] }
    : { verdict: expectedVerdict }

function playDay(choose: (claim: ClaimCase) => Decision) {
  game().startShift()
  for (let claim = selectCurrentCase(game()); claim; claim = selectCurrentCase(game())) {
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
    for (let day = 1; day <= 5; day++) {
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
    expect(game().cases[0].id).toBe('day4-frankie-returns')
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

  it('serves one coffee a day, if bought', () => {
    game().startShift()
    game().drinkCoffee()
    expect(game().coffeeCaseId).toBeNull()

    useGameStore.setState({ ownedItems: ['coffee'] })
    const [first, second] = game().cases
    game().drinkCoffee()
    expect(game().coffeeCaseId).toBe(first.id)
    game().decide(byTheManual(first))
    game().callNextClient()
    game().drinkCoffee()
    expect(game().cases[game().caseIndex].id).toBe(second.id)
    expect(game().coffeeCaseId).toBe(first.id)

    playDayAndSkipShop(byTheManual)
    expect(game().coffeeCaseId).toBeNull()
  })
})
