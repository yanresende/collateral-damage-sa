import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClaimCase, Decision } from '../types/game'
import { getBranchLabel } from '../engine/calendar'
import { FACT_FIELDS } from '../engine/inspection'
import { loadCalendar, MAX_BRANCHES } from './calendar'
import { selectCurrentCase, useGameStore } from './gameStore'

const game = () => useGameStore.getState()
const FRANKIE = 'day3-frankie-reyes'

const byTheManual = ({ expectedVerdict, violatedRuleIds }: ClaimCase): Decision =>
  expectedVerdict === 'denied'
    ? { verdict: 'denied', citedRuleId: violatedRuleIds[0] }
    : expectedVerdict === 'settlement'
      ? { verdict: 'settlement', rate: 40 }
      : { verdict: expectedVerdict }

/** Plays a day of a few clients and goes on to the next newspaper. */
function playDay(choose: (claim: ClaimCase) => Decision = byTheManual) {
  game().startShift()
  game().callNextClient()
  for (let claim = selectCurrentCase(game()); claim; claim = selectCurrentCase(game())) {
    for (let second = 0; second < 100; second++) game().tick()
    claim.dialogue.testimony?.forEach(
      ({ isWrong, fact }, index) => isWrong && game().inspect(`line:${index}`, FACT_FIELDS[fact]),
    )
    game().decide(choose(claim))
    game().callNextClient()
  }
  game().closeDay()
  if (game().phase === 'shop') game().leaveShop()
}

const spareFrankie = (claim: ClaimCase): Decision =>
  claim.id === FRANKIE ? { verdict: 'approved' } : byTheManual(claim)

describe('calendar', () => {
  beforeEach(() => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    })
    game().startGame(42)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('keeps the morning of each day reached', () => {
    playDay()
    playDay()
    const [branch] = loadCalendar().branches
    expect(Object.keys(branch.mornings)).toEqual(['1', '2', '3'])
    expect(branch.mornings[1]).toMatchObject({ day: 1, phase: 'briefing', line: [], cases: [] })
    expect(branch.mornings[3]?.balance).toBe(game().balance)
  })

  it('replays a day with the same story and other drawn clients, keeping the old branch', () => {
    for (let day = 1; day <= 3; day++) playDay()
    const { branches } = loadCalendar()
    const firstLine = branches[0].mornings[3]
    expect(game().storyVerdicts[FRANKIE]).toBe('denied')

    game().replayDay(branches[0].id, 3)
    expect(game()).toMatchObject({ phase: 'briefing', day: 3, balance: firstLine?.balance })
    expect(game().visits.map(({ claimCase }) => claimCase.id)).toEqual([FRANKIE])
    expect(game().seed).not.toBe(firstLine?.seed)
    playDay(spareFrankie)

    const calendar = loadCalendar()
    expect(calendar.branches).toHaveLength(2)
    expect(calendar.currentId).toBe(calendar.branches[1].id)
    const [denied, spared] = calendar.branches.map(({ verdicts }) => verdicts)
    expect(getBranchLabel(denied, [spared])).toBe('Frankie negado')
    expect(getBranchLabel(spared, [denied])).toBe('Frankie aprovado')
    expect(game().visits[0].claimCase.id).toBe('day4-frankie-returns')
  })

  it('takes up a branch again when it never went past that morning', () => {
    playDay()
    const [{ id }] = loadCalendar().branches
    game().replayDay(id, 2)
    expect(loadCalendar().branches).toHaveLength(1)
    game().replayDay(id, 1)
    expect(loadCalendar().branches).toHaveLength(2)
  })

  it('remembers the endings, even after eviction', () => {
    playDay(() => ({ verdict: 'denied', citedRuleId: 'nope' }))
    expect(game().phase).toBe('game_over')
    const calendar = loadCalendar()
    expect(calendar.endingsSeen).toEqual(['evicted'])
    expect(calendar.branches[0].ending).toEqual({ id: 'evicted', day: 1 })

    game().replayDay(calendar.branches[0].id, 1)
    expect(game().phase).toBe('briefing')
    expect(loadCalendar()).toMatchObject({ endingsSeen: ['evicted'], branches: [{ ending: null }] })
  })

  it('tells a dismissal from an eviction', () => {
    useGameStore.setState({ phase: 'game_over', day: 12, balance: 200 })
    expect(loadCalendar()).toMatchObject({ endingsSeen: ['fired'], branches: [{ ending: { id: 'fired', day: 12 } }] })
  })

  it('names no branch that differs only in the drawn clients', () => {
    expect(getBranchLabel({ [FRANKIE]: 'denied' }, [{ [FRANKIE]: 'denied' }, {}])).toBeNull()
  })

  it('keeps only the newest branches, and always the current one', () => {
    for (let i = 0; i < MAX_BRANCHES + 2; i++) game().startGame(i)
    const calendar = loadCalendar()
    expect(calendar.branches).toHaveLength(MAX_BRANCHES)
    expect(calendar.branches.at(-1)?.id).toBe(calendar.currentId)
  })
})
