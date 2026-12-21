import { bribe, economy } from '../data'
import type { GameDay, StoryVerdicts } from '../types/game'
import { isMet } from './story'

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

/** Under audit, even the first error is fined. The days are in economy.json, but for the one of the bribe. */
export const isAudited = (day: GameDay, verdicts: StoryVerdicts): boolean =>
  economy.audits.some((audit) => audit.day === day && isMet(audit.requires, verdicts)) || (day === bribe.auditDay && verdicts[bribe.caseId] === 'fraud')
