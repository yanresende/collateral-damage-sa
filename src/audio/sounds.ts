import { Howl, Howler } from 'howler'
import { useSettingsStore } from '../store/settingsStore'

export type LoopName = 'theme' | 'ambience'
export type SoundName =
  | 'click'
  | 'toggle'
  | 'page'
  | 'paper'
  | 'stamp-grab'
  | 'stamp'
  | 'intercom'
  | 'error'
  | 'alarm'
  | 'cash'
  | 'newspaper'
  | 'eviction'
  | 'voice'

/** The files come from scripts/generate_sounds.py. */
const FILES = import.meta.glob<string>('../assets/sounds/*.wav', {
  eager: true,
  query: '?url',
  import: 'default',
})

const FADE_MS = 800
/** Papers that land together make a single sound. */
const REPEAT_GUARD_MS = 50

const howls = new Map<string, Howl>()
const lastPlayedAt = new Map<SoundName, number>()
let currentLoop: LoopName | null = null

function getHowl(name: SoundName | LoopName, loop = false): Howl {
  let howl = howls.get(name)
  if (!howl) {
    howl = new Howl({ src: FILES[`../assets/sounds/${name}.wav`], format: 'wav', loop })
    howls.set(name, howl)
  }
  return howl
}

/** `rate` changes speed and pitch together. */
export function playSound(name: SoundName, rate = 1) {
  const { effectsVolume, isMuted } = useSettingsStore.getState()
  const time = performance.now()
  if (isMuted || effectsVolume === 0) return
  if (time - (lastPlayedAt.get(name) ?? -Infinity) < REPEAT_GUARD_MS) return
  lastPlayedAt.set(name, time)

  const howl = getHowl(name)
  const id = howl.play()
  howl.volume(effectsVolume, id)
  howl.rate(rate, id)
}

export function playLoop(name: LoopName | null) {
  if (name === currentLoop) return
  const { musicVolume } = useSettingsStore.getState()

  if (currentLoop) {
    const ending = currentLoop
    const howl = getHowl(ending)
    howl.fade(howl.volume(), 0, FADE_MS)
    setTimeout(() => {
      if (currentLoop !== ending) howl.stop()
    }, FADE_MS)
  }
  currentLoop = name
  if (name) {
    const howl = getHowl(name, true)
    // Also cancels a play still waiting for the file or for the first click.
    howl.stop()
    howl.play()
    howl.fade(0, musicVolume, FADE_MS)
  }
}

export function applyVolume() {
  const { musicVolume, isMuted } = useSettingsStore.getState()
  Howler.mute(isMuted || document.hidden)
  if (currentLoop) getHowl(currentLoop).volume(musicVolume)
}

export function preloadSounds() {
  for (const path of Object.keys(FILES)) {
    const name = path.slice(path.lastIndexOf('/') + 1, -'.wav'.length) as SoundName | LoopName
    getHowl(name, name === 'theme' || name === 'ambience')
  }
}
