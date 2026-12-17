import { rules } from '../data'
import type { ClaimCase } from '../types/game'

export type CoffeeHint = 'form' | 'photo' | 'map' | 'clear'

/** Which paper deserves a second look. It never tells the clause, nor the stamp. */
export function getCoffeeHint({ violatedRuleIds }: Pick<ClaimCase, 'violatedRuleIds'>): CoffeeHint {
  const violated = rules.find(({ id }) => id === violatedRuleIds[0])
  switch (violated?.condition.type) {
    case undefined:
      return 'clear'
    case 'evidence_must_match':
      return 'photo'
    case 'incident_must_match':
      return 'map'
    default:
      return 'form'
  }
}
