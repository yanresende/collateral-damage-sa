import { briefings, economy, fixedCases } from '../data'
import type {
  CaseResult,
  Claimant,
  DayBriefing,
  DayReport,
  GameDay,
  NewsStory,
} from '../types/game'

export interface PrintedStory extends NewsStory {
  /** Pictured when the story is about one of yesterday's clients. */
  claimant?: Claimant
}

export function getDayBriefing(day: GameDay): DayBriefing {
  const briefing = briefings.days.find((candidate) => candidate.day === day)
  if (!briefing) throw new Error(`No briefing for day ${day}`)
  return briefing
}

/** Stories caused by the player's decisions. */
function getConsequences(results: CaseResult[]): PrintedStory[] {
  return results.flatMap(({ caseId, outcome }) =>
    outcome
      ? { ...outcome.newspaper, claimant: fixedCases.find(({ id }) => id === caseId)?.claimant }
      : [],
  )
}

export function getDayEdition(day: GameDay, previousResults: CaseResult[]): PrintedStory[] {
  return [...getConsequences(previousResults), ...getDayBriefing(day).stories]
}

/** Printed the morning after the last day. */
export function getFinalEdition(
  previousResults: CaseResult[],
  reports: DayReport[],
): PrintedStory[] {
  const { homeInsured, homeUninsured } = briefings.epilogue
  const isHomeInsured = economy.expenses
    .filter(({ isOptional }) => isOptional)
    .every(({ id }) =>
      reports.some(({ paidExpenses }) => paidExpenses.some((paid) => paid.id === id)),
    )
  return [...getConsequences(previousResults), isHomeInsured ? homeInsured : homeUninsured]
}
