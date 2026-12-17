import type { CaseResult } from '../types/game'

/** The hero flies by while this client (zero-based) is at the booth, once a day. */
export const HERO_VISIT_CLIENT = 1

/** Clients still outside, by their place in the day's queue. */
export function getQueue(caseIndex: number, totalClients: number): number[] {
  return Array.from({ length: Math.max(0, totalClients - caseIndex - 1) }, (_, i) => caseIndex + 1 + i)
}

/** The police only come for a swindler who was really caught. */
export function isArrest(result: CaseResult | undefined): boolean {
  return result !== undefined && result.isCorrect && result.decision.verdict === 'fraud'
}
