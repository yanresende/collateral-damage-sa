import { caseTemplates } from '../data'
import { formatDate, formatMoney } from '../components/format'
import type {
  CaseDialogue,
  ClaimCase,
  ClaimForm,
  Decision,
  Super,
  TestimonyFact,
  TestimonyLine,
} from '../types/game'
import { createRng, deal, pick, randomInt, shuffle, type Rng } from './rng'

const FACTS: TestimonyFact[] = ['date', 'time', 'district', 'address', 'super', 'amount']
const FACTS_PER_CLIENT = 3
/** One in three drawn clients gets something wrong, in random order. */
const SLIP_TURNS = [true, false, false]

export const withArticle = (name: string): string =>
  name.startsWith('O ') ? `o ${name.slice(2)}` : `${name.startsWith('Dama') ? 'a' : 'o'} ${name}`

const inDistrict = (district: string): string =>
  `${/^(Zona|Vila)/.test(district) ? 'na' : 'no'} ${district}`

const shortDate = (isoDate: string): string => formatDate(isoDate).slice(0, 5)

/** The fact as the client says it when the form is right. */
function getFormValue(form: ClaimForm, fact: TestimonyFact, supers: Super[]): string {
  const { incident } = form
  switch (fact) {
    case 'date':
      return shortDate(incident.date)
    case 'time':
      return incident.time
    case 'district':
      return inDistrict(incident.district)
    case 'address':
      return incident.address
    case 'super':
      return withArticle(supers.find(({ id }) => id === form.claimedSuperId)?.name ?? '')
    case 'amount':
      return formatMoney(form.claimedAmount)
  }
}

/** Something else of the same kind, always different from the form. */
function getWrongValue(rng: Rng, form: ClaimForm, fact: TestimonyFact, supers: Super[]): string {
  const { incident } = form
  const { locations } = caseTemplates
  switch (fact) {
    case 'date': {
      const date = new Date(`${incident.date}T00:00:00Z`)
      date.setUTCDate(date.getUTCDate() - randomInt(rng, 1, 5))
      return shortDate(date.toISOString().slice(0, 10))
    }
    case 'time': {
      const hour = (Number(incident.time.slice(0, 2)) + randomInt(rng, 2, 22)) % 24
      return `${String(hour).padStart(2, '0')}${incident.time.slice(2)}`
    }
    case 'district':
      return inDistrict(
        pick(rng, locations.filter(({ district }) => district !== incident.district)).district,
      )
    case 'address':
      return pick(rng, locations.filter(({ address }) => address !== incident.address)).address
    case 'super':
      return withArticle(pick(rng, supers.filter(({ id }) => id !== form.claimedSuperId)).name)
    case 'amount':
      return formatMoney(form.claimedAmount + randomInt(rng, 2, 12) * 500)
  }
}

/**
 * What a drawn client states about the form they handed in. Who is telling the truth and who is
 * not slips up equally often, so a slip is never a sign of fraud: it only has to be contested.
 * `supers` are the ones the player already knows.
 */
export function createTestimony(
  form: ClaimForm,
  supers: Super[],
  daySeed: number,
  turn: number,
): TestimonyLine[] {
  const rng = createRng(daySeed * 2003 + turn * 31 + 5)
  const { testimony } = caseTemplates.dialogue
  const known = supers.some(({ id }) => id !== form.claimedSuperId)
  const facts = shuffle(rng, known ? FACTS : FACTS.filter((fact) => fact !== 'super')).slice(0, FACTS_PER_CLIENT)
  const slip = deal(SLIP_TURNS, daySeed + 23, turn) ? pick(rng, facts) : null

  return facts.map((fact) => {
    const isWrong = fact === slip
    const formValue = getFormValue(form, fact, supers)
    const value = isWrong ? getWrongValue(rng, form, fact, supers) : formValue
    return {
      fact,
      text: pick(rng, testimony.lines[fact]).replace('{value}', value),
      isWrong,
      challenge: testimony.challenge.replace('{value}', formValue),
      reply: pick(rng, testimony.corrections).replace('{value}', formValue),
    }
  })
}

export interface SpokenLine {
  text: string
  /** Place in `dialogue.testimony`, for the lines that can be contested. */
  testimonyIndex: number | null
}

/** Everything the client says before the stamp, in order. */
export function getSpokenLines({ greeting, testimony = [], statements }: CaseDialogue): SpokenLine[] {
  return [
    { text: greeting, testimonyIndex: null },
    ...testimony.map(({ text }, testimonyIndex) => ({ text, testimonyIndex })),
    ...statements.map((text) => ({ text, testimonyIndex: null })),
  ]
}

/** The slip the player paid for without contesting it, if any. */
export function getMissedSlip(
  { dialogue }: Pick<ClaimCase, 'dialogue'>,
  { verdict }: Decision,
  contested: number[],
): TestimonyLine | undefined {
  if (verdict !== 'approved' && verdict !== 'settlement') return undefined
  return dialogue.testimony?.find(({ isWrong }, index) => isWrong && !contested.includes(index))
}
