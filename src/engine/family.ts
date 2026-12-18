import { familyData } from '../data'
import type {
  Expense,
  FamilyChoice,
  FamilyDrawing,
  FamilyMood,
  FamilyRequest,
  HomeNote,
} from '../types/game'

export type FamilyChoices = Record<string, FamilyChoice>

/** Who signs the news from home. */
const HOME = 'Mãe'

const DRAWINGS: Record<FamilyMood, FamilyDrawing> = { warm: 'cape', mixed: 'desk', cold: 'rain' }

export const getFamilyRequests = (day: number): FamilyRequest[] =>
  familyData.requests.filter((request) => request.day === day)

export const isFamilyRequest = (id: string): boolean =>
  familyData.requests.some((request) => request.id === id)

/** A request from home is an optional bill, charged on its day only. */
export const toExpense = ({ id, label, amount, day }: FamilyRequest): Expense => ({
  id,
  label,
  amount,
  everyDays: 1,
  onDay: day,
  isOptional: true,
})

/** What the closing of the day settled at home. */
export function recordChoices(
  choices: FamilyChoices,
  day: number,
  skippedIds: string[],
): FamilyChoices {
  const today = getFamilyRequests(day)
  if (today.length === 0) return choices
  return {
    ...choices,
    ...Object.fromEntries(
      today.map(({ id }) => [id, skippedIds.includes(id) ? 'refused' : 'paid'] as const),
    ),
  }
}

/** Refusing nothing keeps them warm; refusing more than paying makes them stop waiting. */
export function getFamilyMood(choices: FamilyChoices): FamilyMood {
  const all = Object.values(choices)
  const refused = all.filter((choice) => choice === 'refused').length
  if (refused === 0) return 'warm'
  return refused > all.length - refused ? 'cold' : 'mixed'
}

export const getDrawing = (choices: FamilyChoices): FamilyDrawing =>
  DRAWINGS[getFamilyMood(choices)]

/** The answers to the requests of a day, as they come home the morning after. */
export const getReplies = (day: number, choices: FamilyChoices): HomeNote[] =>
  getFamilyRequests(day).flatMap(({ id, replies }) =>
    choices[id] ? [{ from: HOME, text: replies[choices[id]] }] : [],
  )

/** The notes on the table on the morning of this day. */
export const getHomeNotes = (day: number, choices: FamilyChoices): HomeNote[] => [
  ...(familyData.mornings[day] ?? []),
  ...getReplies(day - 1, choices),
]
