import { resolveEnding } from '../engine/endings'
import { isAttacked } from '../engine/officeAttack'
import type { EndingId, GameDay, StoryVerdicts } from '../types/game'
import type { GameState } from './gameStore'
import { SAVE_VERSION } from './savedGame'

const STORAGE_KEY = 'collateral-damage-calendar'
/** Rows that fit on the calendar. The oldest branch goes first. */
export const MAX_BRANCHES = 6

/** One way the story went. Branches made by replaying a day share the mornings before it. */
export interface Branch {
  id: number
  /** The game at the start of each day reached, before the newspaper. */
  mornings: Partial<Record<GameDay, GameState>>
  /** Up to the last stamp, which may come after the last morning. */
  verdicts: StoryVerdicts
  ending: { id: EndingId; day: GameDay } | null
}

export interface Calendar {
  /** The branch of the game being played. */
  currentId: number | null
  nextId: number
  branches: Branch[]
  /** Every ending reached in this browser, even on branches already gone. */
  endingsSeen: EndingId[]
}

const emptyCalendar = (): Calendar => ({ currentId: null, nextId: 1, branches: [], endingsSeen: [] })

/** The calendar kept in this browser. Mornings of another save version would not load. */
export function loadCalendar(): Calendar {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    return saved?.version === SAVE_VERSION ? saved.calendar : emptyCalendar()
  } catch {
    return emptyCalendar()
  }
}

function update(change: (calendar: Calendar) => void) {
  try {
    const calendar = loadCalendar()
    change(calendar)
    const kept = calendar.branches.filter(({ id }) => id !== calendar.currentId)
    while (calendar.branches.length > MAX_BRANCHES) {
      const oldest = kept.shift()
      calendar.branches = calendar.branches.filter((branch) => branch !== oldest)
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: SAVE_VERSION, calendar }))
  } catch {
    // Without storage the game still runs; it just has no calendar.
  }
}

function addBranch(calendar: Calendar, mornings: Branch['mornings'], verdicts: StoryVerdicts) {
  calendar.branches.push({ id: calendar.nextId, mornings, verdicts, ending: null })
  calendar.currentId = calendar.nextId
  calendar.nextId++
}

const getCurrent = (calendar: Calendar) =>
  calendar.branches.find(({ id }) => id === calendar.currentId)

/** A new game starts a branch of its own. */
export function startBranch() {
  update((calendar) => addBranch(calendar, {}, {}))
}

export function getMorning(calendar: Calendar, branchId: number, day: GameDay): GameState | null {
  return calendar.branches.find(({ id }) => id === branchId)?.mornings[day] ?? null
}

/**
 * Makes the branch to play from that morning on. A branch that never went past it is taken
 * up again; otherwise it is kept as it is, and a new one shares its mornings up to that day.
 */
export function branchFrom(branchId: number, day: GameDay) {
  update((calendar) => {
    const branch = calendar.branches.find(({ id }) => id === branchId)
    if (!branch) return
    const days = Object.keys(branch.mornings).map(Number)
    if (Math.max(...days) <= day) {
      branch.ending = null
      calendar.currentId = branch.id
      return
    }
    const mornings = Object.fromEntries(Object.entries(branch.mornings).filter(([d]) => Number(d) <= day))
    addBranch(calendar, mornings, mornings[day]?.storyVerdicts ?? {})
  })
}

/** The clients still to come are drawn again from the morning, so they are left out. */
const toMorning = (game: GameState): GameState => ({
  ...game,
  phase: 'briefing',
  cases: [],
  calledAt: [],
  caseIndex: -1,
  line: [],
  visits: [],
  results: [],
})

/** The attack ends everything; without money to pay the bills, eviction comes next. */
export const getEarlyEnding = ({ day, balance, storyVerdicts }: GameState): 'attacked' | 'evicted' | 'fired' =>
  isAttacked(day, storyVerdicts) ? 'attacked' : balance < 0 ? 'evicted' : 'fired'

/** Keeps track of the game: each morning, each stamp on the story and the ending. */
export function trackCalendar(next: GameState, previous: GameState) {
  const isNewMorning =
    next.phase === 'briefing' &&
    (previous.phase !== 'briefing' || previous.day !== next.day || previous.seed !== next.seed)
  const ending: EndingId | null =
    next.phase === previous.phase
      ? null
      : next.phase === 'game_over'
        ? getEarlyEnding(next)
        : next.phase === 'finished'
          ? resolveEnding(next.storyVerdicts, next.publicMorale, next.reports)
          : null
  if (!isNewMorning && !ending && next.storyVerdicts === previous.storyVerdicts) return

  update((calendar) => {
    // A game saved before the calendar existed starts its branch here.
    if (!getCurrent(calendar)) addBranch(calendar, {}, {})
    const branch = getCurrent(calendar)!
    branch.verdicts = next.storyVerdicts
    if (isNewMorning) branch.mornings[next.day] = toMorning(next)
    if (ending) {
      branch.ending = { id: ending, day: next.day }
      if (!calendar.endingsSeen.includes(ending)) calendar.endingsSeen.push(ending)
    }
  })
}
