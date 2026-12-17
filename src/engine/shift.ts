import type { CaseResult } from '../types/game'

const SHIFT_START_MINUTES = 9 * 60
const SHIFT_LENGTH_MINUTES = 8 * 60

/** Decorative clock: 09:00 for the first client, reaching 17:00 after the last. */
export function getShiftTime(servedClients: number, totalClients: number): string {
  const progress = totalClients > 0 ? servedClients / totalClients : 0
  const minutes = SHIFT_START_MINUTES + Math.floor(SHIFT_LENGTH_MINUTES * progress)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

/** Share of correct decisions today (0-100), or null before the first one. */
export function getEfficiency(results: CaseResult[]): number | null {
  if (results.length === 0) return null
  return Math.round((results.filter(({ isCorrect }) => isCorrect).length / results.length) * 100)
}
