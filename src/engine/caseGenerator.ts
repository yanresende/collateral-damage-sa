import { bulletinsData, caseTemplates, fixedCases, supers } from '../data'
import type {
  Bulletin,
  CaseResult,
  ClaimCase,
  Claimant,
  ClaimSubject,
  ClientHistory,
  DayConfig,
  GameDay,
  Incident,
  MapRecord,
  PhotoClue,
  PhotoHotspot,
  PhotoStain,
  Polaroid,
  ProceduralKind,
  PublicMood,
  RuleCondition,
  StoryVerdicts,
  Super,
  Verdict,
  VillainPolicy,
  Visit,
} from '../types/game'
import { getDayConfig } from './economy'
import { applyMood } from './morale'
import { createRng, deal, pick, randomInt, shuffle, type Rng } from './rng'
import { findViolatedRules, getActiveRules, getExpectedVerdict, reviewCase } from './rules'
import { formatClock, getMinutesAfterOpening } from './shift'
import { applyVariant, getKnownSupers, isMet } from './story'
import { isArrest } from './street'
import { createTestimony } from './testimony'

const AMOUNT_STEP = 50
const MAX_OVER_LIMIT_STEPS = 160
const FRAUD_KINDS: ProceduralKind[] = [
  'forged_evidence',
  'map_mismatch',
  'fake_police_report',
  'fake_id',
  'inflated_price',
  'duplicate_claim',
]
const FAKE_BO_NOTES = [
  'Esse número de B.O. não existe no livro da delegacia. Só temos até a página 12.',
  'Esse B.O. pertence a outra pessoa, sobre uma bicicleta roubada em 1989.',
  'Não consta nada com esse número. O último registro aqui é de um papagaio que xingou o prefeito.',
  'Número inexistente. O escrivão conferiu duas vezes e até olhou debaixo da caneca de café.',
]
const VILLAIN_KINDS: ProceduralKind[] = ['villain_covered', 'villain_undeclared', 'villain_crime']
const POLICY_ITEMS = 3
/** Paying a villain annoys the city a little; turning one away helps a little. */
const VILLAIN_OPINION: Record<Verdict, number> = { approved: -2, denied: 2, fraud: 2, settlement: 0 }

export const isVillainKind = (kind: ProceduralKind): boolean => VILLAIN_KINDS.includes(kind)

