import { manualGuide } from '../data'
import type { Bulletin, GameDay, ManualEntry, Rule, StoryVerdicts, Super } from '../types/game'
import { getActiveRules } from './rules'
import { getKnownSupers } from './story'

export type SearchResult = { kind: 'rule'; rule: ManualEntry } | { kind: 'super'; entry: Super }

/** Shorter queries would match almost everything. */
export const MIN_QUERY_LENGTH = 2

const AFFILIATION_WORDS: Record<Super['affiliation'], string> = {
  vanguard: 'a vanguarda',
  syndicate: 'sindicato da fissura',
  independent: 'independente',
}

const DAMAGE_WORDS: Record<Super['damageType'], string> = {
  laser: 'raio laser',
  ice: 'gelo',
  web: 'teia',
  mechanical: 'serra',
  impact: 'soco impacto',
  fire: 'fogo chama',
  branding: 'solda',
  ectoplasm: 'ectoplasma uv',
  mimic: 'mimico prisma disfarce',
  aging: 'ferrugem tempo envelhecimento cronos',
  radiation: 'radiacao verde isotopo uv',
  seismic: 'terremoto rachadura desabamento',
  electric: 'raio eletrico choque queimadura fios voltagem',
  phoenix: 'fogo chama laranja fuligem penas fenix',
  shadow: 'sombra vidro cacos furto recorte',
  acid: 'acido corrosao verde derretido furo'
}

/** Lower case and no accents, so that "titã" and "TITA" are the same. */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

function isExcludedBy({ condition }: Rule, entry: Super): boolean {
  if (condition.type === 'damage_exclusion') return condition.damageType === entry.damageType
  if (condition.type === 'affiliation_exclusion') return condition.affiliation === entry.affiliation
  if (condition.type === 'super_exclusion') return condition.superId === entry.id
  return false
}

/** Looks every word up in today's manual and catalog. A super brings along the clause that excludes it. */
export function search(
  query: string,
  day: GameDay,
  verdicts: StoryVerdicts = {},
  bulletin: Bulletin | null = null,
): SearchResult[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (words.join('').length < MIN_QUERY_LENGTH) return []
  const matches = (...texts: string[]) => {
    const text = normalize(texts.join(' '))
    return words.every((word) => text.includes(word))
  }

  // The notes of the catalog stay out: they mostly name what a super does not do.
  const entries = getKnownSupers(day, verdicts).filter((entry) =>
    matches(
      entry.name,
      entry.alignment === 'hero' ? 'herói' : 'vilão',
      AFFILIATION_WORDS[entry.affiliation],
      DAMAGE_WORDS[entry.damageType],
      entry.tagline,
      ...entry.visualSignatures.map(({ description }) => description),
    ),
  )
  const rules = getActiveRules(day, bulletin)
  const direct: ManualEntry[] = [manualGuide, ...rules].filter((rule) =>
    matches(rule.code, rule.title, rule.text, rule.howToCheck),
  )
  const related = rules.filter(
    (rule) => !direct.includes(rule) && entries.some((entry) => isExcludedBy(rule, entry)),
  )
  return [
    ...direct.map((rule): SearchResult => ({ kind: 'rule', rule })),
    ...entries.map((entry): SearchResult => ({ kind: 'super', entry })),
    ...related.map((rule): SearchResult => ({ kind: 'rule', rule })),
  ]
}
