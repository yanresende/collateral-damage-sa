/** The gag of the street sign on one day. Its film is `rua/placa/dia_NN.png`. */
export interface StreetSign {
  day: GameDay
  /** What was tried this time, so that nobody breaks it. */
  fix: string
  /** Who broke it, and how. */
  broken: string
}

export type GameDay =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24
  | 25
  | 26
  | 27
  | 28
  | 29
  | 30

export type Verdict = 'approved' | 'denied' | 'fraud' | 'settlement'

export type SettlementRate = 30 | 40 | 50

export type DamageType =
  | 'laser'
  | 'ice'
  | 'web'
  | 'mechanical'
  | 'impact'
  | 'fire'
  /** What a denied client turned villain leaves behind. */
  | 'branding'
  /** Invisible to the naked eye; only visible under UV light. */
  | 'ectoplasm'
  /** O Mímico's shifting prismatic residue. */
  | 'mimic'
  /** Cronos's sudden aging and rusting effect. */
  | 'aging'
  /** Doutor Isótopo's green radiation (UV). */
  | 'radiation'
  /** Terremoto's ground fissures and collapse. */
  | 'seismic'
  /** Voltagem's lightning-shaped burns and fried wiring. */
  | 'electric'
  /** Fênix Urbana's orange wing flames and feather soot. */
  | 'phoenix'
  /** Mestra das Sombras's clean cuts and shards without impact. */
  | 'shadow'
  /** Ácido Vivo's green corrosion. */
  | 'acid'

// --- Story ---

/** How the player ruled on each fixed case so far, by case id. */
export type StoryVerdicts = Record<string, Verdict>

/** Content that only exists if a fixed case ended in one of these verdicts. */
export interface StoryCondition {
  caseId: string
  verdicts: Verdict[]
}

/** One condition, or several that must all be met. */
export type StoryRequirement = StoryCondition | StoryCondition[]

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
  requires?: StoryCondition
}

// --- Rules (rules.json) ---

export type RuleCondition =
  /** Violated when the form is unsigned. */
  | { type: 'signature_required' }
  /** Violated when the claimed amount is strictly above `limit`. */
  | { type: 'max_amount'; limit: number }
  /** Violated when the photo has the real mark of another super. */
  | { type: 'evidence_must_match' }
  /** Violated when the damage on the photo was staged. */
  | { type: 'evidence_forged' }
  /** Violated when the incident map has nothing at that place and time. */
  | { type: 'incident_must_match' }
  /** Violated by this damage type when the amount is strictly below `belowAmount`. */
  | { type: 'damage_exclusion'; damageType: DamageType; belowAmount: number }
  /** Violated by any super of this team, whatever the amount. */
  | { type: 'affiliation_exclusion'; affiliation: Affiliation }
  /** Violated by this one super, whatever the amount. */
  | { type: 'super_exclusion'; superId: string }
  /** Violated by a villain whose item is not declared, or who was hurt during a crime. */
  | { type: 'villain_policy' }
  /** Violated by a covered claim whose amount is strictly above `aboveAmount` and up to `maxAmount`. */
  | { type: 'settlement_band'; aboveAmount: number; maxAmount: number }
  /** Violated when a form lists a police report number that the precinct does not confirm. */
  | { type: 'police_report_must_match' }
  /** Violated when the attached ID card does not match the claimant at the booth. */
  | { type: 'identity_must_match' }
  /** Violated when the claimed amount exceeds the market ceiling for the photographed subject (up to `maxLimit`). */
  | { type: 'price_table_limit'; maxLimit: number }
  /** Violated when the policy already appears as paid in the paid-claims archive (12-A). */
  | { type: 'no_duplicate_claim' }
  /** Violated by any claim whose incident occurred in a declared warzone district (13-A). */
  | { type: 'district_exclusion'; district: string }
  /** Violated on day 26 when Sr. Vance's absurd queue-behavior flag is on the form (15-A). */
  | { type: 'absurd_clause' }
  /** Violated by the real damage of this super when the map has nothing at that place and time. */
  | { type: 'unrecorded_super'; superId: string }

export interface Rule {
  id: string
  /** Code printed in the manual, e.g. "4-B". */
  code: string
  title: string
  text: string
  /** Advice printed on the facing page of the manual. */
  howToCheck: string
  /** The violation in a few words, for the notes on the cork board. */
  summary: string
  /** Rules accumulate: active on this day and every later one (unless `activeToDay` caps it). */
  activeFromDay: GameDay
  /** Optional last day this rule applies (for one-day-only clauses like 15-A). */
  activeToDay?: GameDay
  condition: RuleCondition
  verdictOnViolation: Exclude<Verdict, 'approved'>
  /** Rules this one takes the place of when both are violated (3-B over 3-A). */
  replaces?: string[]
}

