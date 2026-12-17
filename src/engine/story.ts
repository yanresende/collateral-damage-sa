import { supers } from '../data'
import type { GameDay, StoryCondition, StoryVerdicts, Super } from '../types/game'

export function isMet(condition: StoryCondition | undefined, verdicts: StoryVerdicts): boolean {
  return !condition || condition.verdicts.includes(verdicts[condition.caseId])
}

/** Supers in the catalog today. Day 1 has no catalog, but its forms already name the first ones. */
export function getKnownSupers(day: GameDay, verdicts: StoryVerdicts): Super[] {
  return supers.filter(
    ({ unlockDay, requires }) => unlockDay <= Math.max(day, 2) && isMet(requires, verdicts),
  )
}