/** The policy stapled to a villain's form: what is declared, and what they were doing. */
function generateVillainPolicy(rng: Rng, kind: ProceduralKind, subject: ClaimSubject): VillainPolicy {
  const { decoyItems, activities } = caseTemplates.villains
  const decoys = shuffle(rng, decoyItems.filter((item) => item !== subject.caption))
  const isCovered = kind !== 'villain_undeclared'
  const declaredItems = shuffle(rng, [
    ...(isCovered ? [subject.caption] : []),
    ...decoys.slice(0, isCovered ? POLICY_ITEMS - 1 : POLICY_ITEMS),
  ])
  const isCrime = kind === 'villain_crime'
  const { text } = pick(rng, activities.filter((activity) => activity.isCrime === isCrime))
  return { declaredItems, item: subject.caption, activity: text, isCrime }
}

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
  const excludedTypes = getActiveRules(day)
    .map(({ condition }) => condition)
    .filter((c): c is Condition<'damage_exclusion'> => c.type === 'damage_exclusion')
    .map(({ damageType }) => damageType)
  const excludedTeam = findCondition(day, 'affiliation_exclusion')?.affiliation
  const excludedSuper = findCondition(day, 'super_exclusion')?.superId
  const unrecordedSuper = findCondition(day, 'unrecorded_super')?.superId
  if (kind === 'unrecorded_super') {
    const unrecorded = supers.find(({ id }) => id === unrecordedSuper)
    if (unrecorded) return unrecorded
  }
  return pick(
    rng,
    supers.filter(({ id, damageType, affiliation }) => {
      if (kind === 'chronos_aging') return damageType === 'aging'
      if (isExclusionKind(kind)) return damageType === 'laser'
      // A super that acts off the record would turn a map fraud into a denial.
      if (id === unrecordedSuper && kind === 'map_mismatch') return false
      return (
        !excludedTypes.includes(damageType) &&
        (affiliation === excludedTeam) === (kind === 'terrorism') &&
        (id === excludedSuper) === (kind === 'unregistered_entity')
      )
    }),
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
  const settlement = findCondition(day, 'settlement_band')
  // Keep non-settlement kinds below the settlement band so each case violates one verdict only.
  const regularCap = settlement ? Math.min(limit, settlement.aboveAmount) : limit

  switch (kind) {
    case 'over_limit':
      return limit + randomInt(rng, 1, MAX_OVER_LIMIT_STEPS) * AMOUNT_STEP
    case 'inflated_price':
      return randomAmount(rng, subject.maxAmount + 500, regularCap)
    case 'settlement': {
      const band = requireCondition(day, 'settlement_band')
      return randomAmount(
        rng,
        Math.max(subject.minAmount, band.aboveAmount + AMOUNT_STEP),
        Math.min(subject.maxAmount, band.maxAmount),
      )
    }
    case 'excluded_damage': {
      const { belowAmount } = requireCondition(day, 'damage_exclusion')
      return randomAmount(
        rng,
        subject.minAmount,
        Math.min(subject.maxAmount, belowAmount - AMOUNT_STEP, regularCap),
      )
    }
    case 'chronos_aging': {
      const aging = getActiveRules(day)
        .map(({ condition }) => condition)
        .find((c): c is Condition<'damage_exclusion'> => c.type === 'damage_exclusion' && c.damageType === 'aging')
      if (!aging) throw new Error(`Day ${day} has no active aging damage_exclusion rule`)
      return randomAmount(
        rng,
        subject.minAmount,
        Math.min(subject.maxAmount, aging.belowAmount - AMOUNT_STEP, regularCap),
      )
    }
    case 'excluded_type_covered':
      return randomAmount(rng, requireCondition(day, 'damage_exclusion').belowAmount, limit)
    default:
      return randomAmount(rng, subject.minAmount, Math.min(subject.maxAmount, regularCap))
  }
}