/** A page of the manual. The one about the testimony has no stamp of its own, so it is not a rule. */
export type ManualEntry = Pick<Rule, 'id' | 'code' | 'title' | 'text' | 'howToCheck'>

// --- Cases (fixedCases.json and the procedural generator) ---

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

/** What a villain declares: the policy stapled to the form, and what they were doing. */
export interface VillainPolicy {
  /** The items on the policy. */
  declaredItems: string[]
  /** The damaged item, as the caption of the photo names it. */
  item: string
  /** What the villain was doing, written on the form. */
  activity: string
  /** Hidden from the player, who judges it from `activity`. */
  isCrime: boolean
}

/** A police report (B.O.) cited on the form, checked by calling the precinct on the internal phone. */
export interface PoliceReport {
  number: string
  /** What the precinct clerk says when called. */
  clerkNote: string
  /** Hidden from the player: whether the precinct confirms this claimant's report. */
  isValid: boolean
}

/** ID card (RG) clipped to the form from day 15 on to verify the claimant's identity. */
export interface IdCard {
  rgNumber: string
  name: string
  occupation: string
  portraitId: string
}

/** A previous payout recorded in the archive for this policy (Seção 12-A). */
export interface ArchiveRecord {
  paidDate: string
  amount: number
}

export interface ClaimForm {
  policyNumber: string
  claimedAmount: number
  isSigned: boolean
  claimedSuperId: string
  incident: Incident
  description: string
  /** Only for villains, from the day the policy is checked. */
  villainPolicy?: VillainPolicy
  /** Police report number, from day 13 on when the internal phone unlocks. */
  policeReport?: PoliceReport
  /** Claimant's ID card, from day 15 on. */
  idCard?: IdCard
  /** Set when this exact claim was already paid before (shown in the Archive tool). */
  alreadyPaid?: ArchiveRecord
  /** One-day absurd queue-behavior observation stamped on day 26 (Seção 15-A). */
  absurdFlag?: string
  /** This same paper was stamped before: it still has the stamp given in this fixed case. */
  oldStampFrom?: string
}

/** How a clue is drawn (see `DAMAGE_MARKS`). */
export type DamageMarkId =
  | 'molten-cut'
  | 'red-glow'
  | 'melted-puddle'
  | 'torch-cut'
  | 'nail-polish'
  | 'box-cutter'
  | 'crystal-ice'
  | 'cracked-ice'
  | 'bubble-wrap'
  | 'ice-cubes'
  | 'water-puddle'
  | 'chemical-web'
  | 'cotton-web'
  | 'fused-web'
  | 'taped-web'
  | 'price-tag'
  | 'saw-cut'
  | 'giant-footprint'
  | 'chalk-footprint'
  | 'shallow-footprint'
  | 'hammer-dent'
  | 'pole-dent'
  | 'fist-dent'
  | 'cracked-ground'
  | 'mallet-dents'
  | 'boxing-glove'
  | 'drawn-cracks'
  | 'blue-flame'
  | 'blue-soot'
  | 'cellophane-flame'
  | 'camping-stove'
  | 'black-ash'
  | 'welded-denial'
  | 'tire-marks'
  | 'lipstick-denial'
  | 'letter-stencil'
  | 'barrow-track'
  | 'ectoplasm-glow'
  | 'ectoplasm-mist'
  | 'glow-paint'
  | 'glitter-dust'
  | 'mimic-shift'
  | 'mimic-prism'
  | 'paper-mask'
  | 'stage-paint'
  | 'rapid-rust'
  | 'time-dust'
  | 'spray-rust'
  | 'antique-tag'
  | 'radiation-glow'
  | 'hazard-ring'
  | 'lime-paint'
  | 'glow-stick'
  | 'quake-fissure'
  | 'rubble-pile'
  | 'painted-crack'
  | 'loose-bricks'
  | 'lightning-scorch'
  | 'fried-sparks'
  | 'drawn-bolt'
  | 'jumper-cable'
  | 'wing-flame'
  | 'feather-soot'
  | 'painted-flame'
  | 'bbq-charcoal'
  | 'lighter-burns'
  | 'shadow-cut'
  | 'glass-shards'
  | 'thrown-brick'
  | 'crowbar-dent'
  | 'smash-hole'
  | 'acid-corrosion'
  | 'acid-drip'
  | 'green-paint'
  | 'burst-battery'
  | 'pole-straight'
  | 'pole-leaning'
  | 'pole-tilted'
  | 'pole-bent'
  | 'pole-fallen'
  | 'valter-hand'
  | 'valter-foot'
  | 'valter-peek'
  | 'studio-lamp'
  | 'sticky-note'
  | 'striped-sheet'
  | 'styrofoam-ice'
  | 'ice-bag'
  | 'marker-writing'
  | 'paprika-rust'
  | 'paprika-jar'
  | 'zero-km-sticker'
  | 'plumb-line'

