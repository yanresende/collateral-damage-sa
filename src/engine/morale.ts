import { moraleConfig } from '../data'
import type { ClaimCase, PublicMood, Verdict } from '../types/game'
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
  verdict: Verdict,
): number {
  const { approved, spared, denied, wronged, accused } = moraleConfig.changes
  if (publicOpinion) return publicOpinion[verdict]
  if (!truth.isLegitimate) return 0
  if (verdict === 'fraud') return accused
  const isOwed = expectedVerdict === 'approved'
  if (verdict === 'denied') return isOwed ? wronged : denied
  return isOwed ? approved : spared
}

export const applyMorale = (morale: number, change: number): number =>
  Math.min(100, Math.max(0, morale + change))

export function getPublicMood(morale: number): PublicMood {
  if (morale >= moraleConfig.lovedFrom) return 'loved'
  return morale <= moraleConfig.hatedUpTo ? 'hated' : 'neutral'
}

/**
 * The drawn clients arrive already talking about the inspector. Honest people and swindlers
 * share the same lines, so these are never a clue. Fixed cases keep their own script.
 */
export function applyMoodToQueue(
  cases: ClaimCase[],
  drawnIds: string[],
  mood: PublicMood,
  seed: number,
): ClaimCase[] {
  if (mood === 'neutral') return cases
  const rng = createRng(seed)
  const greetings = shuffle(rng, moraleConfig.moods[mood].greetings)
  const remarks = shuffle(rng, moraleConfig.moods[mood].remarks)

  return cases.map((claimCase) => {
    const turn = drawnIds.indexOf(claimCase.id)
    if (turn < 0) return claimCase
    const { dialogue } = claimCase
    const remark = remarks[turn]
    return {
      ...claimCase,
      dialogue: {
        ...dialogue,
        greeting: greetings[turn % greetings.length],
        statements: remark ? [remark, ...dialogue.statements] : dialogue.statements,
      },
    }
  })
}
