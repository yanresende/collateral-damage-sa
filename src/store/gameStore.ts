import { create } from 'zustand'
import { bribe, bulletinsData, days, economy, fixedCases, moraleConfig } from '../data'
import { isFoundAtClosing, isFoundAtShop, markFound } from '../engine/bribe'
import {
  drawClient,
  getVisits,
  LINE_LENGTH,
  nameSwindler,
  rememberClients,
} from '../engine/caseGenerator'
import { getHomeAnswers, getLandedNotes, settleNotes } from '../engine/deskNotes'
import { isFired } from '../engine/discipline'
import { isAttacked } from '../engine/officeAttack'
import { buildDayReport, getDayConfig, getDueExpenses } from '../engine/economy'
import { applyMorale, forgetOvernight, getMoraleChange, getPublicMood } from '../engine/morale'
import { getGuilt, getHunger, getLateStart, sleepOn } from '../engine/stress'
import { findDiscrepancy, getContested } from '../engine/inspection'
import { evaluateDecision, getActiveRules, reviewCase } from '../engine/rules'
import { getAiredBulletin, getTickerLine, scheduleBulletin } from '../engine/bulletins'
import { advanceClock, COFFEE_SECONDS, getDueVisit, isClosingTime, SHIFT_MINUTES } from '../engine/shift'
import { canBuy, getShopItem, isShopOpen } from '../engine/shop'
import { recordChoices, type FamilyChoices } from '../engine/family'
import type {
  Bulletin,
  CaseResult,
  Challenge,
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
  /** Balance fell below zero, or the third warning came (see discipline.ts). */
  | 'game_over'
  /** Last bills paid: the window shows who was helped (see lastDay.ts). */
  | 'last_night'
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
  /** What the inspector asked the client at the booth about, in order. */
  challenges: Challenge[]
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
  /** Guilt for hurting honest people. Never shown as a number (see stress.ts). Missing in old saves. */
  guilt?: number
  /** Whether the inspector skipped therapy last night, and so starts this shift late. */
  isSleepless?: boolean
  /** Days in a row the inspector skipped food. Missing in old saves. */
  hunger?: number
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
  /** Compares two things (see inspection.ts) and, if they do not match, asks the client about it. */
  inspect: (first: string, second: string) => 'found' | 'known' | 'none'
  /** Stamps the current case. The client stays at the booth to react. */
  decide: (decision: Decision) => void
  /** Dismisses the decided client and calls the next; after hours, the day moves to closing. */
  callNextClient: () => void
  /** Pays the bills and opens the shop, or the next day while there is no shop, unless the game ends here. */
  closeDay: (skippedExpenseIds?: string[]) => void
  buyItem: (id: ShopItemId) => void
  /** Starts the next day. */
  leaveShop: () => void
  /** Turns off the light on the last night. The ending comes next. */
  leaveOffice: () => void
  /** Once a day, to slow the clock down (see shift.ts). */
  drinkCoffee: () => void
  /** Keeps or returns the envelope of the bribe, once, on its day. */
  answerBribe: (isKept: boolean) => void
  /** Answers a note on the desk, once (see deskNotes.json). */
  answerNote: (caseId: string, answer: 'approved' | 'denied') => void
  /** Slams down the steel shutter, where the client allows it. It may end the visit. */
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
    challenges: [],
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
    guilt: 0,
    isSleepless: false,
    hunger: 0,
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
    clock: getLateStart(state.isSleepless, state.hunger),
    cases: [],
    calledAt: [],
    bulletin: scheduleBulletin(state.day, state.seed),
    caseIndex: -1,
    challenges: [],
    line: Array.from({ length: LINE_LENGTH }, (_, turn) => drawNext(state, turn)),
    drawnCount: LINE_LENGTH,
    visits: getVisits(state.day, state.storyVerdicts),
    results: [],
    coffeeSeconds: null,
    isShutterDown: false,
  }
}

/** Moves the clock. When it passes the bulletin, someone it affects joins the head of the line. */
function moveClock(state: GameState, clock: number): Partial<GameState> {
  const aired = getAiredBulletin(state.bulletin, clock)
  if (!aired || getAiredBulletin(state.bulletin, state.clock)) return { clock }
  return {
    clock,
    line: [drawNext({ ...state, clock }, state.drawnCount, aired), ...state.line],
    drawnCount: state.drawnCount + 1,
  }
}

const drawSeed = () => Math.floor(Math.random() * 2 ** 32)

const getNextDay = (today: GameDay): GameDay | undefined =>
  days.find(({ day }) => day === today + 1)?.day