/** A spot on the Polaroid revealed by the magnifier. */
export interface PhotoHotspot {
  id: string
  /** Center and radius, as a percentage (0-100) of the photo. */
  x: number
  y: number
  radius: number
  description: string
  mark: DamageMarkId
  /**
   * Catalog signature this detail shows, or null when it is a sign of forgery.
   * A signature of a super other than the claimed one also contradicts the claim.
   */
  matchesSignatureId: string | null
  /** Only visible and inspectable when the UV scanner is on. */
  requiresUv?: boolean
}

export interface Polaroid {
  imageId: string
  /** What was photographed; picks the placeholder scene (see `ClaimSubject`). */
  subjectId: string
  caption: string
  /** Scenery behind the subject, which the lens does not describe. */
  props?: Pick<PhotoHotspot, 'mark' | 'x' | 'y'>[]
  /** Degrees the camera was turned. The marks stay where they are. */
  tilt?: number
  hotspots: PhotoHotspot[]
  /** A burn on the photo paper itself, away from the details. It hides, but proves nothing. */
  stain?: PhotoStain
}

/** Center and radius as a percentage of the photo, like a detail. */
export interface PhotoStain {
  x: number
  y: number
  radius: number
  description: string
}

/** An occurrence on the incident map. */
export interface MapRecord {
  incident: Incident
  superId: string
  note?: string
}

/** What a client may state about the form. */
export type TestimonyFact = 'date' | 'time' | 'district' | 'address' | 'super' | 'amount'

/** A statement the player can check against the form, and contest. */
export interface TestimonyLine {
  fact: TestimonyFact
  text: string
  /** Hidden from the player: the line disagrees with the form. */
  isWrong: boolean
  /** What the player says when contesting it. */
  challenge: string
  /** The correction. */
  reply: string
}

/** Something the inspector asked about after pointing at two things that do not match. */
export interface Challenge {
  /** `line:` and the place in the testimony, or the id of the violated clause. */
  id: string
  question: string
  reply: string
}

export interface CaseDialogue {
  greeting: string
  /** Only in drawn clients. */
  testimony?: TestimonyLine[]
  /**
   * Extra lines the claimant says while waiting. In fixed cases, `{swindler}` becomes the
   * name of a drawn client further down the line who is committing fraud.
   */
  statements: string[]
  /** Reaction to each stamp available on the case's day. */
  reactions: Partial<Record<Verdict, string>>
}

export interface NewsStory {
  headline: string
  body: string
}

export interface CaseOutcome {
  newspaper: NewsStory
  /** Set when this verdict pushes the claimant toward villainy. */
  villainOriginId: string | null
}

/** How the same visit changes with what the player stamped before. */
export interface CaseVariant {
  requires: StoryRequirement
  greeting: string
  /** Said before the other statements. */
  statement: string
  claimedAmount?: number
  portraitId?: string
  /** One more detail in the photo. */
  hotspot?: PhotoHotspot
  /** Scenery of the photo, replacing the usual one. */
  props?: Polaroid['props']
}

export interface ClaimCase {
  id: string
  day: GameDay
  /** Only in fixed cases: variants of the same visit exclude each other. */
  requires?: StoryCondition
  /** Only in fixed cases: the first one that fits the story changes the visit. */
  variants?: CaseVariant[]
  /** Only in fixed cases: when the story fits, nobody comes. The text is what the empty booth shows. */
  absence?: { requires: StoryRequirement; text: string }
  /** Only in fixed cases: said after the other statements, each if it fits the story. */
  extraStatements?: { text: string; requires: StoryRequirement }[]
  claimant: Claimant
  form: ClaimForm
  /** Null before the Polaroid unlocks (day 2). */
  polaroid: Polaroid | null
  /**
   * Where the map places the claimed event, right or wrong. Null when nothing was
   * recorded, and always before the map unlocks (day 3).
   */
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
  /** Replaces the usual effect on public morale (see morale.ts). */
  publicOpinion?: Partial<Record<Verdict, number>>
  /**
   * The panic button lowers the steel shutter before the stamp, and the visit goes on through the
   * gap. Lowered or not is remembered as `approved` or `denied` under `caseId`; it costs `minutes`.
   */
  shutter?: { caseId: string; minutes: number; text: string }
  /**
   * The panic button also ends this visit, with the form unstamped. It is remembered in
   * `StoryVerdicts` under `caseId`, as approved. The text is what the player sees on the shutter.
   */
  panic?: { caseId: string; text: string }
  /**
   * A headlight shines on the booth while this client is there. It stays on for the rest of the
   * day after some stamps, and goes out at once after others.
   */
  headlight?: { staysAfter: Verdict[]; offAfter: Verdict[] }
  /** Portrait after each stamp, instead of the usual sad or angry face. */
  faceAfter?: Partial<Record<Verdict, string>>
  /** When true, the form is radioactively contaminated (day 24, Doutor Isótopo). */
  isContaminated?: boolean
}

