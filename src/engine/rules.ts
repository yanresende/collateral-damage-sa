import { caseTemplates, rules, supers } from '../data'
import { getMissedSlip } from './testimony'
import type { Bulletin, CaseResult, ClaimCase, Decision, GameDay, Rule, Verdict } from '../types/game'

/** The parts of a case the manual looks at. */
export type InspectedCase = Pick<ClaimCase, 'claimant' | 'form' | 'polaroid' | 'mapRecord'>

/** The rules after a TV bulletin. */
export function applyBulletin(active: Rule[], bulletin: Bulletin | null): Rule[] {
  const effect = bulletin?.effect
  switch (effect?.type) {
    case 'add_rule':
      return [...active, effect.rule]
    case 'suspend_rule':
      return active.filter(({ id }) => id !== effect.ruleId)
    case 'replace_rule':
      return active.map((rule) => (rule.id === effect.rule.id ? effect.rule : rule))
    default:
      return active
  }
}

/** Rules accumulate: every rule active on `day` applies, as changed by the bulletin. */
export function getActiveRules(day: GameDay, bulletin: Bulletin | null = null): Rule[] {
  return applyBulletin(
    rules.filter(
      (rule) =>
        rule.activeFromDay <= day && (rule.activeToDay === undefined || day <= rule.activeToDay),
    ),
    bulletin,
  )
}

export function isRuleViolated(rule: Rule, { claimant, form, polaroid, mapRecord }: InspectedCase): boolean {
  const { condition } = rule
  const claimedSuper = supers.find(({ id }) => id === form.claimedSuperId)

  switch (condition.type) {
    case 'signature_required':
      return !form.isSigned
    case 'max_amount':
      return form.claimedAmount > condition.limit
    case 'evidence_must_match':
      return (polaroid?.hotspots ?? []).some(
        ({ matchesSignatureId }) =>
          matchesSignatureId !== null &&
          !claimedSuper?.visualSignatures.some(({ id }) => id === matchesSignatureId),
      )
    case 'evidence_forged':
      return (polaroid?.hotspots ?? []).some(({ matchesSignatureId }) => matchesSignatureId === null)
    case 'incident_must_match':
      return isOffTheMap({ form, mapRecord })
    case 'damage_exclusion':
      return (
        claimedSuper?.damageType === condition.damageType &&
        form.claimedAmount < condition.belowAmount
      )
    case 'affiliation_exclusion':
      return claimedSuper?.affiliation === condition.affiliation
    case 'super_exclusion':
      return form.claimedSuperId === condition.superId
    case 'villain_policy': {
      const policy = form.villainPolicy
      return Boolean(policy && (policy.isCrime || !policy.declaredItems.includes(policy.item)))
    }
    case 'settlement_band':
      return form.claimedAmount > condition.aboveAmount && form.claimedAmount <= condition.maxAmount
    case 'police_report_must_match':
      return Boolean(form.policeReport && !form.policeReport.isValid)
    case 'identity_must_match':
      return Boolean(
        form.idCard &&
          (form.idCard.name !== claimant.name || form.idCard.portraitId !== claimant.portraitId),
      )
    case 'price_table_limit': {
      if (form.claimedAmount > condition.maxLimit) return false
      const subject = [...caseTemplates.subjects, ...caseTemplates.villains.subjects].find(
        ({ id }) => id === polaroid?.subjectId,
      )
      return Boolean(subject && form.claimedAmount > subject.maxAmount)
    }
    case 'no_duplicate_claim':
      return Boolean(form.alreadyPaid)
    case 'district_exclusion':
      return form.incident.district === condition.district
    case 'absurd_clause':
      return Boolean(form.absurdFlag)
    case 'unrecorded_super': {
      const hotspots = polaroid?.hotspots ?? []
      const isGenuine =
        hotspots.length > 0 &&
        hotspots.every(({ matchesSignatureId }) =>
          claimedSuper?.visualSignatures.some(({ id }) => id === matchesSignatureId),
        )
      return form.claimedSuperId === condition.superId && isGenuine && isOffTheMap({ form, mapRecord })
    }
  }
}

/** Nothing on the map at the place and time of the form. */
function isOffTheMap({ form, mapRecord }: Pick<InspectedCase, 'form' | 'mapRecord'>): boolean {
  return (
    mapRecord?.incident.district !== form.incident.district ||
    mapRecord.incident.address !== form.incident.address ||
    mapRecord.incident.date !== form.incident.date ||
    mapRecord.incident.time !== form.incident.time
  )
}

export function findViolatedRules(
  inspected: InspectedCase,
  day: GameDay,
  bulletin: Bulletin | null = null,
): Rule[] {
  const broken = getActiveRules(day, bulletin).filter((rule) => isRuleViolated(rule, inspected))
  const replaced = broken.flatMap(({ replaces = [] }) => replaces)
  const violated = broken.filter(({ id }) => !replaced.includes(id))
  // The settlement is only for covered claims: whatever another clause bars is not settled.
  const barring = violated.filter(({ verdictOnViolation }) => verdictOnViolation !== 'settlement')
  return barring.length > 0 ? barring : violated
}

/** Judges a case again by the rules in force when its client was called. */
export function reviewCase(claimCase: ClaimCase, bulletin: Bulletin | null): ClaimCase {
  if (!bulletin) return claimCase
  const violated = findViolatedRules(claimCase, claimCase.day, bulletin)
  return {
    ...claimCase,
    violatedRuleIds: violated.map(({ id }) => id),
    expectedVerdict: getExpectedVerdict(violated),
  }
}

/** Fraud outranks denial, which outranks settlement; with no violation the claim must be approved. */
export function getExpectedVerdict(violatedRules: Rule[]): Verdict {
  if (violatedRules.some((rule) => rule.verdictOnViolation === 'fraud')) return 'fraud'
  if (violatedRules.some((rule) => rule.verdictOnViolation === 'denied')) return 'denied'
  if (violatedRules.some((rule) => rule.verdictOnViolation === 'settlement')) return 'settlement'
  return 'approved'
}

/**
 * Correct means "by the manual", which may not be the fair decision. `contested` are the places
 * in the testimony the player contested.
 */
export function evaluateDecision(
  claimCase: ClaimCase,
  decision: Decision,
  contested: number[] = [],
): CaseResult {
  const isByTheManual =
    decision.verdict === claimCase.expectedVerdict &&
    (decision.verdict !== 'denied' || claimCase.violatedRuleIds.includes(decision.citedRuleId))

  const missedSlip = getMissedSlip(claimCase, decision, contested)

  return {
    caseId: claimCase.id,
    decision,
    isCorrect: isByTheManual && !missedSlip,
    ...(isByTheManual && missedSlip && { missedSlip }),
    outcome: claimCase.outcomes[decision.verdict] ?? null,
  }
}
