import { discipline } from '../data'
import type { DayReport } from '../types/game'

type DayScore = Pick<DayReport, 'correctCount' | 'errorCount' | 'isQuotaMet'>

/** Many errors, and a large part of the day: whoever serves more clients may miss more. */
const isBadDay = ({ correctCount, errorCount }: DayScore): boolean =>
  errorCount >= discipline.errorsFrom && errorCount / (correctCount + errorCount) >= discipline.errorShareFrom

const isCleanDay = ({ errorCount, isQuotaMet }: DayScore): boolean => errorCount === 0 && isQuotaMet

/** Warnings on file after these days: a bad day adds one, a clean day takes one away. */
export const countWarnings = (reports: DayScore[]): number =>
  reports.reduce((count, day) => (isBadDay(day) ? count + 1 : isCleanDay(day) ? Math.max(0, count - 1) : count), 0)

/** Whether the last of these days filled the file. */
export const isFired = (reports: DayScore[]): boolean => {
  const last = reports.at(-1)
  return last !== undefined && isBadDay(last) && countWarnings(reports) >= discipline.warningsToFire
}

/** Whether the month deserves the promotion: enough right stamps, and a file that is not full. */
export function isPromoted(reports: DayScore[]): boolean {
  const correct = reports.reduce((total, { correctCount }) => total + correctCount, 0)
  const total = reports.reduce((sum, { errorCount }) => sum + errorCount, correct)
  return correct >= total * discipline.promotedFrom && countWarnings(reports) < discipline.warningsToFire
}

/** Fills the `{name}` gaps of a text. */
const fill = (text: string, values: Record<string, number>): string =>
  text.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name]))

/** What the boss leaves on the closing of the last of these days. Null on an ordinary day. */
export function getClosingWarning(reports: DayScore[], isLastDay: boolean): { title?: string; text: string } | null {
  const today = reports.at(-1)
  if (!today) return null
  const count = countWarnings(reports)
  if (isBadDay(today)) {
    const values = {
      count,
      limit: discipline.warningsToFire,
      errors: today.errorCount,
      total: today.correctCount + today.errorCount,
    }
    const isEnd = isFired(reports) && !isLastDay
    return {
      title: fill(discipline.closingTitle, values),
      text: fill(isEnd ? discipline.closingFinal : discipline.closingText, values),
    }
  }
  return count < countWarnings(reports.slice(0, -1)) ? { text: fill(discipline.closingRemoved, { count }) } : null
}

/** The line of the morning memo about the file, while there is anything in it. */
export function getMemoWarning(reports: DayScore[]): string | null {
  const count = countWarnings(reports)
  return count > 0 ? fill(discipline.memoLine, { count, limit: discipline.warningsToFire }) : null
}

export const getFiredText = (day: number): string =>
  fill(discipline.firedText, { day, limit: discipline.warningsToFire })
