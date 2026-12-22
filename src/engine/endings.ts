import { endingsData } from '../data'
import type { CampaignEnding, CampaignEndingId, DayReport, StoryVerdicts } from '../types/game'
import { isBribeKept } from './bribe'
import { isPromoted } from './discipline'
import { getPublicMood } from './morale'
import { isMet } from './story'

/** The note of day 27, in deskNotes.json. */
const DOSSIER = 'day27-dossier'

/**
 * Resolves which of the definitive campaign routes the player reached at the end of day 30:
 * 1. Denunciante (`whistleblower`): leaked the confidential dossier on day 27.
 * 2. Corrupto (`corrupt`): kept the day 8 bribe envelope.
 * 3. Anjo da Guarda (`guardian`): won the city's love (`publicMorale >= lovedFrom`).
 * 4. Funcionário do Mês (`employee`): served the manual and the company, with few errors.
 * 5. Contrato não renovado (`expired`): got too much wrong for any of the others.
 */
export function resolveEnding(
  verdicts: StoryVerdicts,
  publicMorale: number,
  reports: DayReport[] = [],
): CampaignEndingId {
  if (verdicts[DOSSIER] === 'approved') return 'whistleblower'
  if (isBribeKept(verdicts)) return 'corrupt'
  if (getPublicMood(publicMorale) === 'loved') return 'guardian'
  return isPromoted(reports) ? 'employee' : 'expired'
}

export function getCampaignEnding(
  verdicts: StoryVerdicts,
  publicMorale: number,
  reports: DayReport[] = [],
): CampaignEnding {
  const ending = endingsData[resolveEnding(verdicts, publicMorale, reports)]
  const { variant, variants = [], newspaper } = ending
  const fitting = [variant, ...variants].find((option) => option && isMet(option.requires, verdicts))
  if (!fitting) return ending
  return { ...ending, epilogue: fitting.epilogue, newspaper: { ...newspaper, body: fitting.body } }
}
