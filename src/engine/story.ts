import { supers, trust } from '../data'
import type { ClaimCase, GameDay, StoryCondition, StoryRequirement, StoryVerdicts, Super } from '../types/game'

const isStamped = ({ caseId, verdicts: accepted }: StoryCondition, verdicts: StoryVerdicts) =>
  accepted.includes(verdicts[caseId])

/** Whether the reporter saw enough signs that she can count on the inspector. */
export const isTrusted = (verdicts: StoryVerdicts): boolean =>
  trust.signs.filter(({ anyOf }) => anyOf.some((sign) => isStamped(sign, verdicts))).length >= trust.needed

export function isMet(required: StoryRequirement | undefined, verdicts: StoryVerdicts): boolean {
  return [required ?? []].flat().every((condition) =>
    condition.caseId === trust.caseId
      ? condition.verdicts.includes(isTrusted(verdicts) ? 'approved' : 'denied')
      : isStamped(condition, verdicts),
  )
}

/** The visit as the story shaped it: the client remembers the last stamp. */
export function applyVariant(claimCase: ClaimCase, verdicts: StoryVerdicts): ClaimCase {
  const { variants = [], extraStatements = [], ...base } = claimCase
  const extra = extraStatements.filter(({ requires }) => isMet(requires, verdicts)).map(({ text }) => text)
  const plain = {
    ...base,
    dialogue: { ...base.dialogue, statements: [...base.dialogue.statements, ...extra] },
  }
  const variant = variants.find(({ requires }) => isMet(requires, verdicts))
  if (!variant) return plain
  const { claimant, form, polaroid, dialogue } = plain
  const { greeting, statement, claimedAmount = form.claimedAmount, portraitId = claimant.portraitId, hotspot } = variant
  return {
    ...plain,
    claimant: { ...claimant, portraitId },
    form: { ...form, claimedAmount, ...(form.idCard && { idCard: { ...form.idCard, portraitId } }) },
    polaroid: polaroid && hotspot ? { ...polaroid, hotspots: [...polaroid.hotspots, hotspot] } : polaroid,
    dialogue: { ...dialogue, greeting, statements: [statement, ...dialogue.statements] },
  }
}

/** Supers in the catalog today. Day 1 has no catalog, but its forms already name the first ones. */
export function getKnownSupers(day: GameDay, verdicts: StoryVerdicts): Super[] {
  return supers.filter(
    ({ unlockDay, requires }) => unlockDay <= Math.max(day, 2) && isMet(requires, verdicts),
  )
}