function openNextDay(state: GameState): GameState {
  return openDay({
    ...state,
    day: getNextDay(state.day) ?? state.day,
    clients: rememberClients(state.clients, state.cases, state.results),
    drawnBefore: state.drawnBefore + state.drawnCount,
  })
}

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
    set({
      ...moveClock(state, advanceClock(clock, hasCoffee)),
      coffeeSeconds: hasCoffee ? Number(coffeeSeconds) - 1 : coffeeSeconds,
    })
  },

  inspect: (first, second) => {
    const state = get()
    const claimCase = selectCurrentCase(state)
    if (!claimCase || selectIsCurrentCaseDecided(state)) return 'none'
    const rules = getActiveRules(state.day, selectCaseBulletin(state))
    const challenge = findDiscrepancy(claimCase, first, second, rules)
    if (!challenge) return 'none'
    if (state.challenges.some(({ id }) => id === challenge.id)) return 'known'
    set({ challenges: [...state.challenges, challenge] })
    return 'found'
  },

  decide: (decision) => {
    const state = get()
    const claimCase = selectCurrentCase(state)
    if (!claimCase || selectIsCurrentCaseDecided(state)) return
    if (!getDayConfig(state.day).stamps.includes(decision.verdict)) return

    const result = evaluateDecision(claimCase, decision, getContested(state.challenges))
    const villainOriginId = result.outcome?.villainOriginId
    set({
      results: [...state.results, result],
      villainOriginIds: villainOriginId
        ? [...state.villainOriginIds, villainOriginId]
        : state.villainOriginIds,
      storyVerdicts: {
        ...state.storyVerdicts,
        ...(fixedCases.some(({ id }) => id === claimCase.id) && { [claimCase.id]: decision.verdict }),
        // Stamped with the glass open.
        ...(claimCase.shutter && !state.isShutterDown && { [claimCase.shutter.caseId]: 'denied' as const }),
      },
      publicMorale: applyMorale(state.publicMorale, getMoraleChange(claimCase, decision)),
      guilt: (state.guilt ?? 0) + getGuilt(claimCase, decision),
    })
  },

  callNextClient: () => {
    const state = forgetUnseen(get())
    if (state.phase !== 'shift' || (selectCurrentCase(state) && !selectIsCurrentCaseDecided(state))) return
    const call = (claimCase: ClaimCase) => ({
      cases: [...state.cases, reviewCase(claimCase, getAiredBulletin(state.bulletin, state.clock))],
      calledAt: [...state.calledAt, state.clock],
      caseIndex: state.caseIndex + 1,
      challenges: [],
      isShutterDown: false,
    })

    const visit = getDueVisit(state.visits, state.clock)
    if (visit) {
      set({ ...call(nameSwindler(visit.claimCase, state.line)), visits: state.visits.slice(1) })
    } else if (isClosingTime(state.clock)) {
      set({ ...state, phase: 'closing' })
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

    const storyVerdicts = settleNotes(state.day, settleBribe(state.day, state.storyVerdicts))
    const report = buildDayReport(
      state.day,
      state.results,
      state.balance,
      skippedExpenseIds,
      storyVerdicts,
      state.ownedItems,
      state.guilt,
      state.hunger,
    )
    const closed = {
      ...sleepOn(state.guilt ?? 0, skippedExpenseIds),
      hunger: getHunger(state.hunger ?? 0, getDueExpenses(state.day, storyVerdicts), skippedExpenseIds),
      storyVerdicts,
      familyChoices: {
        ...recordChoices(state.familyChoices, state.day, skippedExpenseIds, state.storyVerdicts),
        ...getHomeAnswers(state.day, storyVerdicts),
      },
      publicMorale: forgetOvernight(state.publicMorale),
      balance: report.balanceAfter,
      reports: [...state.reports, report],
      previousResults: state.results,
    }

    if (isAttacked(state.day, storyVerdicts)) set({ ...closed, phase: 'game_over' })
    else if (report.balanceAfter < 0) set({ ...closed, phase: 'game_over' })
    else if (!getNextDay(state.day)) set({ ...closed, phase: 'last_night' })
    else if (isFired(closed.reports)) set({ ...closed, phase: 'game_over' })
    else if (isShopOpen(state.day)) set({ ...closed, phase: 'shop' })
    else set(openNextDay({ ...state, ...closed }))
  },

  buyItem: (id) => {
    const { phase, balance, ownedItems, day, storyVerdicts } = get()
    const item = getShopItem(id)
    if (phase !== 'shop' || !canBuy(item, balance, ownedItems)) return
    set({
      balance: balance - item.price,
      ownedItems: [...ownedItems, id],
      // A false bottom bought before keeps the envelope money out of sight.
      ...(!ownedItems.includes('false-bottom') &&
        isFoundAtShop(day, storyVerdicts, balance, item.price) && { storyVerdicts: markFound(storyVerdicts) }),
    })
  },

  leaveShop: () => {
    const state = get()
    if (state.phase === 'shop') set(openNextDay(state))
  },

  leaveOffice: () => {
    if (get().phase === 'last_night') set({ phase: 'finished' })
  },

  drinkCoffee: () => {
    if (selectCanDrinkCoffee(get())) set({ coffeeSeconds: COFFEE_SECONDS })
  },

  answerBribe: (isKept) => {
    const state = get()
    if (!selectIsBribePending(state)) return
    set({ storyVerdicts: { ...state.storyVerdicts, [bribe.caseId]: isKept ? 'approved' : 'denied' } })
  },

  answerNote: (caseId, answer) => {
    const { phase, day, storyVerdicts, clock, cases, publicMorale } = get()
    const note = getLandedNotes(day, storyVerdicts, clock, cases).find((landed) => landed.caseId === caseId)
    if (phase !== 'shift' || !note?.choice || storyVerdicts[caseId]) return
    set({
      storyVerdicts: { ...storyVerdicts, [caseId]: answer },
      publicMorale: applyMorale(publicMorale, note.choice[answer].publicOpinion ?? 0),
    })
  },

  triggerPanicShutter: () => {
    const state = get()
    const current = selectCurrentCase(state)
    if (!current || !(current.shutter || current.panic) || state.isShutterDown) return
    // Once stamped, the client is only leaving.
    if (selectIsCurrentCaseDecided(state)) return
    set({
      isShutterDown: true,
      ...(current.shutter && {
        ...moveClock(state, Math.min(SHIFT_MINUTES, state.clock + current.shutter.minutes)),
        storyVerdicts: { ...state.storyVerdicts, [current.shutter.caseId]: 'approved' },
      }),
      ...(current.panic && {
        storyVerdicts: { ...state.storyVerdicts, [current.panic.caseId]: 'approved' },
      }),
    })
  },
}))

