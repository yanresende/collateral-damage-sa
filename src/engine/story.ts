import { conspiracy, drawerSearch, economy, grudge, lastDay, supers, trust } from '../data'
import type { ClaimCase, GameDay, StoryCondition, StoryRequirement, StoryVerdicts, Super, Verdict } from '../types/game'
import { getZeMonth } from './lastDay'

const isStamped = ({ caseId, verdicts: accepted }: StoryCondition, verdicts: StoryVerdicts) =>
  accepted.includes(verdicts[caseId])

/** Whether the reporter saw enough signs that she can count on the inspector. */
export const isTrusted = (verdicts: StoryVerdicts): boolean =>
  trust.signs.filter(({ anyOf }) => anyOf.some((sign) => isStamped(sign, verdicts))).length >= trust.needed

/** Clues of the real-estate scheme that the inspector knows and kept. */
export const countClues = (verdicts: StoryVerdicts): number =>
  conspiracy.clues.filter(({ anyOf }) => anyOf.some((clue) => isStamped(clue, verdicts))).length

/** What the final sheet says about it. */
export const getConspiracyLabel = (verdicts: StoryVerdicts): string => {
  const count = countClues(verdicts)
  return conspiracy.levels.filter(({ from }) => count >= from).at(-1)?.label ?? ''
}

/** Answers that no stamp gives alone: they sum up several of them. */
const SUMMARIES: Record<string, (verdicts: StoryVerdicts) => Verdict | undefined> = {
  [trust.caseId]: (verdicts) => (isTrusted(verdicts) ? 'approved' : 'denied'),
  [lastDay.ze.caseId]: getZeMonth,
  [grudge.caseId]: (verdicts) => grudge.visits.map((caseId) => verdicts[caseId]).find(Boolean),
  [drawerSearch.caseId]: (verdicts) => (isPaperFound(verdicts) ? 'approved' : 'denied'),
  [conspiracy.caseId]: (verdicts) => (countClues(verdicts) >= conspiracy.suspicionFrom ? 'approved' : 'denied'),
}

/** Whether the audit that opens the drawers happens, and finds a paper the inspector kept. */
function isPaperFound(verdicts: StoryVerdicts): boolean {
  const isAudited = economy.audits.some(({ day, requires }) => day === drawerSearch.day && isMet(requires, verdicts))
  return isAudited && drawerSearch.papers.some((paper) => isStamped(paper, verdicts))
}

export function isMet(required: StoryRequirement | undefined, verdicts: StoryVerdicts): boolean {
  return [required ?? []].flat().every((condition) => {
    if (!(condition.caseId in SUMMARIES)) return isStamped(condition, verdicts)
    const summary = SUMMARIES[condition.caseId](verdicts)
    return summary !== undefined && condition.verdicts.includes(summary)
  })
}

/** The visit as the story shaped it: the client remembers the last stamp. */
export function applyVariant(claimCase: ClaimCase, verdicts: StoryVerdicts): ClaimCase {
  const { variants = [], extraStatements = [], absence, ...base } = claimCase
  const extra = extraStatements.filter(({ requires }) => isMet(requires, verdicts)).map(({ text }) => text)
  const plain = {
    ...base,
    ...(absence && isMet(absence.requires, verdicts) && { absence }),
    dialogue: { ...base.dialogue, statements: [...base.dialogue.statements, ...extra] },
  }
  const variant = variants.find(({ requires }) => isMet(requires, verdicts))
  if (!variant) return plain
  const { claimant, form, polaroid, dialogue } = plain
  const { greeting, statement, claimedAmount = form.claimedAmount, portraitId = claimant.portraitId, hotspot, props } = variant
  return {
    ...plain,
    claimant: { ...claimant, portraitId },
    form: { ...form, claimedAmount, ...(form.idCard && { idCard: { ...form.idCard, portraitId } }) },
    polaroid: polaroid && {
      ...polaroid,
      ...(hotspot && { hotspots: [...polaroid.hotspots, hotspot] }),
      ...(props && { props }),
    },
    dialogue: { ...dialogue, greeting, statements: [statement, ...dialogue.statements] },
  }
}

/** Supers in the catalog today. Day 1 has no catalog, but its forms already name the first ones. */
export function getKnownSupers(day: GameDay, verdicts: StoryVerdicts): Super[] {
  return supers.filter(
    ({ unlockDay, requires }) => unlockDay <= Math.max(day, 2) && isMet(requires, verdicts),
  )
}
