import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useGameStore } from './gameStore'
import { loadSavedGame } from './savedGame'

const game = () => useGameStore.getState()
const KEY = 'collateral-damage-save'

describe('saved game', () => {
  let storage: Map<string, string>

  beforeEach(() => {
    storage = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('resumes at the same client, with the decisions already made', () => {
    game().startGame(42)
    game().startShift()
    game().decide({ verdict: 'approved' })
    game().callNextClient()
    game().decide({ verdict: 'approved' })
    const { phase, cases, caseIndex, results, balance } = game()

    game().quitToTitle()
    expect(game().phase).toBe('title')
    useGameStore.setState({ cases: [], caseIndex: 0, results: [], balance: 0 })

    game().continueGame()
    expect(game()).toMatchObject({ phase, cases, caseIndex, results, balance })
    expect(game().caseIndex).toBe(1)
  })

  it('forgets a game that ended', () => {
    game().startGame(42)
    expect(loadSavedGame()).not.toBeNull()
    useGameStore.setState({ phase: 'closing', balance: -999 })
    game().closeDay()
    expect(game().phase).toBe('game_over')
    expect(loadSavedGame()).toBeNull()
  })

  it('resumes a game saved before the shop existed', () => {
    game().startGame(42)
    const saved = JSON.parse(storage.get(KEY) ?? '')
    delete saved.game.ownedItems
    delete saved.game.coffeeCaseId
    storage.set(KEY, JSON.stringify(saved))
    expect(loadSavedGame()).toMatchObject({ day: 1, ownedItems: [], coffeeCaseId: null })
  })

  it('ignores damaged saves and saves of another version', () => {
    for (const content of ['{oops', '"text"', '{"version":0,"game":{"day":1}}', '{"version":1}']) {
      storage.set(KEY, content)
      expect(loadSavedGame(), content).toBeNull()
    }
  })

  it('still plays when the browser blocks storage', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked })
    game().startGame(42)
    expect(game().phase).toBe('briefing')
    expect(loadSavedGame()).toBeNull()
  })
})
