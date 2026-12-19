import type { CaseResult } from '../types/game'

/** Someone breaks the street sign while this client (zero-based) is at the booth, once a day. */
export const SIGN_BREAKS_CLIENT = 1

/** People waiting outside, by the order in which they will be called today. */
export function getQueue(caseIndex: number, waiting: number): number[] {
  return Array.from({ length: waiting }, (_, i) => caseIndex + 1 + i)
}

/** The police only come for a swindler who was really caught. */
export function isArrest(result: CaseResult | undefined): boolean {
  return result !== undefined && result.isCorrect && result.decision.verdict === 'fraud'
}
