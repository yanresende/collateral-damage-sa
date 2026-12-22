import { stress } from '../data'
import type { ClaimCase, Decision, Expense } from '../types/game'
import { getMoraleChange } from './morale'

/**
 * Guilt that a stamp leaves: only for hurting an honest claimant, by the manual or not, and as
 * much as the city holds it against the inspector. Paying a villain angers the city, not the
 * conscience.
 */
export function getGuilt(claimCase: Pick<ClaimCase, 'truth' | 'expectedVerdict' | 'publicOpinion'>, decision: Decision): number {
  if (!claimCase.truth.isLegitimate || decision.verdict === 'approved') return 0
  const lost = -getMoraleChange(claimCase, decision)
  return lost > 0 ? Math.ceil(lost / stress.moraleLostPerGuilt) : 0
}

/** What the body bills: therapy past the guilt limit, the doctor after days without food. */
export const getBodyBills = (guilt: number, hunger = 0): Expense[] => [
  ...(guilt >= stress.limit ? [stress.therapy] : []),
  ...(hunger >= stress.faintsAfter ? [stress.doctor] : []),
]

/** Days in a row without food, counting tonight. A free meal is not a skipped one. */
export const getHunger = (hunger: number, dueExpenses: Expense[], skippedExpenseIds: string[]): number =>
  dueExpenses.some(({ id, amount }) => id === stress.foodId && amount > 0 && skippedExpenseIds.includes(id))
    ? hunger + 1
    : 0

/** How late the shift starts: the longest of the two reasons. */
export const getLateStart = (isSleepless = false, hunger = 0): number =>
  Math.max(isSleepless ? stress.sleeplessMinutes : 0, hunger > 0 ? stress.hungryMinutes : 0)

/** Guilt for the next morning: therapy clears it, a night without it keeps it all. */
export function sleepOn(guilt: number, skippedExpenseIds: string[]): { guilt: number; isSleepless: boolean } {
  if (guilt >= stress.limit) {
    const isSleepless = skippedExpenseIds.includes(stress.therapy.id)
    return { guilt: isSleepless ? guilt : 0, isSleepless }
  }
  return { guilt: Math.max(0, guilt - stress.fadesOvernight), isSleepless: false }
}

/** The line of the morning memo about how the inspector slept. Null on a calm morning. */
export function getMemoStress(guilt: number, isSleepless: boolean, hunger = 0): string | null {
  if (isSleepless) return stress.memoSleepless
  if (hunger > 0) return stress.memoHungry
  return guilt >= stress.limit / 2 ? stress.memoTense : null
}
