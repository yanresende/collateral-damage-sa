import { days, economy } from '../data'
import type {
  CaseResult,
  DayConfig,
  DayReport,
  Expense,
  GameDay,
  ShopItemId,
  StoryVerdicts,
} from '../types/game'
import { getBribeIncome, isAudited } from './bribe'
import { getNoteIncome } from './deskNotes'
import { getFamilyRequests, toExpense } from './family'
import { getBodyBills } from './stress'
import { isMet } from './story'

export function getDayConfig(day: GameDay): DayConfig {
  const config = days.find((candidate) => candidate.day === day)
  if (!config) throw new Error(`No config for day ${day}`)
  return config
}

/** The bills of the day, with the requests from home last. */
export function getDueExpenses(day: number, verdicts: StoryVerdicts = {}, guilt = 0, hunger = 0): Expense[] {
  return [
    ...economy.expenses
      .filter(
        ({ everyDays, fromDay = 1, toDay = Infinity, requires }) =>
          day >= fromDay && day <= toDay && day % everyDays === 0 && isMet(requires, verdicts),
      )
      .map((expense) => {
        const waiver = expense.waivers?.find((entry) => entry.day === day && isMet(entry.requires, verdicts))
        return waiver ? { ...expense, label: waiver.label, amount: 0, isOptional: false } : expense
      }),
    ...getBodyBills(guilt, hunger),
    ...getFamilyRequests(day, verdicts).map(toExpense),
  ]
}

/** Periodic bills due tomorrow, worth a warning. Bills caused by the story come unannounced. */
export function getUpcomingExpenses(day: GameDay): Expense[] {
  if (!days.some((config) => config.day === day + 1)) return []
  return getDueExpenses(day + 1).filter(
    ({ everyDays, onDay }) => onDay === undefined && day % everyDays !== 0,
  )
}

/** Skipping only works for optional expenses; mandatory ones are always charged. */
export function buildDayReport(
  day: GameDay,
  results: CaseResult[],
  balanceBefore: number,
  skippedExpenseIds: string[] = [],
  verdicts: StoryVerdicts = {},
  ownedItems: ShopItemId[] = [],
  guilt = 0,
  hunger = 0,
): DayReport {
  const correct = results.filter((result) => result.isCorrect)
  const fraudsCaught = correct.filter(({ decision }) => decision.verdict === 'fraud').length
  const tightSettlements = correct.filter(
    ({ decision }) => decision.verdict === 'settlement' && decision.rate === 30,
  ).length
  const errorCount = results.length - correct.length
  const isQuotaMet = correct.length >= getDayConfig(day).quota

  const extraCount = Math.max(0, correct.length - getDayConfig(day).quota)
  const casePay = (correct.length - extraCount) * economy.payPerCorrectCase
  const extraPay = extraCount * economy.payPerExtraCase
  const fraudBonus = Math.min(fraudsCaught, economy.fraudBonusesPerDay) * economy.fraudBonus
  const settlementBonus = tightSettlements * economy.settlementBonus
  const quotaBonus = isQuotaMet ? economy.quotaBonus : 0
  const freeErrors = isAudited(day, verdicts) ? 0 : economy.freeErrorsPerDay
  const fines = Math.max(0, errorCount - freeErrors) * economy.errorFine
  const bribe = getBribeIncome(day, verdicts)
  const noteIncome = getNoteIncome(day, verdicts)
  const noteTotal = noteIncome.reduce((total, { amount }) => total + amount, 0)
  const isPrevented = ({ preventedBy }: Expense) =>
    preventedBy !== undefined && ownedItems.includes(preventedBy)
  const dueExpenses = getDueExpenses(day, verdicts, guilt, hunger)
  const paidExpenses = dueExpenses.filter(
    (expense) =>
      !isPrevented(expense) && !(expense.isOptional && skippedExpenseIds.includes(expense.id)),
  )
  const expenseTotal = paidExpenses.reduce((total, { amount }) => total + amount, 0)

  return {
    day,
    correctCount: correct.length,
    errorCount,
    isQuotaMet,
    casePay,
    extraCount,
    extraPay,
    fraudBonus,
    settlementBonus,
    quotaBonus,
    fines,
    paidExpenses,
    preventedExpenses: dueExpenses.filter(isPrevented),
    bribe,
    noteIncome,
    balanceBefore,
    balanceAfter:
      balanceBefore +
      casePay +
      extraPay +
      fraudBonus +
      settlementBonus +
      quotaBonus +
      bribe +
      noteTotal -
      fines -
      expenseTotal,
  }
}