// --- Days (days.json) ---

export type ToolId =
  | 'form'
  | 'manual'
  | 'polaroid'
  | 'magnifier'
  | 'catalog'
  | 'map'
  | 'uv'
  | 'phone'
  | 'id_card'
  | 'price_table'
  | 'archive'

/** What a generated case is meant to test. */
export type ProceduralKind =
  | 'valid'
  | 'missing_signature'
  | 'over_limit'
  /** Photo shows staged damage. */
  | 'forged_evidence'
  /** Photo shows real damage, done by a super other than the claimed one. */
  | 'wrong_super'
  /** Real photo, but the map places the super elsewhere at that time. */
  | 'map_mismatch'
  /** Real damage of the super that acts without a record, and nothing on the map. */
  | 'unrecorded_super'
  /** Falls under an active `damage_exclusion` rule. */
  | 'excluded_damage'
  /** Excluded damage type, but with an amount high enough to be covered. */
  | 'excluded_type_covered'
  /** Falls under an active `affiliation_exclusion` rule. */
  | 'terrorism'
  /** A villain whose policy covers the item, hurt outside a crime. */
  | 'villain_covered'
  /** A villain whose item is not on the policy. */
  | 'villain_undeclared'
  /** A villain hurt while committing a crime. */
  | 'villain_crime'
  /** Covered claim in the partial-settlement band (above 7-A threshold, up to 1-B limit). */
  | 'settlement'
  /** Excluded by a permanent `super_exclusion` rule (e.g., Dama Espectral, 8-A). */
  | 'unregistered_entity'
  /** Lists a fake police report number, only caught via the internal phone (9-A). */
  | 'fake_police_report'
  /** Attached ID card belongs to someone else (10-A). */
  | 'fake_id'
  /** Claimed amount exceeds the subject's market ceiling in the price table (11-A). */
  | 'inflated_price'
  /** Policy was already paid before, listed in the Archive (12-A). */
  | 'duplicate_claim'
  /** Incident happened inside an active warzone district (13-A). */
  | 'warzone'
  /** Cronos aging damage below the natural-wear threshold (14-A). */
  | 'chronos_aging'
  /** One-day absurd denial on day 26 (15-A). */
  | 'absurd_denial'

export interface DayConfig {
  day: GameDay
  /** ISO date, YYYY-MM-DD. */
  date: string
  /** Correct decisions needed for the quota bonus. */
  quota: number
  tools: ToolId[]
  stamps: Verdict[]
  /** When each fixed case is called, HH:mm, in order. They go ahead of whoever is in line. */
  visitTimes: string[]
  /**
   * What the drawn clients bring. Each client takes a slot, whose kind is drawn from its
   * options; after the last slot, they are shuffled and start over.
   */
  proceduralSlots: ProceduralKind[][]
}

/** How the shift runs against the clock on the wall (shift.json). */
export interface ShiftConfig {
  /** 24h time, HH:mm. */
  opensAt: string
  closesAt: string
  /** How long the player has, from the first client to closing time. */
  realMinutes: number
  /** The clock turns red from here on. */
  lastCallFrom: string
  /** One TV bulletin a day from `fromDay`, at a time drawn between `from` and `to`. */
  bulletin: { fromDay: GameDay; from: string; to: string }
  coffee: { realSeconds: number; clockSpeed: number }
}

/** A fixed case with its time, in minutes after opening. */
export interface Visit {
  at: number
  claimCase: ClaimCase
}

/** How each client of the previous days left, by `portraitId`. */
export type ClientHistory = Record<string, 'served' | 'arrested'>

// --- Briefings (briefings.json) ---

export interface BriefingStory extends NewsStory {
  requires?: StoryRequirement
  /** The first one that fits the story changes the text. */
  variants?: (Partial<NewsStory> & { requires: StoryRequirement })[]
}

