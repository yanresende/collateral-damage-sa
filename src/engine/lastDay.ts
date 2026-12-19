import { lastDay } from '../data'
import type { StoryVerdicts, StreetPerson, Verdict } from '../types/game'

/**
 * How the month treated Seu Zé, as one stamp: `approved` when most of it helped him, `denied`
 * when he was turned away almost every time, `settlement` in between.
 */
export function getZeMonth(verdicts: StoryVerdicts): Verdict {
  const { visits, worth, helpedFrom, goneUpTo } = lastDay.ze
  const stamps = visits.flatMap((caseId) => verdicts[caseId] ?? [])
  if (stamps.length === 0) return 'settlement'
  const help = stamps.reduce((total, verdict) => total + worth[verdict], 0) / stamps.length
  if (help >= helpedFrom) return 'approved'
  return help <= goneUpTo ? 'denied' : 'settlement'
}

/** Who comes to the street on the last night: paid at least once, and not arrested the last time. */
export const getLastNight = (verdicts: StoryVerdicts): StreetPerson[] =>
  lastDay.street.people.filter(({ visits }) => {
    const stamps = visits.flatMap((caseId) => verdicts[caseId] ?? [])
    return stamps.some((verdict) => lastDay.ze.worth[verdict] > 0) && stamps.at(-1) !== 'fraud'
  })
