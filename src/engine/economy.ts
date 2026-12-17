import { days, economy } from '../data'
import type { CaseResult, DayConfig, DayReport, Expense, GameDay } from '../types/game'

export function getDayConfig(day: GameDay): DayConfig {
  const config = days.find((candidate) => candidate.day === day)
  if (!config) throw new Error(`No config for day ${day}`)
  return config
}

export function getDueExpenses(day: number): Expense[] {
  return economy.expenses.filter(({ everyDays }) => day % everyDays === 0)
}

/** Bills due tomorrow that the player did not have today, worth a warning. */
export function getUpcomingExpenses(day: GameDay): Expense[] {
  if (!days.some((config) => config.day === day + 1)) return []
  return getDueExpenses(day + 1).filter(({ everyDays }) => day % everyDays !== 0)
}

/** Skipping only works for optional expenses; mandatory ones are always charged. */
export function buildDayReport(
  day: GameDay,
  results: CaseResult[],
  balanceBefore: number,
  skippedExpenseIds: string[] = [],
): DayReport {
  const correct = results.filter((result) => result.isCorrect)
  const fraudsCaught = correct.filter(({ decision }) => decision.verdict === 'fraud').length
  const errorCount = results.length - correct.length
  const isQuotaMet = correct.length >= getDayConfig(day).quota

  const casePay = correct.length * economy.payPerCorrectCase
  const fraudBonus = fraudsCaught * economy.fraudBonus
  const quotaBonus = isQuotaMet ? economy.quotaBonus : 0
  const fines = Math.max(0, errorCount - economy.freeErrorsPerDay) * economy.errorFine
  const paidExpenses = getDueExpenses(day).filter(
    ({ id, isOptional }) => !(isOptional && skippedExpenseIds.includes(id)),
  )
  const expenseTotal = paidExpenses.reduce((total, { amount }) => total + amount, 0)

  return {
    day,
    correctCount: correct.length,
    errorCount,
    isQuotaMet,
    casePay,
    fraudBonus,
    quotaBonus,
    fines,
    paidExpenses,
    balanceBefore,
    balanceAfter: balanceBefore + casePay + fraudBonus + quotaBonus - fines - expenseTotal,
  }
}
