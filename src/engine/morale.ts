import { moraleConfig } from '../data'
import type { ClaimCase, Decision, PublicMood, SettlementRate, Verdict } from '../types/game'
import { createRng, shuffle } from './rng'

/**
 * What the city thinks of a decision. It judges fairness, not the manual: paying an honest
 * claim that the manual denies counts the most. Nobody cares what happens to swindlers.
 */
export function getMoraleChange(
  {
    truth,
    expectedVerdict,
    publicOpinion,
  }: Pick<ClaimCase, 'truth' | 'expectedVerdict' | 'publicOpinion'>,
  decision: Verdict | Decision,
): number {
  const verdict = typeof decision === 'string' ? decision : decision.verdict
  const rate: SettlementRate =
    typeof decision === 'string' || decision.verdict !== 'settlement' ? 40 : decision.rate
  const {
    approved,
    spared,
    denied,
    wronged,
    accused,
    settled30,
    settled40,
    settled50,
    shortchanged,
    sparedPartial,
  } = moraleConfig.changes
  if (publicOpinion && publicOpinion[verdict] !== undefined) return publicOpinion[verdict]
  if (!truth.isLegitimate) return 0
  if (verdict === 'fraud') return accused
  if (verdict === 'settlement') {
    if (expectedVerdict === 'approved') return shortchanged
    if (expectedVerdict === 'denied') return sparedPartial
    return rate === 30 ? settled30 : rate === 50 ? settled50 : settled40
  }
  const isOwed = expectedVerdict === 'approved'
  if (verdict === 'denied') return isOwed ? wronged : denied
  return isOwed ? approved : spared
}

export const applyMorale = (morale: number, change: number): number =>
  Math.min(100, Math.max(0, morale + change))

/** Overnight the city forgets a part of what it thought, back toward where it started. */
export const forgetOvernight = (morale: number): number =>
  Math.round(morale + (moraleConfig.starting - morale) * moraleConfig.forgetsOvernight)

export function getPublicMood(morale: number): PublicMood {
  if (morale >= moraleConfig.lovedFrom) return 'loved'
  return morale <= moraleConfig.hatedUpTo ? 'hated' : 'neutral'
}

/**
 * The drawn clients arrive already talking about the inspector. Honest people and swindlers
 * share the same lines, so these are never a clue. Fixed cases keep their own script.
 */
export function applyMood(
  claimCase: ClaimCase,
  turn: number,
  mood: PublicMood,
  seed: number,
): ClaimCase {
  if (mood === 'neutral') return claimCase
  const rng = createRng(seed)
  const greetings = shuffle(rng, moraleConfig.moods[mood].greetings)
  // One client each: past the last remark, nobody else has one.
  const remark = shuffle(rng, moraleConfig.moods[mood].remarks)[turn]
  const { dialogue } = claimCase
  return {
    ...claimCase,
    dialogue: {
      ...dialogue,
      greeting: greetings[turn % greetings.length],
      statements: remark ? [remark, ...dialogue.statements] : dialogue.statements,
    },
  }
}
