import { bribe } from '../data'
import type { GameDay, StoryVerdicts } from '../types/game'

/** Whether the player kept the envelope, found out or not. */
export const isBribeKept = (verdicts: StoryVerdicts): boolean =>
  ['approved', 'fraud'].includes(verdicts[bribe.caseId] ?? '')

/** The envelope counts as money on the day it was kept. */
export const getBribeIncome = (day: GameDay, verdicts: StoryVerdicts): number =>
  day === bribe.day && isBribeKept(verdicts) ? bribe.amount : 0

/**
 * The company never finds out by chance, only by what the player does. Keeping the money and
 * paying the client anyway makes the agent complain to the company.
 */
export function isFoundAtClosing(verdicts: StoryVerdicts): boolean {
  return verdicts[bribe.caseId] === 'approved' && verdicts[bribe.targetCaseId] === 'approved'
}

/** Buying, the night it came, what only the envelope could pay makes the boss ask where it came from. */
export function isFoundAtShop(
  day: GameDay,
  verdicts: StoryVerdicts,
  balance: number,
  price: number,
): boolean {
  return day === bribe.day && verdicts[bribe.caseId] === 'approved' && balance - price < bribe.amount
}

export const markFound = (verdicts: StoryVerdicts): StoryVerdicts => ({ ...verdicts, [bribe.caseId]: 'fraud' })

/** Day 11 is a surprise company-wide audit; day 9 is audited if the bribe was found out. */
export const SURPRISE_AUDIT_DAY: GameDay = 11

/** Under audit, even the first error is fined. */
export const isAudited = (day: GameDay, verdicts: StoryVerdicts): boolean =>
  day === SURPRISE_AUDIT_DAY || (day === bribe.auditDay && verdicts[bribe.caseId] === 'fraud')