/** An envelope left unanswered goes back at the end of the day; then the agent may complain. */
function settleBribe(day: GameDay, verdicts: StoryVerdicts): StoryVerdicts {
  if (day !== bribe.day) return verdicts
  const answered = verdicts[bribe.caseId] ? verdicts : { ...verdicts, [bribe.caseId]: 'denied' as const }
  return isFoundAtClosing(answered) ? markFound(answered) : answered
}

/** Takes whoever was shut out, or never came, off the clients of the day. */
function forgetUnseen(state: GameState & GameActions): GameState & GameActions {
  if (!selectShutOut(state) && !selectAbsence(state)) return state
  return {
    ...state,
    cases: state.cases.slice(0, -1),
    calledAt: state.calledAt.slice(0, -1),
    caseIndex: state.caseIndex - 1,
  }
}

/** The envelope waits on the desk, during its day, until the player answers it. */
export const selectIsBribePending = (state: GameState): boolean =>
  state.phase === 'shift' && state.day === bribe.day && !state.storyVerdicts[bribe.caseId]

useGameStore.subscribe(saveGame)
useGameStore.subscribe(trackCalendar)

/** The client left outside the steel shutter, until the next one is called. */
export function selectShutOut(state: GameState): ClaimCase | null {
  const last = state.phase === 'shift' ? state.cases[state.caseIndex] : undefined
  return last?.panic && state.isShutterDown ? last : null
}

/** The shutter lowered over a client who stays, while that client is at the booth. */
export function selectShutter(state: GameState): ClaimCase['shutter'] | null {
  const current = selectCurrentCase(state)
  return current?.shutter && state.isShutterDown ? current.shutter : null
}

/** What the booth shows when whoever was called did not come, until the next one is called. */
export const selectAbsence = (state: GameState): string | null =>
  (state.phase === 'shift' && state.cases[state.caseIndex]?.absence?.text) || null

export const selectCurrentCase = (state: GameState): ClaimCase | null =>
  state.phase === 'shift' && !selectShutOut(state) && !selectAbsence(state) ? (state.cases[state.caseIndex] ?? null) : null

/** Whether a headlight shines on the booth: while its owner is there, and after some stamps. */
export const selectIsHeadlightOn = (state: GameState): boolean =>
  state.cases.some(({ headlight }, index) => {
    if (!headlight || selectShutOut(state)) return false
    const verdict = state.results[index]?.decision.verdict
    if (!verdict) return index === state.caseIndex
    return headlight.staysAfter.includes(verdict) || (index === state.caseIndex && !headlight.offAfter.includes(verdict))
  })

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

/**
 * Index of the last client who left, once the booth called the next one or closed; -1 before.
 * Until then nothing on the screen tells whether the stamp was right.
 */
export const selectLastDismissedIndex = (state: GameState): number =>
  state.phase === 'closing' ? state.caseIndex : Math.max(-1, state.caseIndex - 1)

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
