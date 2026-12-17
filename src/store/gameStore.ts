import { create } from 'zustand'
import { days, economy, fixedCases, moraleConfig } from '../data'
import { generateDayCases } from '../engine/caseGenerator'
import { buildDayReport, getDayConfig } from '../engine/economy'
import { applyMorale, getMoraleChange, getPublicMood } from '../engine/morale'
import { evaluateDecision } from '../engine/rules'
import { canBuy, getShopItem } from '../engine/shop'
import type {
  CaseResult,
  ClaimCase,
  DayReport,
  Decision,
  GameDay,
  ShopItemId,
  StoryVerdicts,
} from '../types/game'
import { loadSavedGame, saveGame } from './savedGame'

export type GamePhase =
  | 'title'
  /** Newspaper and memo. `previousResults` feeds the headlines. */
  | 'briefing'
  | 'shift'
  /** All clients served; the player reviews the bills. */
  | 'closing'
  /** Bills paid; the player may spend what is left. `day` is still the one that ended. */
  | 'shop'
  /** Balance fell below zero. */
  | 'game_over'
  /** Last day closed. `previousResults` feeds the final newspaper. */
  | 'finished'

export interface GameState {
  phase: GamePhase
  seed: number
  day: GameDay
  balance: number
  cases: ClaimCase[]
  caseIndex: number
  /** Decisions of the current day, in queue order. */
  results: CaseResult[]
  previousResults: CaseResult[]
  reports: DayReport[]
  villainOriginIds: string[]
  /** Rulings on the fixed cases, which shape the following days. */
  storyVerdicts: StoryVerdicts
  /** 0 to 100. Never shown as a number: the city reacts to it (see morale.ts). */
  publicMorale: number
  /** Bought at the shop, for good. */
  ownedItems: ShopItemId[]
  /** The case on which today's coffee was drunk. */
  coffeeCaseId: string | null
}

export interface GameActions {
  startGame: (seed?: number) => void
  /** Resumes the game kept in the browser. */
  continueGame: () => void
  /** Back to the title screen; the saved game stays. */
  quitToTitle: () => void
  startShift: () => void
  /** Stamps the current case. The client stays at the booth to react. */
  decide: (decision: Decision) => void
  /** Dismisses the decided client; after the last one, the day moves to closing. */
  callNextClient: () => void
  /** Pays the bills and opens the shop, unless the game ends here. */
  closeDay: (skippedExpenseIds?: string[]) => void
  buyItem: (id: ShopItemId) => void
  /** Starts the next day. */
  leaveShop: () => void
  /** Once a day, for a hint on the current case (see coffee.ts). */
  drinkCoffee: () => void
}

function createInitialState(seed: number): GameState {
  return {
    phase: 'title',
    seed,
    day: 1,
    balance: economy.startingBalance,
    cases: [],
    caseIndex: 0,
    results: [],
    previousResults: [],
    reports: [],
    villainOriginIds: [],
    storyVerdicts: {},
    publicMorale: moraleConfig.starting,
    ownedItems: [],
    coffeeCaseId: null,
  }
}

const getNextDay = (today: GameDay): GameDay | undefined =>
  days.find(({ day }) => day === today + 1)?.day

// Actions called in the wrong phase are ignored, so double clicks are harmless.
export const useGameStore = create<GameState & GameActions>()((set, get) => ({
  ...createInitialState(0),

  startGame: (seed = Math.floor(Math.random() * 2 ** 32)) =>
    set({ ...createInitialState(seed), phase: 'briefing', cases: generateDayCases(1, seed) }),

  continueGame: () => {
    const saved = loadSavedGame()
    if (saved) set(saved)
  },

  quitToTitle: () => set({ phase: 'title' }),

  startShift: () => {
    if (get().phase === 'briefing') set({ phase: 'shift' })
  },

  decide: (decision) => {
    const state = get()
    if (state.phase !== 'shift' || selectIsCurrentCaseDecided(state)) return
    if (!getDayConfig(state.day).stamps.includes(decision.verdict)) return

    const claimCase = state.cases[state.caseIndex]
    const result = evaluateDecision(claimCase, decision)
    const villainOriginId = result.outcome?.villainOriginId
    set({
      results: [...state.results, result],
      villainOriginIds: villainOriginId
        ? [...state.villainOriginIds, villainOriginId]
        : state.villainOriginIds,
      storyVerdicts: fixedCases.some(({ id }) => id === claimCase.id)
        ? { ...state.storyVerdicts, [claimCase.id]: decision.verdict }
        : state.storyVerdicts,
      publicMorale: applyMorale(state.publicMorale, getMoraleChange(claimCase, decision.verdict)),
    })
  },

  callNextClient: () => {
    const state = get()
    if (state.phase !== 'shift' || !selectIsCurrentCaseDecided(state)) return
    if (state.caseIndex + 1 < state.cases.length) set({ caseIndex: state.caseIndex + 1 })
    else set({ phase: 'closing' })
  },

  closeDay: (skippedExpenseIds = []) => {
    const state = get()
    if (state.phase !== 'closing') return

    const report = buildDayReport(
      state.day,
      state.results,
      state.balance,
      skippedExpenseIds,
      state.storyVerdicts,
      state.ownedItems,
    )
    const closed = {
      balance: report.balanceAfter,
      reports: [...state.reports, report],
      previousResults: state.results,
    }

    if (report.balanceAfter < 0) set({ ...closed, phase: 'game_over' })
    else set({ ...closed, phase: getNextDay(state.day) ? 'shop' : 'finished' })
  },

  buyItem: (id) => {
    const { phase, balance, ownedItems } = get()
    const item = getShopItem(id)
    if (phase !== 'shop' || !canBuy(item, balance, ownedItems)) return
    set({ balance: balance - item.price, ownedItems: [...ownedItems, id] })
  },

  leaveShop: () => {
    const state = get()
    const nextDay = getNextDay(state.day)
    if (state.phase !== 'shop' || !nextDay) return
    set({
      phase: 'briefing',
      day: nextDay,
      cases: generateDayCases(nextDay, state.seed, {
        mood: getPublicMood(state.publicMorale),
        verdicts: state.storyVerdicts,
      }),
      caseIndex: 0,
      results: [],
      coffeeCaseId: null,
    })
  },

  drinkCoffee: () => {
    const state = get()
    if (state.phase !== 'shift' || selectIsCurrentCaseDecided(state)) return
    if (!state.ownedItems.includes('coffee') || state.coffeeCaseId) return
    set({ coffeeCaseId: state.cases[state.caseIndex].id })
  },
}))

useGameStore.subscribe(saveGame)

export const selectCurrentCase = (state: GameState): ClaimCase | null =>
  state.phase === 'shift' ? state.cases[state.caseIndex] : null

export const selectIsCurrentCaseDecided = (state: GameState): boolean =>
  state.results.length > state.caseIndex

/** Clients in line behind the one at the booth. */
export const selectWaitingClients = (state: GameState): number =>
  Math.max(0, state.cases.length - state.caseIndex - 1)
