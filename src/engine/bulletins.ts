import { bulletinsData, rules, shiftConfig } from '../data'
import type { Bulletin, GameDay, MapRecord, Rule, ScheduledBulletin } from '../types/game'
import { createRng, deal, pick, randomInt } from './rng'
import { getActiveRules } from './rules'
import { getMinutesAfterOpening } from './shift'

/** Minutes between the possible times of a bulletin. */
const TIME_STEP = 5

export function getBulletin(id: string): Bulletin {
  const bulletin = bulletinsData.bulletins.find((candidate) => candidate.id === id)
  if (!bulletin) throw new Error(`Unknown bulletin: ${id}`)
  return bulletin
}

/** The bulletin of the day, if any, drawn with its time. */
export function scheduleBulletin(day: GameDay, seed: number): ScheduledBulletin | null {
  const { fromDay, from, to } = shiftConfig.bulletin
  const pool = bulletinsData.bulletins.filter(({ days }) => days.includes(day))
  if (day < fromDay || pool.length === 0) return null
  const rng = createRng(seed * 31 + day)
  const first = getMinutesAfterOpening(from) / TIME_STEP
  const last = getMinutesAfterOpening(to) / TIME_STEP
  const { id, at } = pick(rng, pool)
  return { id, at: at ? getMinutesAfterOpening(at) : randomInt(rng, first, last) * TIME_STEP }
}

/** Records the story puts on the map until a bulletin erases them. */
export function getRecordsBeforeBulletin(scheduled: ScheduledBulletin | null, clock: number): MapRecord[] {
  if (!scheduled || getAiredBulletin(scheduled, clock)) return []
  const { effect } = getBulletin(scheduled.id)
  return effect.type === 'erase_record' ? [effect.record] : []
}

/** The bulletin that has aired by `clock`. */
export function getAiredBulletin(scheduled: ScheduledBulletin | null, clock: number) {
  return scheduled && clock >= scheduled.at ? getBulletin(scheduled.id) : null
}

/** The headline on the TV crawl while the client in this place of the run is served. */
export const getTickerLine = (seed: number, order: number): string =>
  deal(bulletinsData.ticker, seed + 13, order)

export type PageStatus = 'normal' | 'updated' | 'suspended'

/** The pages of the manual: the rules in force, and the one the bulletin suspended. */
export function getManualPages(
  day: GameDay,
  bulletin: Bulletin | null,
): { rule: Rule; status: PageStatus }[] {
  const effect = bulletin?.effect
  const base = getActiveRules(day)
  const pages = base.map((rule) => {
    if (effect?.type === 'suspend_rule' && effect.ruleId === rule.id) {
      return { rule, status: 'suspended' as const }
    }
    if (effect?.type === 'replace_rule' && effect.rule.id === rule.id) {
      return { rule: effect.rule, status: 'updated' as const }
    }
    return { rule, status: 'normal' as const }
  })
  return effect?.type === 'add_rule' ? [...pages, { rule: effect.rule, status: 'updated' }] : pages
}

/** Codes of the base rules, to tell a rule the bulletin made. */
export const isBulletinRule = (rule: Rule) => !rules.some(({ id }) => id === rule.id)
