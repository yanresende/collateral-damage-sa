import { endingsData } from '../data'
import type { CampaignEnding, CampaignEndingId, StoryVerdicts } from '../types/game'
import { isBribeKept } from './bribe'
import { getPublicMood } from './morale'
import { isMet } from './story'

/** The note of day 27, in deskNotes.json. */
const DOSSIER = 'day27-dossier'

/**
 * Resolves which of the 4 definitive GDD campaign routes the player reached at the end of day 30:
 * 1. Denunciante (`whistleblower`): leaked the confidential dossier on day 27.
 * 2. Corrupto (`corrupt`): kept the day 8 bribe envelope.
 * 3. Anjo da Guarda (`guardian`): won the city's love (`publicMorale >= lovedFrom`).
 * 4. Funcionário do Mês (`employee`): served the manual and the company.
 */
export function resolveEnding(verdicts: StoryVerdicts, publicMorale: number): CampaignEndingId {
  if (verdicts[DOSSIER] === 'approved') return 'whistleblower'
  if (isBribeKept(verdicts)) return 'corrupt'
  if (getPublicMood(publicMorale) === 'loved') return 'guardian'
  return 'employee'
}

export function getCampaignEnding(verdicts: StoryVerdicts, publicMorale: number): CampaignEnding {
  const ending = endingsData[resolveEnding(verdicts, publicMorale)]
  const { variant, newspaper } = ending
  if (!variant || !isMet(variant.requires, verdicts)) return ending
  return { ...ending, epilogue: variant.epilogue, newspaper: { ...newspaper, body: variant.body } }
}
