import { getAiredBulletin } from '../engine/bulletins'
import type { GameState } from '../store/gameStore'
import type { LoopName, SoundName } from './sounds'

export interface Cue {
  sound: SoundName
  /** Milliseconds after the change. */
  delay: number
}

const now = (sound: SoundName): Cue[] => [{ sound, delay: 0 }]

/** The error slip arrives when the client leaves, not when the form is stamped. */
const errorSlip = ({ results, caseIndex }: GameState): Cue[] =>
  results[caseIndex]?.isCorrect === false ? [{ sound: 'error', delay: 600 }] : []

/** Which sounds a change in the game state makes. */
export function getCues(previous: GameState, next: GameState): Cue[] {
  if (next.phase !== previous.phase) {
    switch (next.phase) {
      case 'briefing':
      case 'finished':
        return now('newspaper')
      case 'shop':
        return now('paper')
      case 'closing':
        return [...now('cash'), ...errorSlip(previous)]
      case 'game_over':
        return now('eviction')
      default:
        return []
    }
  }
  if (next.ownedItems.length > previous.ownedItems.length) return now('cash')
  if (next.phase !== 'shift') return []
  if (next.caseIndex !== previous.caseIndex) return [...now('intercom'), ...errorSlip(previous)]
  // The TV bulletin airs.
  if (getAiredBulletin(next.bulletin, next.clock) && !getAiredBulletin(previous.bulletin, previous.clock)) {
    return now('alarm')
  }

  if (next.results.length > previous.results.length) {
    const { decision } = next.results[next.results.length - 1]
    // Security is called for any fraud: the alarm does not tell whether it was one.
    if (decision.verdict === 'fraud') return [...now('stamp'), { sound: 'alarm', delay: 350 }]
    return now('stamp')
  }
  return []
}

/** Background loop of each phase; the eviction notice plays over silence. */
export function getLoop(phase: GameState['phase']): LoopName | null {
  if (phase === 'shift' || phase === 'last_night') return 'ambience'
  if (phase === 'closing' || phase === 'shop') return 'closing-theme'
  return phase === 'game_over' ? null : 'theme'
}
