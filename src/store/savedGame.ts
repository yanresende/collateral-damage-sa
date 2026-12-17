import { days } from '../data'
import type { GameState } from './gameStore'

const STORAGE_KEY = 'collateral-damage-save'

/** Raise it when a saved game from before would break the current code. */
const SAVE_VERSION = 3

/** What saves of this version may lack, because it came after them. */
const ADDED_LATER: Pick<GameState, 'ownedItems' | 'coffeeCaseId'> = {
  ownedItems: [],
  coffeeCaseId: null,
}

/** The game in progress in this browser, or null when there is none that can be resumed. */
export function loadSavedGame(): GameState | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (saved?.version !== SAVE_VERSION) return null
    return days.some(({ day }) => day === saved.game.day) ? { ...ADDED_LATER, ...saved.game } : null
  } catch {
    // Storage blocked by the browser, or its content was damaged.
    return null
  }
}

/** Keeps the game in progress, and forgets it once it ends. */
export function saveGame(game: GameState) {
  if (game.phase === 'title') return
  try {
    if (game.phase === 'finished' || game.phase === 'game_over') localStorage.removeItem(STORAGE_KEY)
    // JSON leaves the store's actions out.
    else localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: SAVE_VERSION, game }))
  } catch {
    // Without storage the game still runs; it just cannot be resumed.
  }
}