export interface DayBriefing {
  day: GameDay
  /** Printed after the consequences of the previous day. */
  stories: BriefingStory[]
  /** Paragraphs of the memo from the boss. New clauses and the quota are added by the screen. */
  memo: (string | { text: string; requires: StoryCondition[] })[]
}

export interface Briefings {
  days: DayBriefing[]
  /** Closes the final newspaper, depending on the player's own home insurance. */
  epilogue: { homeInsured: NewsStory; homeUninsured: NewsStory; newsstandClosed: BriefingStory }
}

// --- Public morale (morale.json) ---

/** How the city sees the inspector. */
/** Face of the client after a bad ruling: sad when denied, angry when accused of fraud. */
export type ClientMood = 'sad' | 'angry'

export type PublicMood = 'loved' | 'neutral' | 'hated'

// --- Small print of the newspaper (press.json) ---

export interface PressData {
  notesTitle: string
  classifiedsTitle: string
  /** One a day, at the foot of the front page. */
  notes: string[]
  classifieds: string[]
}

// --- TV bulletins (bulletins.json) ---

/** What a bulletin changes, until the end of the day. */
export type BulletinEffect =
  | { type: 'add_rule'; rule: Rule }
  | { type: 'suspend_rule'; ruleId: string }
  /** The rule of the same id, with new text and condition. */
  | { type: 'replace_rule'; rule: Rule }
  /** An attack that just happened, at the time of the bulletin. */
  | { type: 'add_incident'; superId: string; district: string; address: string }
  /** A record on the map until the bulletin, gone after it. The case of `caseId` has none. */
  | { type: 'erase_record'; caseId: string; record: MapRecord }

export interface Bulletin {
  id: string
  /** Days whose story it never changes. */
  days: GameDay[]
  headline: string
  body: string
  /** What changes, in plain words, for the note on the desk. */
  change: string
  effect: BulletinEffect
  /** Airs at this time, if the story needs it; otherwise drawn. */
  at?: string
  /** The client the line brings right after the bulletin, if any. */
  affected?: { kind: ProceduralKind; superId: string; minAmount?: number }
}

export interface BulletinsData {
  /** Note on the map next to an incident that came from a bulletin. */
  mapNote: string
  noteTitle: string
  noteFooter: string
  tvIdle: string
  tvHint: string
  /** Headlines on the crawl of the TV, one for each client. */
  ticker: string[]
  /** Across a clause the bulletin suspended. */
  suspendedStamp: string
  /** Above a clause the bulletin made or changed. */
  updatedLabel: string
  bulletins: Bulletin[]
}

/** Today's bulletin and when it airs, in minutes after opening. */
export interface ScheduledBulletin {
  id: string
  at: number
}

// --- Calendar (calendar.json) ---

/** The 4 definitive GDD campaign routes reached at the end of day 30. */
export type CampaignEndingId = 'whistleblower' | 'corrupt' | 'guardian' | 'employee' | 'expired'

/** How a game can end: evicted early, or one of the 4 definitive campaign routes. */
export type EndingId = 'evicted' | 'fired' | 'attacked' | CampaignEndingId

/** The villain made by the inspector comes for the office: an early ending. */
export interface OfficeAttack {
  /** Closing this day, with the story met, ends the game. */
  day: GameDay
  requires: StoryRequirement
  title: string
  text: string
  note: string
}

export interface CampaignEnding {
  id: CampaignEndingId
  title: string
  subtitle: string
  epilogue: string
  newspaper: NewsStory
  /** Another way to tell the same ending, when the story fits. The first that fits counts. */
  variant?: EndingVariant
  variants?: EndingVariant[]
}

export interface EndingVariant {
  requires: StoryRequirement
  epilogue: string
  body: string
}

export type EndingsData = Record<CampaignEndingId, CampaignEnding>

export interface CalendarText {
  /** What tells one branch of the story from another, by fixed case and stamp. */
  branchLabels: Record<string, Partial<Record<Verdict, string>>>
  /** Name of a branch that differs from the others in nothing above, before its number. */
  untitled: string
  endings: Record<EndingId, string>
}

export interface MoodContent {
  /** Player-facing, on the final review. */
  label: string
  /** Replace the greeting of the drawn clients. Empty keeps the usual ones. */
  greetings: string[]
  /** Extra lines, one client each. */
  remarks: string[]
  /** What the boss makes of it, on the final review. */
  verdictOfVance: string
}

