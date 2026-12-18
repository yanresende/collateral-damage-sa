import { calendarText } from '../data'
import type { StoryVerdicts } from '../types/game'

/**
 * What sets a branch apart: for each other branch, its stamp on the first story case where
 * the two differ. Null when nothing does, as with a branch that only changed drawn clients.
 */
export function getBranchLabel(verdicts: StoryVerdicts, others: StoryVerdicts[]): string | null {
  const labels = new Set<string>()
  for (const other of others) {
    const caseId = Object.keys(calendarText.branchLabels).find(
      (id) => verdicts[id] && other[id] && verdicts[id] !== other[id],
    )
    const label = caseId && calendarText.branchLabels[caseId][verdicts[caseId]]
    if (label) labels.add(label)
  }
  return labels.size > 0 ? [...labels].join(' · ') : null
}
