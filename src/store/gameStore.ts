import { create } from 'zustand'
import { bribe, bulletinsData, days, dossier, economy, fixedCases, moraleConfig, reporter } from '../data'
import { isFoundAtClosing, isFoundAtShop, markFound } from '../engine/bribe'
import {
  drawClient,
  getVisits,
  LINE_LENGTH,
  nameSwindler,
  rememberClients,
} from '../engine/caseGenerator'
import { buildDayReport, getDayConfig } from '../engine/economy'
import { applyMorale, forgetOvernight, getMoraleChange, getPublicMood } from '../engine/morale'
import { evaluateDecision, reviewCase } from '../engine/rules'
import { getAiredBulletin, getTickerLine, scheduleBulletin } from '../engine/bulletins'
import { advanceClock, COFFEE_SECONDS, getDueVisit, isClosingTime } from '../engine/shift'
import { canBuy, getShopItem } from '../engine/shop'
import { recordChoices, type FamilyChoices } from '../engine/family'
import type {
  Bulletin,
  CaseResult,
  ClaimCase,
  ClientHistory,
  DayReport,
  Decision,
  GameDay,
  ScheduledBulletin,
  ShopItemId,
  StoryVerdicts,
  Visit,
} from '../types/game'
import { branchFrom, getMorning, loadCalendar, startBranch, trackCalendar } from './calendar'
import { loadSavedGame, saveGame } from './savedGame'

export type GamePhase =
  | 'title'
  /** Newspaper and memo. `previousResults` feeds the headlines. */
  | 'briefing'
  | 'shift'
  /** The booth is closed; the player reviews the bills. */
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
  /** Minutes after opening. It stands still until the first client is called. */
  clock: number
  /** Clients called today, in order, judged by the rules in force when they came in. */
  cases: ClaimCase[]
  /** The clock when each of `cases` was called. */
  calledAt: number[]
  /** Today's TV bulletin, which changes the rules from its time on. */
  bulletin: ScheduledBulletin | null
  /** The client at the booth: the last one called, or -1 before the first. */
  caseIndex: number
  /** Drawn clients waiting outside. Whoever is called makes room for another. */
  line: ClaimCase[]
  /** Clients drawn today, counting the ones in line. */
  drawnCount: number
  /** Clients drawn on the days before, so that lines are not repeated across the run. */
  drawnBefore: number
  /** Fixed cases still to come today. */
  visits: Visit[]
  /** Drawn clients served on the previous days. */
  clients: ClientHistory
  /** Decisions of the current day, in the order of `cases`. */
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
  /** Real seconds left of today's coffee, or null while the mug is full. */
  coffeeSeconds: number | null
  /** What was paid or refused at home, by request. */
  familyChoices: FamilyChoices
  /** Steel shutter slammed down via the panic button during a hostile attack. */
  isShutterDown: boolean
}

export interface GameActions {
  startGame: (seed?: number) => void
  /** Resumes the game kept in the browser. */
  continueGame: () => void
  /** Starts again from a morning on the calendar, with other drawn clients. */
  replayDay: (branchId: number, day: GameDay) => void
  /** Back to the title screen; the saved game stays. */
  quitToTitle: () => void
  /** Opens the booth, still empty. */
  startShift: () => void
  /** One real second of the shift. */
  tick: () => void
  /** Stamps the current case. The client stays at the booth to react. */
  decide: (decision: Decision) => void
  /** Dismisses the decided client and calls the next; after hours, the day moves to closing. */
  callNextClient: () => void
  /** Pays the bills and opens the shop, unless the game ends here. */
  closeDay: (skippedExpenseIds?: string[]) => void
  buyItem: (id: ShopItemId) => void
  /** Starts the next day. */
  leaveShop: () => void
  /** Once a day, to slow the clock down (see shift.ts). */
  drinkCoffee: () => void
  /** Keeps or returns the envelope of the bribe, once, on its day. */
  answerBribe: (isKept: boolean) => void
  /** Keeps or shreds the investigative reporter's note on day 14. */
  answerReporter: (isKept: boolean) => void
  /** Leaks or shreds the confidential real-estate dossier on day 27. */
  answerDossier: (isKept: boolean) => void
  /** Slams down the steel shutter during a hostile booth attack (day 20). */
  triggerPanicShutter: () => void
}

function createInitialState(seed: number): GameState {
  return {
    phase: 'title',
    seed,
    day: 1,
    balance: economy.startingBalance,
    clock: 0,
    cases: [],
    calledAt: [],
    bulletin: null,
    caseIndex: -1,
    line: [],
    drawnCount: 0,
    drawnBefore: 0,
    visits: [],
    clients: {},
    results: [],
    previousResults: [],
    reports: [],
    villainOriginIds: [],
    storyVerdicts: {},
    publicMorale: moraleConfig.starting,
    ownedItems: [],
    coffeeSeconds: null,
    familyChoices: {},
    isShutterDown: false,
  }
}

