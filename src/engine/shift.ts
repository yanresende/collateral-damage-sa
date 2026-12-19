import { shiftConfig } from '../data'
import type { CaseResult, ClaimCase, Visit } from '../types/game'

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

export const getMinutesAfterOpening = (time: string): number =>
  toMinutes(time) - toMinutes(shiftConfig.opensAt)

export const SHIFT_MINUTES = getMinutesAfterOpening(shiftConfig.closesAt)
const LAST_CALL = getMinutesAfterOpening(shiftConfig.lastCallFrom)
const MINUTES_PER_SECOND = SHIFT_MINUTES / (shiftConfig.realMinutes * 60)

/** Real seconds that one mug lasts. */
export const COFFEE_SECONDS = shiftConfig.coffee.realSeconds

/** The clock on the wall after one more real second. It stops at closing time. */
export function advanceClock(clock: number, hasCoffee: boolean): number {
  const speed = hasCoffee ? shiftConfig.coffee.clockSpeed : 1
  return Math.min(SHIFT_MINUTES, clock + MINUTES_PER_SECOND * speed)
}

/** From here on nobody else is called, except for the visits that did not fit in the day. */
export const isClosingTime = (clock: number): boolean => clock >= SHIFT_MINUTES

export const isLastCall = (clock: number): boolean => clock >= LAST_CALL

/** The fixed client to call now, if any: their time has come, or the shift is over. */
export function getDueVisit(visits: Visit[], clock: number): Visit | undefined {
  const [next] = visits
  return next && (clock >= next.at || isClosingTime(clock)) ? next : undefined
}

/** `clock` counts minutes after opening. */
export function formatClock(clock: number): string {
  const minutes = toMinutes(shiftConfig.opensAt) + Math.floor(clock)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

/** Share of correct decisions today (0-100), or null before the first one. */
export function getEfficiency(results: CaseResult[]): number | null {
  if (results.length === 0) return null
  return Math.round((results.filter(({ isCorrect }) => isCorrect).length / results.length) * 100)
}

/**
 * Cases with their incidents on the map: the client at the booth, the ones in line and the
 * next visit. Showing the whole day would not fit in the districts.
 */
export function getCasesOnMap(
  current: ClaimCase | null,
  line: ClaimCase[],
  visits: Visit[],
): ClaimCase[] {
  return [...(current ? [current] : []), ...line, ...visits.slice(0, 1).flatMap(({ claimCase }) => (claimCase.absence ? [] : claimCase))]
}
