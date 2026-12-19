import { briefings, economy, fixedCases, moraleConfig, pressData } from '../data'
import type {
  BriefingStory,
  CaseResult,
  Claimant,
  DayBriefing,
  DayReport,
  GameDay,
  NewsStory,
  PublicMood,
  StoryVerdicts,
} from '../types/game'
import { deal } from './rng'
import { isMet } from './story'

/** What fits on the front page. */
const MAX_STORIES = 3

export interface PrintedStory extends NewsStory {
  /** Pictured when the story is about one of yesterday's clients. */
  claimant?: Claimant
}

export function getDayBriefing(day: GameDay): DayBriefing {
  const briefing = briefings.days.find((candidate) => candidate.day === day)
  if (!briefing) throw new Error(`No briefing for day ${day}`)
  return briefing
}

/** The paragraphs of the boss's memo that fit the story so far. */
export const getMemo = (day: GameDay, verdicts: StoryVerdicts = {}): string[] =>
  getDayBriefing(day).memo.flatMap((line) =>
    typeof line === 'string'
      ? [line]
      : isMet(line.requires, verdicts)
        ? [line.text]
        : [],
  )

/** Stories caused by the player's decisions. */
function getConsequences(results: CaseResult[]): PrintedStory[] {
  return results.flatMap(({ caseId, outcome }) =>
    outcome
      ? { ...outcome.newspaper, claimant: fixedCases.find(({ id }) => id === caseId)?.claimant }
      : [],
  )
}

/** The story as the player's decisions shaped it. */
function tellStory({ headline, body, variants = [] }: BriefingStory, verdicts: StoryVerdicts): NewsStory {
  const variant = variants.find(({ requires }) => isMet(requires, verdicts))
  return { headline: variant?.headline ?? headline, body: variant?.body ?? body }
}

export function getDayEdition(
  day: GameDay,
  previousResults: CaseResult[],
  mood: PublicMood = 'neutral',
  verdicts: StoryVerdicts = {},
): PrintedStory[] {
  const aboutInspector =
    mood === 'neutral' ? undefined : moraleConfig.stories.find((story) => story.day === day)?.[mood]
  const consequences = getConsequences(previousResults)
  const stories = getDayBriefing(day)
    .stories.filter(({ requires }) => isMet(requires, verdicts))
    .map((story) => tellStory(story, verdicts))
  const hasRoom = consequences.length + stories.length < MAX_STORIES
  return [...consequences, ...(aboutInspector && hasRoom ? [aboutInspector] : []), ...stories]
}

/** The note and the classified ad of the day, none repeated in a run. A full page has no room. */
export function getSmallPrint(day: GameDay, seed: number, stories: PrintedStory[]) {
  if (stories.length >= MAX_STORIES) return undefined
  return {
    note: deal(pressData.notes, seed + 3, day - 1),
    classified: deal(pressData.classifieds, seed + 5, day - 1),
  }
}

/** Printed the morning after the last day. */
export function getFinalEdition(
  previousResults: CaseResult[],
  reports: DayReport[],
  mood: PublicMood,
  verdicts: StoryVerdicts = {},
): PrintedStory[] {
  const { homeInsured, homeUninsured, newsstandClosed } = briefings.epilogue
  const isHomeInsured = economy.expenses
    .filter(({ isOptional }) => isOptional)
    .every(({ id }) =>
      reports.some(({ paidExpenses }) => paidExpenses.some((paid) => paid.id === id)),
    )
  return [
    ...(isMet(newsstandClosed.requires, verdicts)
      ? [tellStory(newsstandClosed, verdicts)]
      : getConsequences(previousResults).slice(-1)),
    moraleConfig.epilogue[mood],
    isHomeInsured ? homeInsured : homeUninsured,
  ]
}
