import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useEffectEvent } from 'react'
import { speak, stopSpeaking } from '../../audio/speech'
import { getSpokenLines } from '../../engine/testimony'
import { useConversation } from '../../store/conversation'
import { useGameStore } from '../../store/gameStore'
import type { ClaimCase, Verdict } from '../../types/game'
import { box, px } from '../office'

/** Two bubbles fit in the booth only when both lines are short. */
const MAX_PAIR_LENGTH = 64

/** Long enough to read the line without hurry. */
const getSpeechMs = (text: string): number => 1400 + text.length * 55

interface DialogueBoxProps {
  claimCase: ClaimCase
  /** Set once the case is stamped; the claimant then reacts. */
  verdict: Verdict | null
}

/** The client talks without being asked. Mount with `key={claimCase.id}`. */
export function DialogueBox({ claimCase, verdict }: DialogueBoxProps) {
  const { spoken, focus, start, advance } = useConversation()
  const challenge = useGameStore((state) => state.challenges.at(-1))
  const { claimant, dialogue } = claimCase
  const lines = getSpokenLines(dialogue)

  const bubbles: { key: string; text: string; testimonyIndex?: number | null }[] = []
  if (verdict) {
    bubbles.push({ key: 'reaction', text: dialogue.reactions[verdict] ?? lines[0].text })
  } else if (challenge && (focus === 'question' || focus === 'reply')) {
    bubbles.push({ key: `${focus}-${challenge.id}`, text: challenge[focus] })
  } else if (focus === 'line') {
    const shown = lines.slice(Math.max(0, spoken - 2), spoken)
    const isPair = shown.map(({ text }) => text).join('').length <= MAX_PAIR_LENGTH
    const first = Math.max(0, spoken - 2)
    shown.forEach((line, place) => {
      if (isPair || place === shown.length - 1) bubbles.push({ key: `line-${first + place}`, ...line })
    })
  }
  const current = bubbles.at(-1)
  const isInspector = !verdict && focus === 'question'

  useEffect(() => start(), [start])

  const talk = useEffectEvent(() => {
    if (!current) return
    // The greeting waits for the intercom; the reaction waits for the stamp.
    speak(isInspector ? 'inspector' : claimant.portraitId, current.text, current.key === 'line-0' || verdict ? 600 : 0)
    if (verdict) return
    return setTimeout(() => advance(lines.length), getSpeechMs(current.text))
  })
  useEffect(() => {
    const timer = talk()
    return () => {
      clearTimeout(timer)
      stopSpeaking()
    }
  }, [current?.key])

  return (
    <section aria-label="Diálogo">
      <div
        className="flex items-center justify-center gap-[0.3em] overflow-hidden border-outline bg-page font-display whitespace-nowrap text-outline"
        style={{ ...box(36, 397, 372, 30), fontSize: px(20), lineHeight: 1, borderWidth: px(2) }}
      >
        <h2>{claimant.name}</h2>
        <p>· {claimant.occupation}</p>
      </div>
      {/* Bubbles pile up from the bottom, away from the name plate. */}
      <div
        className="pointer-events-none flex flex-col"
        style={{ ...box(266, 0, 208), top: undefined, bottom: px(-372), gap: px(8) }}
        aria-live="polite"
      >
        <AnimatePresence mode="popLayout">
          {bubbles.map(({ key, text, testimonyIndex = null }) => {
            const isCurrent = key === current?.key
            return (
              <motion.button
                key={key}
                type="button"
                data-sound="none"
                data-inspect={testimonyIndex === null ? undefined : `line:${testimonyIndex}`}
                disabled={!isCurrent || verdict !== null}
                title={verdict ? undefined : 'Clique para apressar'}
                onClick={() => advance(lines.length)}
                layout="position"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: isCurrent ? 1 : 0.5, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto block w-full border-outline text-left break-words ${
                  isInspector ? 'bg-[#26384f] text-[#f3ead6]' : 'bg-page text-page-ink'
                }`}
                style={{
                  borderWidth: px(4),
                  padding: `${px(8)} ${px(10)}`,
                  fontSize: px(24),
                  lineHeight: px(25),
                }}
              >
                {isInspector && <span className="block text-[#ffb13a]">Você</span>}
                {text}
              </motion.button>
            )
          })}
        </AnimatePresence>
      </div>
    </section>
  )
}
