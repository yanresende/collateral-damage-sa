import { create } from 'zustand'
import type { ScheduledBulletin } from '../types/game'

interface BulletinSlipState {
  /**
   * The bulletin of the shift whose note the player put away. Each shift draws its own, so a
   * replayed day shows the note again. Not saved: the note also comes back with the page.
   */
  putAwayFrom: ScheduledBulletin | null
  putAway: (bulletin: ScheduledBulletin) => void
  /** From the TV: the note of the bulletin comes back to the desk. */
  bringBack: () => void
}

export const useBulletinSlip = create<BulletinSlipState>()((set) => ({
  putAwayFrom: null,
  putAway: (bulletin) => set({ putAwayFrom: bulletin }),
  bringBack: () => set({ putAwayFrom: null }),
}))
