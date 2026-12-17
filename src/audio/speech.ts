import { playSound } from './sounds'

const SYLLABLE_MS = 85
const MAX_SYLLABLES = 14

let timers: ReturnType<typeof setTimeout>[] = []

export function stopSpeaking() {
  timers.forEach(clearTimeout)
  timers = []
}

/** Mumbles a line, in a pitch that is always the same for the same speaker. */
export function speak(speakerId: string, text: string, delay = 0) {
  stopSpeaking()
  const hash = [...speakerId].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7)
  const pitch = 0.75 + (hash % 70) / 100
  const syllables = Math.min(MAX_SYLLABLES, Math.ceil(text.length / 5))
  timers = Array.from({ length: syllables }, (_, index) =>
    setTimeout(
      () => playSound('voice', pitch * (0.92 + Math.random() * 0.16)),
      delay + index * SYLLABLE_MS,
    ),
  )
}