export interface MoraleConfig {
  /** Morale goes from 0 to 100. */
  starting: number
  lovedFrom: number
  hatedUpTo: number
  /** Part of the distance to `starting` the city forgets each night, from 0 to 1. */
  forgetsOvernight: number
  /** Points for each way of treating an honest client. */
  changes: {
    approved: number
    /** Approved although the manual says otherwise. */
    spared: number
    denied: number
    /** Denied although the manual says to pay. */
    wronged: number
    /** Stamped as fraud. */
    accused: number
    /** Settled at 30%, 40%, or 50% when the manual asks for a settlement. */
    settled30: number
    settled40: number
    settled50: number
    /** Settled when the manual says to pay in full. */
    shortchanged: number
    /** Settled when the manual says to deny. */
    sparedPartial: number
  }
  moods: Record<PublicMood, MoodContent>
  /** A neutral city makes no headlines. */
  stories: ({ day: GameDay } & Record<Exclude<PublicMood, 'neutral'>, NewsStory>)[]
  /** Printed in the final newspaper. */
  epilogue: Record<PublicMood, NewsStory>
}

// --- Economy (economy.json) ---

export interface Expense {
  id: string
  label: string
  amount: number
  /** Charged on days divisible by this number. */
  everyDays: number
  /** Not charged before this day. */
  fromDay?: number
  /** Charged on this day only. */
  onDay?: number
  /** Not charged after this day. */
  toDay?: number
  isOptional: boolean
  requires?: StoryRequirement
  /** Someone else pays it on that day, if the story got there. The first one that fits counts. */
  waivers?: { day: GameDay; label: string; requires: StoryRequirement }[]
  /** Not charged to whoever owns this item. */
  preventedBy?: ShopItemId
}

export type ShopItemId =
  | 'cork-notes'
  | 'coffee'
  | 'armored-glass'
  | 'search-terminal'
  | 'rotary-stamp'
  | 'false-bottom'
  | 'uv-magnifier'

/** Office supplies sold between days. They last for the whole game. */
export interface ShopItem {
  id: ShopItemId
  name: string
  price: number
  description: string
  tagline: string
}

export interface EconomyConfig {
  startingBalance: number
  /** For each correct decision up to the quota. */
  payPerCorrectCase: number
  /** For each one past the quota, so that speed helps without making anyone rich. */
  payPerExtraCase: number
  fraudBonus: number
  /** Only the first frauds of the day are rewarded. */
  fraudBonusesPerDay: number
  /** The office shop opens in the evening of this day. */
  shopOpensOnDay: GameDay
  /** Extra bonus for squeezing a partial settlement down to 30%. */
  settlementBonus: number
  quotaBonus: number
  errorFine: number
  /** Errors per day that only yield a warning. */
  freeErrorsPerDay: number
  /** Days when even the first error is fined. The bribe has its own (bribe.json). */
  audits: { day: GameDay; requires?: StoryRequirement }[]
  expenses: Expense[]
}

export interface DayReport {
  day: GameDay
  correctCount: number
  errorCount: number
  isQuotaMet: boolean
  casePay: number
  /** Correct decisions past the quota, and what they paid. */
  extraCount: number
  extraPay: number
  fraudBonus: number
  settlementBonus: number
  quotaBonus: number
  fines: number
  paidExpenses: Expense[]
  /** Bills that an item from the shop spared the player. */
  preventedExpenses: Expense[]
  /** What the player took in an envelope today. */
  bribe: number
  /** What the answers to the notes on the desk paid today. */
  noteIncome: NoteIncome[]
  balanceBefore: number
  balanceAfter: number
}

// --- Bribe (bribe.json) ---

/** The envelope of day 8. Its choice is kept in `StoryVerdicts` under `caseId`. */
export interface BribeData {
  /**
   * Not a case: approved means the envelope was kept, denied that it went back, and fraud that
   * it was kept and the company found out.
   */
  caseId: string
  day: GameDay
  /** The client the envelope asks to deny. */
  targetCaseId: string
  amount: number
  /** The day after the company finds out: every error is fined. */
  auditDay: GameDay
  incomeLabel: string
  note: {
    title: string
    lines: string[]
    accept: string
    refuse: string
    accepted: string
    refused: string
  }
  auditLabel: string
}

// --- Notes on the desk (deskNotes.json) ---

export interface NoteIncome {
  label: string
  amount: number
}

export interface NoteAnswer {
  label: string
  /** Printed on the note after the answer. */
  result: string
  income?: NoteIncome
  /** How much the city likes or dislikes the answer. */
  publicOpinion?: number
  /** Remembered at home like the answer to one of their requests (see family.ts). */
  home?: FamilyChoice
}

