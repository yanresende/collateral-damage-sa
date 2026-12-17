import { useGameStore } from '../store/gameStore'
import { useSettingsStore } from '../store/settingsStore'
import { getCues, getLoop } from './cues'
import { applyVolume, playLoop, playSound, preloadSounds, type SoundName } from './sounds'

/**
 * Buttons click by default. `data-sound` picks another sound, and `data-sound="none"`
 * is for buttons whose effect on the game already makes one (see cues.ts).
 */
function onClick(event: MouseEvent) {
  const control = (event.target as Element).closest<HTMLElement>('button, input[type="checkbox"]')
  const sound = control?.dataset.sound ?? 'click'
  if (control && sound !== 'none') playSound(sound as SoundName)
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key.toLowerCase() === 'm' && !event.repeat && !event.ctrlKey && !event.metaKey) {
    useSettingsStore.getState().toggleMute()
  }
}

/** Connects the game to its sounds. Returns the function that disconnects it. */
export function startAudio() {
  preloadSounds()
  applyVolume()
  playLoop(getLoop(useGameStore.getState().phase))

  const unsubscribeGame = useGameStore.subscribe((next, previous) => {
    for (const { sound, delay } of getCues(previous, next)) {
      if (delay) setTimeout(() => playSound(sound), delay)
      else playSound(sound)
    }
    playLoop(getLoop(next.phase))
  })
  const unsubscribeSettings = useSettingsStore.subscribe(applyVolume)
  document.addEventListener('click', onClick)
  document.addEventListener('keydown', onKeyDown)
  document.addEventListener('visibilitychange', applyVolume)

  return () => {
    unsubscribeGame()
    unsubscribeSettings()
    document.removeEventListener('click', onClick)
    document.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('visibilitychange', applyVolume)
    playLoop(null)
  }
}