/** The client who takes the last place in line. */
const drawNext = (state: GameState, turn: number, aired: Bulletin | null = null): ClaimCase =>
  drawClient(
    state.day,
    state.seed,
    turn,
    {
      served: state.drawnBefore,
      mood: getPublicMood(state.publicMorale),
      verdicts: state.storyVerdicts,
      clients: state.clients,
    },
    aired && { bulletin: aired, clock: state.clock },
  )

/** The morning of `state.day`, with nobody at the booth. */
function openDay(state: GameState): GameState {
  return {
    ...state,
    phase: 'briefing',
    clock: 0,
    cases: [],
    calledAt: [],
    bulletin: scheduleBulletin(state.day, state.seed),
    caseIndex: -1,
    line: Array.from({ length: LINE_LENGTH }, (_, turn) => drawNext(state, turn)),
    drawnCount: LINE_LENGTH,
    visits: getVisits(state.day, state.storyVerdicts),
    results: [],
    coffeeSeconds: null,
    isShutterDown: false,
  }
}

const drawSeed = () => Math.floor(Math.random() * 2 ** 32)

const getNextDay = (today: GameDay): GameDay | undefined =>
  days.find(({ day }) => day === today + 1)?.day

// Actions called in the wrong phase are ignored, so double clicks are harmless.
export const useGameStore = create<GameState & GameActions>()((set, get) => ({
  ...createInitialState(0),

  startGame: (seed = drawSeed()) => {
    startBranch()
    set(openDay(createInitialState(seed)))
  },

  replayDay: (branchId, day) => {
    const morning = getMorning(loadCalendar(), branchId, day)
    if (!morning) return
    branchFrom(branchId, day)
    set(openDay({ ...morning, seed: drawSeed() }))
  },

  continueGame: () => {
    const saved = loadSavedGame()
    if (saved) set(saved)
  },

  quitToTitle: () => set({ phase: 'title' }),

  startShift: () => {
    if (get().phase === 'briefing') set({ phase: 'shift' })
  },

  tick: () => {
    const { phase, caseIndex, clock, coffeeSeconds } = get()
    if (phase !== 'shift' || caseIndex < 0 || isClosingTime(clock)) return
    const state = get()
    const hasCoffee = Boolean(coffeeSeconds)
    const next = {
      clock: advanceClock(clock, hasCoffee),
      coffeeSeconds: hasCoffee ? Number(coffeeSeconds) - 1 : coffeeSeconds,
    }
    // The bulletin airs: someone it affects joins the head of the line.
    const aired = getAiredBulletin(state.bulletin, next.clock)
    if (aired && !getAiredBulletin(state.bulletin, clock)) {
      set({
        ...next,
        line: [drawNext({ ...state, ...next }, state.drawnCount, aired), ...state.line],
        drawnCount: state.drawnCount + 1,
      })
    } else set(next)
  },

  decide: (decision) => {
    const state = get()
    const claimCase = selectCurrentCase(state)
    if (!claimCase || selectIsCurrentCaseDecided(state)) return
    if (!getDayConfig(state.day).stamps.includes(decision.verdict)) return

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
      publicMorale: applyMorale(state.publicMorale, getMoraleChange(claimCase, decision)),
    })
  },

  callNextClient: () => {
    const state = get()
    if (state.phase !== 'shift' || (selectCurrentCase(state) && !selectIsCurrentCaseDecided(state))) return
    const call = (claimCase: ClaimCase) => ({
      cases: [...state.cases, reviewCase(claimCase, getAiredBulletin(state.bulletin, state.clock))],
      calledAt: [...state.calledAt, state.clock],
      caseIndex: state.caseIndex + 1,
    })

    const visit = getDueVisit(state.visits, state.clock)
    if (visit) {
      set({ ...call(nameSwindler(visit.claimCase, state.line)), visits: state.visits.slice(1) })
    } else if (isClosingTime(state.clock)) {
      set({ phase: 'closing' })
    } else {
      const [first, ...others] = state.line
      set({
        ...call(first),
        line: [...others, drawNext(state, state.drawnCount)],
        drawnCount: state.drawnCount + 1,
      })
    }
  },

  closeDay: (skippedExpenseIds = []) => {
    const state = get()
    if (state.phase !== 'closing') return

    const storyVerdicts = settleDossier(
      state.day,
      settleReporter(state.day, settleBribe(state.day, state.storyVerdicts)),
    )
    const report = buildDayReport(
      state.day,
      state.results,
      state.balance,
      skippedExpenseIds,
      storyVerdicts,
      state.ownedItems,
    )
    const closed = {
      storyVerdicts,
      familyChoices: recordChoices(state.familyChoices, state.day, skippedExpenseIds),
      publicMorale: forgetOvernight(state.publicMorale),
      balance: report.balanceAfter,
      reports: [...state.reports, report],
      previousResults: state.results,
    }

    if (report.balanceAfter < 0) set({ ...closed, phase: 'game_over' })
    else set({ ...closed, phase: getNextDay(state.day) ? 'shop' : 'finished' })
  },

  buyItem: (id) => {
    const { phase, balance, ownedItems, day, storyVerdicts } = get()
    const item = getShopItem(id)
    if (phase !== 'shop' || !canBuy(item, balance, ownedItems)) return
    set({
      balance: balance - item.price,
      ownedItems: [...ownedItems, id],
      ...(isFoundAtShop(day, storyVerdicts, balance, item.price) && { storyVerdicts: markFound(storyVerdicts) }),
    })
  },

  leaveShop: () => {
    const state = get()
    const nextDay = getNextDay(state.day)
    if (state.phase !== 'shop' || !nextDay) return
    const clients = rememberClients(state.clients, state.cases, state.results)
    const drawnBefore = state.drawnBefore + state.drawnCount
    set(openDay({ ...state, day: nextDay, clients, drawnBefore }))
  },

  drinkCoffee: () => {
    if (selectCanDrinkCoffee(get())) set({ coffeeSeconds: COFFEE_SECONDS })
  },

  answerBribe: (isKept) => {
    const state = get()
    if (!selectIsBribePending(state)) return
    set({ storyVerdicts: { ...state.storyVerdicts, [bribe.caseId]: isKept ? 'approved' : 'denied' } })
  },

  answerReporter: (isKept) => {
    const state = get()
    if (!selectIsReporterPending(state)) return
    set({
      storyVerdicts: { ...state.storyVerdicts, [reporter.caseId]: isKept ? 'approved' : 'denied' },
    })
  },

  answerDossier: (isKept) => {
    const state = get()
    if (!selectIsDossierPending(state)) return
    set({
      storyVerdicts: { ...state.storyVerdicts, [dossier.caseId]: isKept ? 'approved' : 'denied' },
    })
  },

  triggerPanicShutter: () => {
    const state = get()
    const current = selectCurrentCase(state)
    if (!current?.isHostileAttack || state.isShutterDown) return
    set({ isShutterDown: true })
  },
}))

