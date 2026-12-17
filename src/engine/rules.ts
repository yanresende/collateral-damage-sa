import { rules, supers } from '../data'
import type { CaseResult, ClaimCase, Decision, GameDay, Rule, Verdict } from '../types/game'

/** The parts of a case the manual looks at. */
export type InspectedCase = Pick<ClaimCase, 'form' | 'polaroid' | 'mapRecord'>

/** Rules accumulate: every rule introduced up to `day` applies. */
export function getActiveRules(day: GameDay): Rule[] {
  return rules.filter((rule) => rule.activeFromDay <= day)
}

export function isRuleViolated(rule: Rule, { form, polaroid, mapRecord }: InspectedCase): boolean {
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
          !claimedSuper?.visualSignatures.some(({ id }) => id === matchesSignatureId),
      )
    case 'incident_must_match':
      return (
        mapRecord?.superId !== form.claimedSuperId ||
        mapRecord.incident.district !== form.incident.district ||
        mapRecord.incident.address !== form.incident.address ||
        mapRecord.incident.date !== form.incident.date ||
        mapRecord.incident.time !== form.incident.time
      )
    case 'damage_exclusion':
      return (
        claimedSuper?.damageType === condition.damageType &&
        form.claimedAmount < condition.belowAmount
      )
    case 'affiliation_exclusion':
      return claimedSuper?.affiliation === condition.affiliation
  }
}

export function findViolatedRules(inspected: InspectedCase, day: GameDay): Rule[] {
  return getActiveRules(day).filter((rule) => isRuleViolated(rule, inspected))
}

/** Fraud outranks denial; with no violation the claim must be approved. */
export function getExpectedVerdict(violatedRules: Rule[]): Verdict {
  if (violatedRules.some((rule) => rule.verdictOnViolation === 'fraud')) return 'fraud'
  return violatedRules.length > 0 ? 'denied' : 'approved'
}

/** Correct means "by the manual", which may not be the fair decision. */
export function evaluateDecision(claimCase: ClaimCase, decision: Decision): CaseResult {
  const isCorrect =
    decision.verdict === claimCase.expectedVerdict &&
    (decision.verdict !== 'denied' || claimCase.violatedRuleIds.includes(decision.citedRuleId))

  return {
    caseId: claimCase.id,
    decision,
    isCorrect,
    outcome: claimCase.outcomes[decision.verdict] ?? null,
  }
}
