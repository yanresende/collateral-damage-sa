import { officeAttack } from '../data'
import type { GameDay, StoryVerdicts } from '../types/game'
import { isMet } from './story'

/** O Cobrador comes for the office the night of day 29, on the cruelest way only. */
export const isAttacked = (day: GameDay, verdicts: StoryVerdicts): boolean =>
  day === officeAttack.day && isMet(officeAttack.requires, verdicts)
