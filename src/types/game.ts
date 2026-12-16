/** Days covered by the MVP vertical slice. */
export type GameDay = 1 | 2 | 3

export type Verdict = 'approved' | 'denied' | 'fraud'

export type DamageType = 'laser' | 'ice' | 'web' | 'mechanical'

// --- Supers (heroes.json) ---

/** A Vanguarda, Sindicato da Fissura, or no team. */
export type Affiliation = 'vanguard' | 'syndicate' | 'independent'

export interface VisualSignature {
  id: string
  /** Player-facing catalog text. */
  description: string
}

/** A catalog entry. Covers both heroes and villains. */
export interface Super {
  id: string
  name: string
  alignment: 'hero' | 'villain'
  affiliation: Affiliation
  tagline: string
  damageType: DamageType
  /** Marks this super's damage always leaves; compared against Polaroids. */
  visualSignatures: VisualSignature[]
  catalogNote: string
  portraitId: string
  unlockDay: GameDay
}

// --- Rules (rules.json) ---

export type RuleCondition =
  /** Violated when the form is unsigned. */
  | { type: 'signature_required' }
  /** Violated when the claimed amount is strictly above `limit`. */
  | { type: 'max_amount'; limit: number }
  /** Violated when the photo contradicts the claimed super's signatures. */
  | { type: 'evidence_must_match' }
  /** Violated by this damage type when the amount is strictly below `belowAmount`. */
  | { type: 'damage_exclusion'; damageType: DamageType; belowAmount: number }

export interface Rule {
  id: string
  /** Code printed in the manual, e.g. "4-B". */
  code: string
  title: string
  text: string
  /** Rules accumulate: active on this day and every later one. */
  activeFromDay: GameDay
  condition: RuleCondition
  verdictOnViolation: Exclude<Verdict, 'approved'>
}

// --- Cases (fixedCases.json) ---

export interface Claimant {
  name: string
  occupation: string
  portraitId: string
}

export interface Incident {
  /** ISO date, YYYY-MM-DD. */
  date: string
  /** 24h time, HH:mm. */
  time: string
  district: string
  address: string
}

export interface ClaimForm {
  policyNumber: string
  claimedAmount: number
  isSigned: boolean
  claimedSuperId: string
  incident: Incident
  description: string
}

/** A spot on the Polaroid revealed by the magnifier. */
export interface PhotoHotspot {
  id: string
  /** Center and radius, as a percentage (0-100) of the photo. */
  x: number
  y: number
  radius: number
  description: string
  /** Catalog signature this detail confirms, or null when it contradicts the claim. */
  matchesSignatureId: string | null
}

export interface Polaroid {
  imageId: string
  caption: string
  hotspots: PhotoHotspot[]
}

/** What the incident map shows for this case. */
export interface MapRecord {
  incident: Incident
  superIds: string[]
  note: string
}

export interface CaseDialogue {
  greeting: string
  /** Extra lines the claimant says while waiting. */
  statements: string[]
  /** Reaction to each stamp available on the case's day. */
  reactions: Partial<Record<Verdict, string>>
}

export interface CaseOutcome {
  newspaper: { headline: string; body: string }
  /** Set when this verdict pushes the claimant toward villainy. */
  villainOriginId: string | null
}

export interface FixedCase {
  id: string
  day: GameDay
  claimant: Claimant
  form: ClaimForm
  /** Null before the Polaroid unlocks (day 2). */
  polaroid: Polaroid | null
  /** Null before the map unlocks (day 3). */
  mapRecord: MapRecord | null
  dialogue: CaseDialogue
  /** Hidden from the player. */
  truth: {
    isLegitimate: boolean
    /** Null when no super caused the damage. */
    actualSuperId: string | null
  }
  /** Verdict the manual demands, which may not be the fair one. */
  expectedVerdict: Verdict
  violatedRuleIds: string[]
  isMoralDilemma: boolean
  outcomes: Partial<Record<Verdict, CaseOutcome>>
}
