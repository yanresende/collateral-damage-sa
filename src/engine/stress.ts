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

/** The therapy bill, when the guilt has passed the limit. */
export const getTherapy = (guilt: number): Expense[] => (guilt >= stress.limit ? [stress.therapy] : [])

/** Guilt for the next morning: therapy clears it, a night without it keeps it all. */
export function sleepOn(guilt: number, skippedExpenseIds: string[]): { guilt: number; isSleepless: boolean } {
  if (guilt >= stress.limit) {
    const isSleepless = skippedExpenseIds.includes(stress.therapy.id)
    return { guilt: isSleepless ? guilt : 0, isSleepless }
  }
  return { guilt: Math.max(0, guilt - stress.fadesOvernight), isSleepless: false }
}

/** The line of the morning memo about how the inspector slept. Null on a calm morning. */
export function getMemoStress(guilt: number, isSleepless: boolean): string | null {
  if (isSleepless) return stress.memoSleepless
  return guilt >= stress.limit / 2 ? stress.memoTense : null
}
