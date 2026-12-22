import { inspectionLines, manualGuide, supers } from '../data'
import { formatMoney } from '../components/format'
import type { Challenge, ClaimCase, Rule, TestimonyFact } from '../types/game'
import { withArticle } from './testimony'

type Pair = [string, string]

/**
 * Things are named as in `data-inspect`. The ones with a colon carry what they show: a line of
 * the testimony, a clause, an entry of the catalog, a district or a paid policy.
 */
export const FACT_FIELDS: Record<TestimonyFact, string> = {
  date: 'form:when',
  time: 'form:when',
  district: 'form:place',
  address: 'form:place',
  super: 'form:super',
  amount: 'form:amount',
}

/** The pairs of things that expose a violated clause. */
function getPairs({ id, condition }: Rule, { form }: ClaimCase): Pair[] {
  /** The clause itself, next to what breaks it. */
  const clauseWith = (...items: string[]): Pair[] => items.map((item) => [`rule:${id}`, item])
  const catalog = `catalog:${form.claimedSuperId}`

  switch (condition.type) {
    case 'signature_required':
      return clauseWith('form:signature')
    case 'max_amount':
    case 'settlement_band':
      return clauseWith('form:amount')
    case 'evidence_must_match':
      // The map also shows who was really there.
      return [
        ['photo', 'form:super'],
        ['photo', 'form:account'],
        ['photo', catalog],
        [`map:${form.incident.district}`, 'form:super'],
        ...clauseWith('photo', 'form:super'),
      ]
    case 'evidence_forged':
      return [['photo', 'form:super'], ['photo', 'form:account'], ['photo', catalog], ...clauseWith('photo')]
    case 'incident_must_match': {
      const map = `map:${form.incident.district}`
      return [[map, 'form:place'], [map, 'form:when'], [map, 'form:super'], ...clauseWith(map)]
    }
    case 'damage_exclusion':
      return clauseWith('form:super', 'form:amount')
    case 'affiliation_exclusion':
    case 'super_exclusion':
      return clauseWith('form:super', catalog)
    case 'villain_policy':
      return form.villainPolicy?.isCrime
        ? clauseWith('form:activity')
        : [['policy', 'photo'], ...clauseWith('policy', 'photo')]
    case 'police_report_must_match':
      return [['phone', 'form:police'], ...clauseWith('phone', 'form:police')]
    case 'identity_must_match':
      return [['id', 'form:name'], ['id', 'face'], ...clauseWith('id')]
    case 'price_table_limit':
      return [['prices', 'form:amount'], ['prices', 'photo'], ...clauseWith('form:amount')]
    case 'no_duplicate_claim': {
      const record = `archive:${form.policyNumber}`
      return [[record, 'form:policy'], ...clauseWith(record)]
    }
    case 'district_exclusion':
      return clauseWith('form:place')
    case 'absurd_clause':
      return clauseWith('form:absurd')
    case 'unrecorded_super': {
      const map = `map:${form.incident.district}`
      return [[map, 'form:place'], [map, 'form:when'], ...clauseWith(map, catalog)]
    }
  }
}

function getLines({ condition }: Rule, { form }: ClaimCase) {
  if (condition.type !== 'villain_policy') return inspectionLines[condition.type]
  return inspectionLines[form.villainPolicy?.isCrime ? 'villain_crime' : 'undeclared_item']
}

/**
 * What the inspector says on finding that two things do not match, and what the client answers.
 * Null when nothing is wrong between them. `rules` are the ones in force for the client.
 */
export function findDiscrepancy(
  claimCase: ClaimCase,
  first: string,
  second: string,
  rules: Rule[],
): Challenge | null {
  const isPointedAt = ([a, b]: Pair) =>
    (a === first && b === second) || (a === second && b === first)
  const { form, dialogue, violatedRuleIds } = claimCase

  for (const [index, { isWrong, fact, challenge, reply }] of (dialogue.testimony ?? []).entries()) {
    const id = `line:${index}`
    const pairs: Pair[] = [FACT_FIELDS[fact], `rule:${manualGuide.id}`].map((item) => [id, item])
    if (isWrong && pairs.some(isPointedAt)) return { id, question: challenge, reply }
  }

  const rule = rules.find(
    (candidate) =>
      violatedRuleIds.includes(candidate.id) && getPairs(candidate, claimCase).some(isPointedAt),
  )
  if (!rule) return null
  const superName = withArticle(supers.find(({ id }) => id === form.claimedSuperId)?.name ?? '')
  const { question, replies } = getLines(rule, claimCase)
  const choice = [...claimCase.id].reduce((sum, char) => sum + char.charCodeAt(0), form.claimedAmount)
  return {
    id: rule.id,
    question: question
      // In Portuguese, "de o" and "de a" become one word.
      .replace('de {super}', `d${superName}`)
      .replace('{super}', superName)
      .replace('{amount}', formatMoney(form.claimedAmount)),
    reply: replies[choice % replies.length],
  }
}

/** The places in the testimony that were already cleared up. */
export const getContested = (challenges: Challenge[]): number[] =>
  challenges.flatMap(({ id }) => (id.startsWith('line:') ? [Number(id.slice(5))] : []))
