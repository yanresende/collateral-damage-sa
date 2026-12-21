import { deskNotes } from '../data'
import type { ClaimCase, DeskNote, FamilyChoice, GameDay, NoteAnswer, NoteIncome, StoryVerdicts } from '../types/game'
import { getMinutesAfterOpening } from './shift'
import { isMet } from './story'

/** The notes of the day that fit the story so far. */
const getDayNotes = (day: GameDay, verdicts: StoryVerdicts): DeskNote[] =>
  deskNotes
    .filter((note) => note.day === day && isMet(note.requires, verdicts))
    .map(({ extraLines = [], ...note }) => ({
      ...note,
      lines: [...note.lines, ...extraLines.filter(({ requires }) => isMet(requires, verdicts)).map(({ text }) => text)],
    }))

/** The notes that have landed by `clock`, in minutes after opening, with these clients already called. */
export const getLandedNotes = (
  day: GameDay,
  verdicts: StoryVerdicts,
  clock: number,
  called: ClaimCase[] = [],
): DeskNote[] =>
  getDayNotes(day, verdicts).filter(
    ({ at, broughtBy }) =>
      (!at || clock >= getMinutesAfterOpening(at)) && (!broughtBy || called.some(({ id }) => id === broughtBy)),
  )

/** At closing, a note left unanswered answers itself. */
export function settleNotes(day: GameDay, verdicts: StoryVerdicts): StoryVerdicts {
  const unanswered = getDayNotes(day, verdicts).flatMap(({ caseId, choice }) =>
    choice && !verdicts[caseId] ? [[caseId, choice.unanswered] as const] : [],
  )
  return { ...verdicts, ...Object.fromEntries(unanswered) }
}

/** The answers given today, by note. */
const getAnswers = (day: GameDay, verdicts: StoryVerdicts): [string, NoteAnswer][] =>
  getDayNotes(day, verdicts).flatMap(({ caseId, choice }) => {
    const answer = verdicts[caseId]
    return choice && (answer === 'approved' || answer === 'denied') ? [[caseId, choice[answer]] as [string, NoteAnswer]] : []
  })

/** What the answers given today pay at closing. */
export const getNoteIncome = (day: GameDay, verdicts: StoryVerdicts): NoteIncome[] =>
  getAnswers(day, verdicts).flatMap(([, { income }]) => income ?? [])

/** The answers given today that the family will remember. */
export const getHomeAnswers = (day: GameDay, verdicts: StoryVerdicts): Record<string, FamilyChoice> =>
  Object.fromEntries(getAnswers(day, verdicts).flatMap(([caseId, { home }]) => (home ? [[caseId, home]] : [])))
