import { beforeEach, describe, expect, it } from 'vitest'
import { useGameStore } from '../store/gameStore'
import type { Verdict } from '../types/game'
import { getCues, getLoop, type Cue } from './cues'

/** Runs an action on the store and returns the sounds it makes. */
function cuesOf(action: () => void): string[] {
  const cues: Cue[] = []
  const unsubscribe = useGameStore.subscribe((next, previous) => {
    cues.push(...getCues(previous, next))
  })
  action()
  unsubscribe()
  return cues.map(({ sound }) => sound)
}

const game = () => useGameStore.getState()
const currentCase = () => game().cases[game().caseIndex]

function decide(verdict: Verdict) {
  if (verdict === 'denied') {
    game().decide({ verdict, citedRuleId: currentCase().violatedRuleIds[0] })
  } else if (verdict === 'settlement') {
    game().decide({ verdict, rate: 40 })
  } else game().decide({ verdict })
}

describe('getCues', () => {
  beforeEach(() => game().startGame(7))

  it('plays a sound at each change of screen', () => {
    expect(cuesOf(() => game().startGame(7))).toEqual([])
    expect(cuesOf(() => game().startShift())).toEqual([])
    expect(cuesOf(() => game().callNextClient())).toEqual(['intercom'])
    for (let second = 0; second < 480; second++) expect(cuesOf(() => game().tick())).toEqual([])
    while (game().phase === 'shift') {
      expect(cuesOf(() => decide(currentCase().expectedVerdict))[0]).toBe('stamp')
      const wasWrong = game().results.at(-1)?.isCorrect === false
      const cues = cuesOf(() => game().callNextClient())
      const change = game().phase === 'shift' ? 'intercom' : 'cash'
      expect(cues).toEqual(wasWrong ? [change, 'error'] : [change])
    }
    // The evening the shop opens.
    useGameStore.setState({ balance: 300, day: 4 })
    expect(cuesOf(() => game().closeDay())).toEqual(['paper'])
    expect(cuesOf(() => game().buyItem('cork-notes'))).toEqual(['cash'])
    expect(cuesOf(() => game().leaveShop())).toEqual(['newspaper'])
  })

  it('brings the error slip only when the next client is called', () => {
    game().startShift()
    game().callNextClient()
    const wrong = currentCase().expectedVerdict === 'approved' ? 'denied' : 'approved'
    expect(
      cuesOf(() =>
        game().decide(
          wrong === 'denied' ? { verdict: wrong, citedRuleId: 'none' } : { verdict: wrong },
        ),
      ),
    ).toEqual(['stamp'])
    expect(cuesOf(() => game().callNextClient())).toEqual(['intercom', 'error'])
  })

  it('calls security for any fraud stamp, right or wrong', () => {
    useGameStore.setState({ phase: 'shop' })
    game().leaveShop()
    game().startShift()
    game().callNextClient()
    while (currentCase().expectedVerdict !== 'fraud') {
      decide(currentCase().expectedVerdict)
      game().callNextClient()
    }
    expect(cuesOf(() => decide('fraud'))).toEqual(['stamp', 'alarm'])
    game().callNextClient()
    while (currentCase().expectedVerdict === 'fraud') {
      decide('fraud')
      game().callNextClient()
    }
    expect(cuesOf(() => decide('fraud'))).toEqual(['stamp', 'alarm'])
  })

  it('keeps one song for the paperwork of the night', () => {
    expect(getLoop('title')).toBe('theme')
    expect(getLoop('shift')).toBe('ambience')
    expect(getLoop('closing')).toBe('closing-theme')
    expect(getLoop('shop')).toBe('closing-theme')
    expect(getLoop('briefing')).toBe('theme')
    expect(getLoop('game_over')).toBeNull()
  })

  it('has a file for every sound', () => {
    const files = Object.keys(import.meta.glob('../assets/sounds/*.{wav,mp3}'))
    const names = files.map((path) => path.slice(path.lastIndexOf('/') + 1, -'.wav'.length))
    expect(names.sort()).toEqual([
      'alarm',
      'ambience',
      'cash',
      'click',
      'closing-theme',
      'error',
      'eviction',
      'intercom',
      'newspaper',
      'page',
      'paper',
      'paper-drag',
      'stamp',
      'stamp-grab',
      'theme',
      'toggle',
      'voice',
    ])
  })
})
