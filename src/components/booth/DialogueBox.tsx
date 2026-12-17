import { useEffect, useEffectEvent, useState } from 'react'
import { speak, stopSpeaking } from '../../audio/speech'
import type { ClaimCase, Verdict } from '../../types/game'
import { box, px } from '../office'

interface DialogueBoxProps {
  claimCase: ClaimCase
  /** Set once the case is stamped; the claimant then reacts. */
  verdict: Verdict | null
}

/** Mount with `key={claimCase.id}` so each client starts from the greeting. */
export function DialogueBox({ claimCase, verdict }: DialogueBoxProps) {
  const [lineIndex, setLineIndex] = useState(0)
  const { claimant, dialogue } = claimCase
  const lines = [dialogue.greeting, ...dialogue.statements]
  const text = (verdict && dialogue.reactions[verdict]) ?? lines[lineIndex]
  const isLong = text.length > 60

  // The greeting waits for the intercom; the reaction waits for the stamp.
  const speakText = useEffectEvent(() => speak(claimant.portraitId, text, 600))
  useEffect(() => {
    speakText()
    return stopSpeaking
  }, [verdict])

  const showNextLine = () => {
    const nextIndex = (lineIndex + 1) % lines.length
    setLineIndex(nextIndex)
    speak(claimant.portraitId, lines[nextIndex])
  }

  return (
    <section aria-label="Diálogo">
      <div
        className="flex items-center justify-center gap-[0.3em] overflow-hidden border-outline bg-page font-display whitespace-nowrap text-outline"
        style={{ ...box(36, 397, 372, 30), fontSize: px(20), lineHeight: 1, borderWidth: px(2) }}
      >
        <h2>{claimant.name}</h2>
        <p>· {claimant.occupation}</p>
      </div>
      {/* Long lines make the bubble grow upwards, away from the name plate. */}
      <div
        className="flex flex-col border-outline bg-page text-page-ink"
        style={{
          ...box(266, 0, 208),
          top: undefined,
          bottom: px(-372),
          minHeight: px(150),
          borderWidth: px(4),
          padding: `${px(8)} ${px(10)}`,
        }}
      >
        <p
          className="flex-1 break-words"
          style={{ fontSize: px(isLong ? 24 : 27), lineHeight: px(isLong ? 24 : 28) }}
          aria-live="polite"
        >
          {text}
        </p>
        {!verdict && (
          <button
            type="button"
            data-sound="none"
            onClick={showNextLine}
            className="mt-[0.25rem] self-start text-page-red hover:text-outline"
            style={{ fontSize: px(25), lineHeight: 1 }}
          >
            {lineIndex + 1 < lines.length ? 'Continuar ▸' : 'Ouvir de novo ↺'}
          </button>
        )}
      </div>
    </section>
  )
}
