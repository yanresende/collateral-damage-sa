import { caseTemplates, days, fixedCases } from '../data'
import type {
  ClaimCase,
  Claimant,
  ClaimSubject,
  DayConfig,
  GameDay,
  Incident,
  MapRecord,
  PhotoClue,
  PhotoHotspot,
  Polaroid,
  ProceduralKind,
  PublicMood,
  RuleCondition,
  StoryVerdicts,
  Super,
  Verdict,
} from '../types/game'
import { getDayConfig } from './economy'
import { applyMoodToQueue } from './morale'
import { createRng, pick, randomInt, shuffle, type Rng } from './rng'
import { findViolatedRules, getActiveRules, getExpectedVerdict } from './rules'
import { getKnownSupers, isMet } from './story'

const AMOUNT_STEP = 50
const MAX_OVER_LIMIT_STEPS = 160

type Condition<T extends RuleCondition['type']> = Extract<RuleCondition, { type: T }>

function findCondition<T extends RuleCondition['type']>(day: GameDay, type: T) {
  return getActiveRules(day)
    .map(({ condition }) => condition)
    .find((condition): condition is Condition<T> => condition.type === type)
}

function requireCondition<T extends RuleCondition['type']>(day: GameDay, type: T) {
  const condition = findCondition(day, type)
  if (!condition) throw new Error(`Day ${day} has no active "${type}" rule`)
  return condition
}

function isExclusionKind(kind: ProceduralKind): boolean {
  return kind === 'excluded_damage' || kind === 'excluded_type_covered'
}

/** Keeps each case about one problem: only the kinds made for an exclusion use what it excludes. */
function pickClaimedSuper(rng: Rng, kind: ProceduralKind, day: GameDay, supers: Super[]): Super {
  const excludedType = findCondition(day, 'damage_exclusion')?.damageType
  const excludedTeam = findCondition(day, 'affiliation_exclusion')?.affiliation
  return pick(
    rng,
    supers.filter(
      ({ damageType, affiliation }) =>
        (damageType === excludedType) === isExclusionKind(kind) &&
        (affiliation === excludedTeam) === (kind === 'terrorism'),
    ),
  )
}

/** Random multiple of AMOUNT_STEP in [min, max]. */
function randomAmount(rng: Rng, min: number, max: number): number {
  return (
    randomInt(rng, Math.ceil(min / AMOUNT_STEP), Math.floor(max / AMOUNT_STEP)) * AMOUNT_STEP
  )
}

function generateAmount(
  rng: Rng,
  kind: ProceduralKind,
  subject: ClaimSubject,
  day: GameDay,
): number {
  const { limit } = requireCondition(day, 'max_amount')

  switch (kind) {
    case 'over_limit':
      return limit + randomInt(rng, 1, MAX_OVER_LIMIT_STEPS) * AMOUNT_STEP
    case 'excluded_damage': {
      const { belowAmount } = requireCondition(day, 'damage_exclusion')
      return randomAmount(
        rng,
        subject.minAmount,
        Math.min(subject.maxAmount, belowAmount - AMOUNT_STEP),
      )
    }
    case 'excluded_type_covered':
      return randomAmount(rng, requireCondition(day, 'damage_exclusion').belowAmount, limit)
    default:
      return randomAmount(rng, subject.minAmount, Math.min(subject.maxAmount, limit))
  }
}

