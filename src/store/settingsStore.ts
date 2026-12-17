import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SettingsState {
  /** Volumes go from 0 to 1. Music covers the office ambience too. */
  musicVolume: number
  effectsVolume: number
  isMuted: boolean
  setMusicVolume: (volume: number) => void
  setEffectsVolume: (volume: number) => void
  toggleMute: () => void
}

/** Player preferences, kept in the browser between visits. */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      musicVolume: 0.5,
      effectsVolume: 0.8,
      isMuted: false,
      setMusicVolume: (musicVolume) => set({ musicVolume }),
      setEffectsVolume: (effectsVolume) => set({ effectsVolume }),
      toggleMute: () => set(({ isMuted }) => ({ isMuted: !isMuted })),
    }),
    { name: 'collateral-damage-settings' },
  ),
)