function generateIncident(rng: Rng, today: string, day: GameDay, kind: ProceduralKind): Incident {
  const date = new Date(`${today}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - randomInt(rng, 1, 3))
  const hours = String(randomInt(rng, 0, 23)).padStart(2, '0')
  const minutes = String(randomInt(rng, 0, 11) * 5).padStart(2, '0')
  const warzone = findCondition(day, 'district_exclusion')?.district
  const locations = warzone
    ? caseTemplates.locations.filter(({ district }) => (district === warzone) === (kind === 'warzone'))
    : caseTemplates.locations

  return {
    date: date.toISOString().slice(0, 10),
    time: `${hours}:${minutes}`,
    ...pick(rng, locations),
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
  const hotspots = clues.map(({ spot, ...clue }, index): PhotoHotspot => {
    const position = spots[spot]
    if (!position) throw new Error(`No "${spot}" spot for this damage on "${subject.id}"`)
    return { id: `hotspot-${index + 1}`, ...position, ...clue }
  })
  const stain = placeStain(claimedSuper, hotspots)

  return {
    imageId: actualSuper
      ? `polaroid-${subject.id}-${actualSuper.id}`
      : `polaroid-${subject.id}-${claimedSuper.id}-forged`,
    subjectId: subject.id,
    caption: subject.caption,
    hotspots,
    ...(stain && { stain }),
  }
}

const STAIN_RADIUS = 15
const STAIN_CORNERS = [
  [16, 16],
  [84, 16],
  [16, 84],
  [84, 84],
] as const

/**
 * A super that stains the photo paper does it to every photo that names it, forged or not, so the
 * stain is never a clue. It goes to the first corner that hides no detail, and draws no random
 * number, so that the rest of the line stays the same.
 */
export function placeStain(claimedSuper: Super, hotspots: PhotoHotspot[]): PhotoStain | undefined {
  const description = caseTemplates.superTemplates[claimedSuper.id]?.photoStain
  if (!description) return undefined
  const corner = STAIN_CORNERS.find(([x, y]) =>
    hotspots.every((spot) => Math.hypot(spot.x - x, spot.y - y) > spot.radius + STAIN_RADIUS),
  )
  return corner && { x: corner[0], y: corner[1], radius: STAIN_RADIUS, description }
}

/** Staged damage leaves no record; a mismatch puts the super in another district. */
function generateMapRecord(
  rng: Rng,
  kind: ProceduralKind,
  incident: Incident,
  actualSuper: Super | null,
): MapRecord | null {
  if (!actualSuper || kind === 'unrecorded_super') return null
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
  // Who names the wrong super was hurt all the same: the claim is denied, but it is no fraud.
  const isLegitimate =
    actualSuper !== null &&
    kind !== 'map_mismatch' &&
    kind !== 'fake_police_report' &&
    kind !== 'fake_id' &&
    kind !== 'inflated_price' &&
    kind !== 'duplicate_claim'

  const { superTemplates, dialogue } = caseTemplates
  const incident = generateIncident(rng, date, day, kind)
  const form: ClaimCase['form'] = {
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
  if (isVillainKind(kind)) form.villainPolicy = generateVillainPolicy(rng, kind, subject)
  if (tools.includes('phone') && (kind === 'fake_police_report' || (kind === 'valid' && rng() < 0.5))) {
    const number = `BO-94-${randomInt(rng, 1000, 9999)}`
    const isValid = kind !== 'fake_police_report'
    form.policeReport = {
      number,
      isValid,
      clerkNote: isValid
        ? `Confirmado! ${number} registrado em nome de ${claimant.name}. Tudo certo por aqui.`
        : pick(rng, FAKE_BO_NOTES),
    }
  }
  if (tools.includes('id_card') && !isVillainKind(kind)) {
    const holder =
      kind === 'fake_id'
        ? pick(
            rng,
            caseTemplates.claimants.filter(({ portraitId }) => portraitId !== claimant.portraitId),
          )
        : claimant
    form.idCard = {
      rgNumber: `RG-${randomInt(rng, 10, 99)}.${randomInt(rng, 100, 999)}-${randomInt(rng, 0, 9)}`,
      name: holder.name,
      occupation: holder.occupation,
      portraitId: holder.portraitId,
    }
  }
  if (kind === 'duplicate_claim') {
    const paidDate = new Date(`${date}T00:00:00Z`)
    paidDate.setUTCDate(paidDate.getUTCDate() - randomInt(rng, 4, 12))
    form.alreadyPaid = {
      paidDate: paidDate.toISOString().slice(0, 10),
      amount: form.claimedAmount,
    }
  }
  if (kind === 'absurd_denial') {
    form.absurdFlag = pick(rng, ['Suspirou na fila', 'Olhou para o relógio', 'Bocejou no saguão'])
  }
  const polaroid = tools.includes('polaroid')
    ? generatePolaroid(rng, claimedSuper, actualSuper, subject)
    : null
  const mapRecord = tools.includes('map')
    ? generateMapRecord(rng, kind, incident, actualSuper)
    : null
  const violatedRules = findViolatedRules({ claimant, form, polaroid, mapRecord }, day)

  return {
    id,
    day,
    claimant,
    form,
    polaroid,
    mapRecord,
    dialogue: {
      greeting: pick(rng, dialogue.greetings),
      statements: shuffle(rng, dialogue.statements).slice(0, 1),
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
    ...(isVillainKind(kind) && { publicOpinion: VILLAIN_OPINION }),
  }
}

/** What the game remembers from the previous days. */
export interface RunHistory {
  /** Drawn clients of the days before, so that lines go round the whole run. */
  served?: number
  mood?: PublicMood
  verdicts?: StoryVerdicts
  clients?: ClientHistory
}

/** Drawn clients visible in line, already decided so that the map can show their incidents. */
export const LINE_LENGTH = 4

/** The first line of the day always has a swindler in it, for the fixed client who knows one. */
function dealSlot({ day, proceduralSlots }: DayConfig, seed: number, turn: number) {
  if (turn >= proceduralSlots.length) return deal(proceduralSlots, seed + day, turn)
  const slots = shuffle(createRng(seed + day), proceduralSlots)
  const isFraud = (kinds: ProceduralKind[]) => kinds.every((kind) => FRAUD_KINDS.includes(kind))
  const swindler = slots.findIndex(isFraud)
  if (swindler >= LINE_LENGTH) slots.unshift(...slots.splice(swindler, 1))
  return slots[turn]
}

/** New faces first. Who came on another day returns once there are no more of them. */
function pickClaimant(seed: number, turn: number, clients: ClientHistory): Claimant {
  const everyone = shuffle(createRng(seed), caseTemplates.claimants)
  const isKnown = ({ portraitId }: Claimant) => portraitId in clients
  const order = [...everyone.filter((c) => !isKnown(c)), ...everyone.filter(isKnown)]
  return order[turn % order.length]
}

/**
 * The drawn client who takes this place in the day's line, counting from zero. With an aired
 * bulletin, the client is one it affects, at `clock`.
 */
export function drawClient(
  day: GameDay,
  seed: number,
  turn: number,
  { served = 0, mood = 'neutral', verdicts = {}, clients = {} }: RunHistory = {},
  aired: { bulletin: Bulletin; clock: number } | null = null,
): ClaimCase {
  const config = getDayConfig(day)
  const daySeed = seed + day
  const rng = createRng(daySeed * 1009 + turn)
  const affected = aired?.bulletin.affected
  const kind = affected?.kind ?? pick(rng, dealSlot(config, seed, turn))
  const settlementMin = kind === 'settlement' ? (findCondition(day, 'settlement_band')?.aboveAmount ?? 0) : 0
  const minAmount = Math.max(affected?.minAmount ?? 0, settlementMin)
  const subjects = caseTemplates.subjects.filter(({ maxAmount }) =>
    kind === 'inflated_price' ? maxAmount <= 9000 : maxAmount > minAmount,
  )
  const known = getKnownSupers(day, verdicts)
  const { villains } = caseTemplates
  const isVillain = isVillainKind(kind)
  // Villains are hurt by heroes: villains among themselves would be a different policy.
  const attackers = isVillain ? known.filter(({ alignment }) => alignment === 'hero') : known
  const subject = isVillain ? deal(villains.subjects, daySeed + 3, turn) : deal(subjects, daySeed, turn)
  let claimCase = generateProceduralCase(rng, {
    id: `day${day}-drawn-${turn + 1}`,
    kind,
    claimant: isVillain ? deal(villains.claimants, seed + 17, turn) : pickClaimant(seed, turn, clients),
    subject,
    config,
    supers: affected ? attackers.filter(({ id }) => id === affected.superId) : attackers,
  })
  if (aired) claimCase = reviewCase(fitBulletin(rng, claimCase, aired.bulletin, aired.clock), aired.bulletin)

  claimCase = dealLines(claimCase, subject, seed, served + turn)
  // After the bulletin, which may have changed the form.
  const testimony = createTestimony(claimCase.form, known, daySeed, turn)
  claimCase = { ...claimCase, dialogue: { ...claimCase.dialogue, testimony } }
  if (isVillain) return claimCase
  const claimant = claimCase.claimant
  const { greetings, returningGreetings, releasedGreetings } = caseTemplates.dialogue
  const past = clients[claimant.portraitId]
  const greet = (lines: string[]) => ({
    ...claimCase,
    dialogue: { ...claimCase.dialogue, greeting: deal(lines, seed, served + turn) },
  })
  if (past === 'arrested') return greet(releasedGreetings)
  // Every other one, so that the city's mood is still heard when most clients are known.
  if (past && turn % 2 === 0) return greet(returningGreetings)
  return applyMood(greet(greetings), turn, mood, daySeed)
}

const VERDICTS: Verdict[] = ['approved', 'denied', 'fraud', 'settlement']

/**
 * The account and the lines of the client in this place of the run. Each list is gone through
 * in random order, so a line comes back only after the others were said.
 */
function dealLines(
  claimCase: ClaimCase,
  subject: ClaimSubject,
  seed: number,
  order: number,
): ClaimCase {
  const { form, dialogue, truth } = claimCase
  const { superTemplates, dialogue: lines } = caseTemplates
  const superIndex = Object.keys(superTemplates).indexOf(form.claimedSuperId)
  // The accounts bring their own article: "O Cobrador" goes in as "Cobrador".
  const superName = (supers.find(({ id }) => id === form.claimedSuperId)?.name ?? '').replace(/^O /, '')
  const villains = form.villainPolicy ? caseTemplates.villains : null
  const accounts = [
    ...(villains?.accounts ?? superTemplates[form.claimedSuperId].descriptions),
    ...(subject.accounts ?? []),
  ].map((account) => account.replace('{super}', superName))
  const description = deal(accounts, seed + 31 * superIndex, order).replace('{subject}', subject.phrase)
  const reactionPool =
    villains?.reactions ?? (truth.isLegitimate ? lines.honestReactions : lines.dishonestReactions)
  const statements = villains?.statements ?? lines.statements
  const reactions = Object.fromEntries(
    Object.keys(dialogue.reactions).map((verdict) => [
      verdict,
      deal(reactionPool[verdict as Verdict], seed + 101 * VERDICTS.indexOf(verdict as Verdict), order),
    ]),
  )
  return {
    ...claimCase,
    form: { ...form, description },
    dialogue: {
      ...dialogue,
      statements: [deal(statements, seed + 7, order)],
      reactions,
      ...(villains && { greeting: deal(villains.greetings, seed + 11, order) }),
    },
  }
}

/** The fixed cases of the day that fit the story so far. */
export function getVisits(day: GameDay, verdicts: StoryVerdicts = {}): Visit[] {
  const { visitTimes } = getDayConfig(day)
  return fixedCases
    .filter((fixed) => fixed.day === day && isMet(fixed.requires, verdicts))
    .map((fixed, index) => ({
      at: getMinutesAfterOpening(visitTimes[index]),
      claimCase: applyVariant(fixed, verdicts),
    }))
}

/** The history after a day, for the drawn clients who were served in it. */
export function rememberClients(
  clients: ClientHistory,
  cases: ClaimCase[],
  results: CaseResult[],
): ClientHistory {
  const portraits = new Set(caseTemplates.claimants.map(({ portraitId }) => portraitId))
  const served = results.flatMap((result) => {
    const portraitId = cases.find(({ id }) => id === result.caseId)?.claimant.portraitId
    if (!portraitId || !portraits.has(portraitId)) return []
    return [[portraitId, isArrest(result) ? 'arrested' : 'served'] as const]
  })
  return { ...clients, ...Object.fromEntries(served) }
}

/** Makes the client one the bulletin affects: a higher amount, or the attack just aired. */
function fitBulletin(rng: Rng, claimCase: ClaimCase, bulletin: Bulletin, clock: number): ClaimCase {
  const { effect, affected } = bulletin
  const subject = caseTemplates.subjects.find(({ id }) => id === claimCase.polaroid?.subjectId)
  let { form, mapRecord } = claimCase
  if (affected?.minAmount) {
    const max = Math.min(subject?.maxAmount ?? Infinity, getActiveRules(claimCase.day)
      .flatMap(({ condition }) => (condition.type === 'max_amount' ? [condition.limit] : []))[0])
    form = { ...form, claimedAmount: randomAmount(rng, affected.minAmount, max) }
  }
  if (effect.type === 'add_incident') {
    const incident = {
      date: getDayConfig(claimCase.day).date,
      time: formatClock(clock),
      district: effect.district,
      address: effect.address,
    }
    form = { ...form, incident }
    mapRecord = { incident, superId: effect.superId, note: bulletinsData.mapNote }
  }
  return { ...claimCase, form, mapRecord }
}

/** Lets a fixed client tip the player off about a swindler still in line. */
export function nameSwindler(claimCase: ClaimCase, line: ClaimCase[]): ClaimCase {
  const swindler = line.find(({ expectedVerdict }) => expectedVerdict === 'fraud')
  if (!swindler) return claimCase
  const { dialogue } = claimCase
  return {
    ...claimCase,
    dialogue: {
      ...dialogue,
      statements: dialogue.statements.map((text) =>
        text.replace('{swindler}', swindler.claimant.name),
      ),
    },
  }
}
