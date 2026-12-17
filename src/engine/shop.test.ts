import { describe, expect, it } from 'vitest'
import { economy, fixedCases, rules, shopItems } from '../data'
import type { GameDay, StoryVerdicts } from '../types/game'
import { generateDayCases } from './caseGenerator'
import { getCoffeeHint } from './coffee'
import { buildDayReport } from './economy'
import { search } from './search'
import { canBuy, getExpectedBills, getShopItem } from './shop'

const FRANKIE_DENIED: StoryVerdicts = { 'day3-frankie-reyes': 'denied' }

describe('shop', () => {
  it('has a picture for every item', () => {
    const files = Object.keys(import.meta.glob('../assets/office/loja/*.png'))
    for (const { id } of shopItems) {
      expect(files.some((path) => path.endsWith(`/${id}.png`)), id).toBe(true)
    }
  })

  it('sells for the exact balance, and not for a dollar less', () => {
    const coffee = getShopItem('coffee')
    expect(canBuy(coffee, coffee.price, [])).toBe(true)
    expect(canBuy(coffee, coffee.price - 1, [])).toBe(false)
    expect(canBuy(coffee, 999, ['coffee'])).toBe(false)
  })

  it('warns about the bills the player can expect, without spoiling the new ones', () => {
    // Rent and food; insurance on day 3; the bus only after the bridge falls on day 4.
    expect(([1, 2, 3, 4] as GameDay[]).map(getExpectedBills)).toEqual([60, 95, 60, 80])
  })

  it('spares the bill of O Cobrador to who has the armored glass', () => {
    const { amount } = economy.expenses.find(({ id }) => id === 'collector-visit')!
    const plain = buildDayReport(5, [], 200, [], FRANKIE_DENIED)
    const armored = buildDayReport(5, [], 200, [], FRANKIE_DENIED, ['armored-glass'])
    expect(armored.balanceAfter - plain.balanceAfter).toBe(amount)
    expect(armored.preventedExpenses.map(({ id }) => id)).toEqual(['collector-visit'])
    expect(plain.preventedExpenses).toEqual([])
  })
})

describe('coffee', () => {
  it('points to the paper where the problem is', () => {
    expect(getCoffeeHint({ violatedRuleIds: [] })).toBe('clear')
    expect(getCoffeeHint({ violatedRuleIds: ['evidence-match', 'incident-on-record'] })).toBe('photo')
    expect(getCoffeeHint({ violatedRuleIds: ['incident-on-record'] })).toBe('map')
    expect(getCoffeeHint({ violatedRuleIds: ['signature-required'] })).toBe('form')
    expect(getCoffeeHint({ violatedRuleIds: ['laser-exclusion'] })).toBe('form')
  })

  it('says all is clear only for clients the manual approves', () => {
    for (let seed = 0; seed < 50; seed++) {
      for (const day of [1, 2, 3, 4, 5] as GameDay[]) {
        for (const claim of generateDayCases(day, seed)) {
          expect(getCoffeeHint(claim) === 'clear').toBe(claim.expectedVerdict === 'approved')
        }
      }
    }
    expect(fixedCases.every(({ violatedRuleIds }) =>
      violatedRuleIds.every((id) => rules.some((rule) => rule.id === id)),
    )).toBe(true)
  })
})

describe('search', () => {
  const find = (query: string, day: GameDay, verdicts?: StoryVerdicts) =>
    search(query, day, verdicts).map((result) =>
      result.kind === 'super' ? result.entry.id : result.rule.code,
    )

  it('ignores case and accents, and needs every word', () => {
    expect(find('TITA', 4)).toContain('iron-titan')
    expect(find('titã de ferro', 4)).toEqual(['iron-titan'])
    expect(find('titã teia', 4)).toEqual([])
    expect(find(' a ', 4)).toEqual([])
  })

  it('brings the clause that excludes a super', () => {
    expect(find('mecha', 4)).toEqual(['mecha-doom', '5-A'])
    expect(find('laser', 3)).toEqual(['4-B', 'captain-comet'])
    expect(find('sindicato', 5)).toEqual(['5-A', 'mecha-doom'])
  })

  it('knows only what is in the manual and in the catalog today', () => {
    expect(find('mecha', 3)).toEqual(['mecha-doom'])
    expect(find('titã', 3)).toEqual([])
    expect(find('cobrador', 5)).toEqual([])
    expect(find('cobrador', 5, FRANKIE_DENIED)).toEqual(['collector'])
  })
})