/** A paper that lands on the desk by itself. With a choice, it waits for the answer. */
/**
 * How much of the real-estate scheme the inspector knows and kept (conspiracy.json). Never stored.
 * Conditions ask by `caseId`: `approved` from `suspicionFrom` clues on, when the company notices.
 */
export interface ConspiracyConfig {
  caseId: string
  suspicionFrom: number
  /** Each one counts once, if any of its conditions is met. */
  clues: { label: string; anyOf: StoryCondition[] }[]
  /** What the final sheet says, by the number of clues: the last one whose `from` is reached. */
  levels: { from: number; label: string }[]
}

/** Whether the reporter trusts the inspector (trust.json). Conditions ask for it by `caseId`. */
export interface TrustConfig {
  /** Never stored: `approved` with enough signs, `denied` without. */
  caseId: string
  needed: number
  /** Each one counts once, if any of its conditions is met. */
  signs: { label: string; anyOf: StoryCondition[] }[]
}

/** What the boss got on day 5 (grudge.json), whichever villain burned his car. Conditions ask for it by `caseId`. */
export interface GrudgeConfig {
  /** Never stored: the stamp of whichever visit happened. */
  caseId: string
  visits: string[]
}

/**
 * The audit of `day` opens the drawers (drawerSearch.json). Conditions ask by `caseId` whether it
 * found one of the `papers` kept: `approved` if so. The false bottom hides them from the bill.
 */
export interface DrawerSearch {
  caseId: string
  day: GameDay
  papers: StoryCondition[]
}

/**
 * Guilt for hurting honest people (stress.json, stress.ts). Never shown as a number: past
 * `limit`, the closing brings a therapy bill. Skipping it costs a sleepless night.
 */
export interface StressConfig {
  limit: number
  /** Guilt that goes away by itself each night. */
  fadesOvernight: number
  /** One point of guilt for each of these points that the city's opinion lost in a decision. */
  moraleLostPerGuilt: number
  therapy: Expense
  /** How late the next shift starts after a night without therapy. */
  sleeplessMinutes: number
  closingNote: string
  memoTense: string
  memoSleepless: string
  /** Food, among the bills: skipping it makes the next shift start `hungryMinutes` late. */
  foodId: string
  hungryMinutes: number
  /** After this many days in a row without food, the next closing bills the doctor. */
  faintsAfter: number
  doctor: Expense
  skipFoodNote: string
  memoHungry: string
}

/** Warnings on file, and what the boss writes about them (discipline.json, discipline.ts). */
export interface DisciplineConfig {
  /** A bad day has at least this many errors, and this share of the stamps. */
  errorsFrom: number
  errorShareFrom: number
  warningsToFire: number
  /** Share of right stamps, over the month, that earns the promotion. */
  promotedFrom: number
  memoLine: string
  closingTitle: string
  closingText: string
  closingFinal: string
  closingRemoved: string
  firedTitle: string
  firedText: string
  firedNote: string
  /** Replaces the note when the city is in favor. */
  firedLoved: string
}

/** Someone who may come to the street on the last night. */
export interface StreetPerson {
  name: string
  /** File in `rua/ultima_noite`. */
  sprite: string
  /** Cases of this person, in order. */
  visits: string[]
}

/** What day 30 makes of the whole month (lastDay.json). */
export interface LastDayConfig {
  ze: {
    /** Never stored: conditions ask for it, and get the stamp that sums up the month (see lastDay.ts). */
    caseId: string
    visits: string[]
    /** How much each stamp helped him, from 0 to 1. */
    worth: Record<Verdict, number>
    /** Average from which he was helped, and up to which he does not come. */
    helpedFrom: number
    goneUpTo: number
  }
  street: { leaveLabel: string; sceneLabel: string; people: StreetPerson[] }
}

export interface DeskNote {
  /** Not a case: the answer is kept in `StoryVerdicts` under this id. */
  caseId: string
  day: GameDay
  /** When it lands, like 14:30. Without it, the note is there when the booth opens. */
  at?: string
  /** Brought by this client: it lands once they are called. */
  broughtBy?: string
  requires?: StoryRequirement
  title: string
  /** A drawing of Bia's, printed under the title. */
  picture?: FamilyDrawing
  lines: string[]
  /** Added after `lines` when the story fits. */
  extraLines?: { requires: StoryRequirement; text: string }[]
  closeLabel: string
  choice?: {
    approved: NoteAnswer
    denied: NoteAnswer
    /** What counts at closing when the player never answers. */
    unanswered: 'approved' | 'denied'
  }
}

// --- Procedural templates (caseTemplates.json) ---

/** Part of the damage: the large mark, something beside it, or something under it. */
export type DamageSpot = 'main' | 'side' | 'below'