function generateIncident(rng: Rng, today: string): Incident {
  const date = new Date(`${today}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - randomInt(rng, 1, 3))
  const hours = String(randomInt(rng, 0, 23)).padStart(2, '0')
  const minutes = String(randomInt(rng, 0, 11) * 5).padStart(2, '0')

  return {
    date: date.toISOString().slice(0, 10),
    time: `${hours}:${minutes}`,
    ...pick(rng, caseTemplates.locations),
  }
}

/** The large fake mark, plus one slip next to it. */
function pickForgedClues(rng: Rng, claimedSuper: Super): PhotoClue[] {
  const { forgedEvidence } = caseTemplates.superTemplates[claimedSuper.id]
  return [
    ...forgedEvidence.filter(({ spot }) => spot === 'main'),
    pick(
      rng,
      forgedEvidence.filter(({ spot }) => spot !== 'main'),
    ),
  ]
}

/** `actualSuper` is null when the damage was staged. */
function generatePolaroid(
  rng: Rng,
  claimedSuper: Super,
  actualSuper: Super | null,
  subject: ClaimSubject,
): Polaroid {
  const clues = actualSuper
    ? actualSuper.visualSignatures.map(({ id }) => ({
        ...caseTemplates.superTemplates[actualSuper.id].signatureEvidence[id],
        matchesSignatureId: id,
      }))
    : pickForgedClues(rng, claimedSuper).map((clue) => ({ ...clue, matchesSignatureId: null }))
  const spots = subject.damageSpots[(actualSuper ?? claimedSuper).damageType]

  return {
    imageId: actualSuper
      ? `polaroid-${subject.id}-${actualSuper.id}`
      : `polaroid-${subject.id}-${claimedSuper.id}-forged`,
    subjectId: subject.id,
    caption: subject.caption,
    hotspots: clues.map(({ spot, ...clue }, index): PhotoHotspot => {
      const position = spots[spot]
      if (!position) throw new Error(`No "${spot}" spot for this damage on "${subject.id}"`)
      return { id: `hotspot-${index + 1}`, ...position, ...clue }
    }),
  }
}

/** Staged damage leaves no record; a mismatch puts the super in another district. */
function generateMapRecord(
  rng: Rng,
  kind: ProceduralKind,
  incident: Incident,
  actualSuper: Super | null,
): MapRecord | null {
  if (!actualSuper) return null
  if (kind !== 'map_mismatch') return { incident, superId: actualSuper.id }

  const elsewhere = caseTemplates.locations.filter(
    ({ district }) => district !== incident.district,
  )
  return { incident: { ...incident, ...pick(rng, elsewhere) }, superId: actualSuper.id }
}

function generateReactions(
  rng: Rng,
  stamps: Verdict[],
  pool: Record<Verdict, string[]>,
): Partial<Record<Verdict, string>> {
  return Object.fromEntries(stamps.map((verdict) => [verdict, pick(rng, pool[verdict])]))
}

interface ProceduralCaseInput {
  id: string
  kind: ProceduralKind
  claimant: Claimant
  subject: ClaimSubject
  config: DayConfig
  supers: Super[]
}

export function generateProceduralCase(
  rng: Rng,
  { id, kind, claimant, subject, config, supers }: ProceduralCaseInput,
): ClaimCase {
  const { day, date, tools, stamps } = config
  const claimedSuper = pickClaimedSuper(rng, kind, day, supers)

  let actualSuper: Super | null = claimedSuper
  if (kind === 'forged_evidence') actualSuper = null
  if (kind === 'wrong_super') {
    actualSuper = pick(
      rng,
      supers.filter((candidate) => candidate.id !== claimedSuper.id),
    )
  }
  const isLegitimate = actualSuper?.id === claimedSuper.id && kind !== 'map_mismatch'

  const { superTemplates, dialogue } = caseTemplates
  const incident = generateIncident(rng, date)
  const form = {
    policyNumber: `MC-${randomInt(rng, 4000, 9999)}`,
    claimedAmount: generateAmount(rng, kind, subject, day),
    isSigned: kind !== 'missing_signature',
    claimedSuperId: claimedSuper.id,
    incident,
    description: pick(rng, superTemplates[claimedSuper.id].descriptions).replace(
      '{subject}',
      subject.phrase,
    ),
  }
  const polaroid = tools.includes('polaroid')
    ? generatePolaroid(rng, claimedSuper, actualSuper, subject)
    : null
  const mapRecord = tools.includes('map')
    ? generateMapRecord(rng, kind, incident, actualSuper)
    : null
  const violatedRules = findViolatedRules({ form, polaroid, mapRecord }, day)

  return {
    id,
    day,
    claimant,
    form,
    polaroid,
    mapRecord,
    dialogue: {
      greeting: pick(rng, dialogue.greetings),
      statements: shuffle(
        rng,
        isLegitimate ? dialogue.honestStatements : dialogue.dishonestStatements,
      ).slice(0, 2),
      reactions: generateReactions(
        rng,
        stamps,
        isLegitimate ? dialogue.honestReactions : dialogue.dishonestReactions,
      ),
    },
    truth: { isLegitimate, actualSuperId: actualSuper?.id ?? null },
    expectedVerdict: getExpectedVerdict(violatedRules),
    violatedRuleIds: violatedRules.map((rule) => rule.id),
    isMoralDilemma: false,
    outcomes: {},
  }
}

export interface RunHistory {
  mood?: PublicMood
  verdicts?: StoryVerdicts
}

/** Lets a fixed client tip the player off about a swindler still in line. */
function nameSwindler(claimCase: ClaimCase, behind: ClaimCase[]): ClaimCase {
  if (!claimCase.dialogue.statements.some((line) => line.includes('{swindler}'))) return claimCase
  const swindler = behind.find(
    ({ requires, expectedVerdict }) => !requires && expectedVerdict === 'fraud',
  )
  if (!swindler) return claimCase
  const { dialogue } = claimCase
  return {
    ...claimCase,
    dialogue: {
      ...dialogue,
      statements: dialogue.statements.map((line) =>
        line.replace('{swindler}', swindler.claimant.name),
      ),
    },
  }
}

/** Builds the day's queue: procedural clients in random order plus the fixed cases. */
export function generateDayCases(
  day: GameDay,
  seed: number,
  { mood = 'neutral', verdicts = {} }: RunHistory = {},
): ClaimCase[] {
  const config = getDayConfig(day)

  // Shuffled by run seed alone, so no claimant shows up twice in the same run.
  const claimantOffset = days
    .filter((other) => other.day < day)
    .reduce((total, { proceduralSlots }) => total + proceduralSlots.length, 0)
  const claimants = shuffle(createRng(seed), caseTemplates.claimants).slice(claimantOffset)

  const supers = getKnownSupers(day, verdicts)
  const rng = createRng(seed + day)
  const subjects = shuffle(rng, caseTemplates.subjects)
  const queue = shuffle(rng, config.proceduralSlots).map((kinds, index) =>
    generateProceduralCase(rng, {
      id: `day${day}-procedural-${index + 1}`,
      kind: pick(rng, kinds),
      claimant: claimants[index],
      subject: subjects[index],
      config,
      supers,
    }),
  )

  const drawnIds = queue.map(({ id }) => id)
  const visits = fixedCases.filter((fixed) => fixed.day === day && isMet(fixed.requires, verdicts))
  visits.forEach((fixed, index) => queue.splice(config.fixedCasePositions[index], 0, fixed))
  const named = queue.map((claimCase, index) =>
    drawnIds.includes(claimCase.id) ? claimCase : nameSwindler(claimCase, queue.slice(index + 1)),
  )
  return applyMoodToQueue(named, drawnIds, mood, seed + day)
}