/** An envelope left unanswered goes back at the end of the day; then the agent may complain. */
function settleBribe(day: GameDay, verdicts: StoryVerdicts): StoryVerdicts {
  if (day !== bribe.day) return verdicts
  const answered = verdicts[bribe.caseId] ? verdicts : { ...verdicts, [bribe.caseId]: 'denied' as const }
  return isFoundAtClosing(answered) ? markFound(answered) : answered
}

/** A reporter note left unanswered is shredded at closing. */
function settleReporter(day: GameDay, verdicts: StoryVerdicts): StoryVerdicts {
  if (day !== reporter.day || verdicts[reporter.caseId]) return verdicts
  return { ...verdicts, [reporter.caseId]: 'denied' as const }
}

/** A confidential dossier left unanswered is shredded at closing. */
function settleDossier(day: GameDay, verdicts: StoryVerdicts): StoryVerdicts {
  if (day !== dossier.day || verdicts[dossier.caseId]) return verdicts
  return { ...verdicts, [dossier.caseId]: 'denied' as const }
}

/** The envelope waits on the desk, during its day, until the player answers it. */
export const selectIsBribePending = (state: GameState): boolean =>
  state.phase === 'shift' && state.day === bribe.day && !state.storyVerdicts[bribe.caseId]

/** The reporter's note waits on the desk on day 14 until kept or shredded. */
export const selectIsReporterPending = (state: GameState): boolean =>
  state.phase === 'shift' && state.day === reporter.day && !state.storyVerdicts[reporter.caseId]

/** The confidential dossier waits on the desk on day 27 until leaked or shredded. */
export const selectIsDossierPending = (state: GameState): boolean =>
  state.phase === 'shift' && state.day === dossier.day && !state.storyVerdicts[dossier.caseId]

useGameStore.subscribe(saveGame)
useGameStore.subscribe(trackCalendar)

export const selectCurrentCase = (state: GameState): ClaimCase | null =>
  state.phase === 'shift' ? (state.cases[state.caseIndex] ?? null) : null

/** The bulletin that has aired, which the manual and the TV already show. */
export const selectAiredBulletin = (state: GameState): Bulletin | null =>
  state.phase === 'shift' ? getAiredBulletin(state.bulletin, state.clock) : null

/** The crawl of the TV: a new headline for each client, until the bulletin of the day airs. */
export function selectTicker(state: GameState): string {
  const { tvIdle, tvHint } = bulletinsData
  if (state.phase !== 'shift' || state.caseIndex < 0) return tvIdle
  if (selectAiredBulletin(state)) return tvHint
  return getTickerLine(state.seed, state.drawnBefore + state.caseIndex)
}

/** The bulletin in force for the client at the booth: only if it aired before they came in. */
export const selectCaseBulletin = (state: GameState): Bulletin | null =>
  getAiredBulletin(state.bulletin, state.calledAt[state.caseIndex] ?? -1)

/** Only while the clock runs; otherwise the mug would be wasted. */
export const selectCanDrinkCoffee = (state: GameState): boolean =>
  state.ownedItems.includes('coffee') &&
  state.coffeeSeconds === null &&
  selectCurrentCase(state) !== null &&
  !isClosingTime(state.clock)

export const selectIsCurrentCaseDecided = (state: GameState): boolean =>
  state.results.length > state.caseIndex

/** Clients in line behind the one at the booth. */
export const selectWaitingClients = (state: GameState): number =>
  isClosingTime(state.clock) ? state.visits.length : state.line.length