/** A photo detail, before it is placed on a subject. */
export interface PhotoClue extends Pick<PhotoHotspot, 'description' | 'mark' | 'radius' | 'requiresUv'> {
  spot: DamageSpot
}

export interface ClaimSubject {
  id: string
  /** Replaces `{subject}` in descriptions. */
  phrase: string
  caption: string
  minAmount: number
  maxAmount: number
  /**
   * Accounts that only fit this subject, mixed with the super's own. `{super}` is the claimed
   * super. They never describe the damage, so they never contradict the photo.
   */
  accounts?: string[]
  /** Where each kind of damage sits on this subject. */
  damageSpots: Record<DamageType, Partial<Record<DamageSpot, Pick<PhotoHotspot, 'x' | 'y'>>>>
}

export interface SuperTemplate {
  descriptions: string[]
  /** By signature id. */
  signatureEvidence: Record<string, PhotoClue>
  /** Exactly one of them is the `main` mark. */
  forgedEvidence: PhotoClue[]
  /** What the lens says over the stain this super leaves on the photo paper, if any. */
  photoStain?: string
}

export interface CaseTemplates {
  claimants: Claimant[]
  locations: Pick<Incident, 'district' | 'address'>[]
  subjects: ClaimSubject[]
  /** Keyed by super id. */
  superTemplates: Record<string, SuperTemplate>
  dialogue: {
    greetings: string[]
    /** Said by who already came on another day. Never a clue, like all the greetings. */
    returningGreetings: string[]
    releasedGreetings: string[]
    /** Said while the player checks the papers. Shared by honest clients and swindlers. */
    statements: string[]
    testimony: {
      /** With `{value}`, as all the lines below. */
      lines: Record<TestimonyFact, string[]>
      challenge: string
      corrections: string[]
    }
    honestReactions: Record<Verdict, string[]>
    dishonestReactions: Record<Verdict, string[]>
  }
  /** Villains who come as clients, from the day the policy is checked. */
  villains: VillainTemplates
}

export interface VillainTemplates {
  claimants: Claimant[]
  /** What only villains own. The caption is the name on the policy. */
  subjects: ClaimSubject[]
  /** Other items a policy may declare. */
  decoyItems: string[]
  activities: { text: string; isCrime: boolean }[]
  /** With `{super}` and `{subject}`, mixed with the accounts of the subject. */
  accounts: string[]
  greetings: string[]
  statements: string[]
  reactions: Record<Verdict, string[]>
}

// --- City map (districts.json) ---

/** Positions are in design pixels, relative to the map sprite. */
export interface District {
  /** Matches `Incident.district`. */
  name: string
  /** Corners of the district on the map. */
  area: [x: number, y: number][]
  /** Center of the name. */
  label: { x: number; y: number }
  /** Where the point of each pin goes, in order. */
  pins: [x: number, y: number][]
}

// --- Decisions ---

/** A denial must cite the violated clause; a settlement picks a percentage (30%, 40%, or 50%). */
export type Decision =
  | { verdict: 'approved' }
  | { verdict: 'denied'; citedRuleId: string }
  | { verdict: 'fraud' }
  | { verdict: 'settlement'; rate: SettlementRate }

export interface CaseResult {
  caseId: string
  decision: Decision
  isCorrect: boolean
  /** Paid without contesting something the client said wrong, which is an error by itself. */
  missedSlip?: TestimonyLine
  /** Story consequence, only for fixed cases. */
  outcome: CaseOutcome | null
}

// --- The adjuster's family (family.json) ---

export type FamilyChoice = 'paid' | 'refused'
export type FamilyMood = 'warm' | 'mixed' | 'cold'
/** Bia's drawings, one for each mood of the family. */
export type FamilyDrawing = 'cape' | 'desk' | 'rain'

export interface HomeNote {
  from: string
  text: string
}

/** A bill from home: optional, on one day only. */
export interface FamilyRequest {
  id: string
  day: GameDay
  /** The line on the bills of the day. */
  label: string
  amount: number
  from: string
  /** Asked only when the story got here. */
  requires?: StoryRequirement
  /** The note that comes with the bill. */
  ask: string
  /** The note on the next morning. */
  replies: Record<FamilyChoice, string>
}

export interface FamilyData {
  noteTitle: string
  closingTitle: string
  closingHint: string
  drawingAlt: Record<FamilyDrawing, string>
  /** Notes of a morning that has no reply to give. */
  mornings: Record<string, HomeNote[]>
  requests: FamilyRequest[]
  /** The last line of the run, about home. */
  endings: Record<FamilyMood, string>
}
