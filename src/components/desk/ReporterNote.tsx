import { playSound } from '../../audio/sounds'
import { reporter } from '../../data'
import type { ReporterData } from '../../types/game'
import { px } from '../office'

const NEWSPRINT = '#e6e0cc'
const INK = '#24201c'

/** Folded note from Vera Lins (day 14) or confidential dossier (day 27): keep/leak or shred. */
export function ReporterNote({
  data = reporter,
  closeLabel = 'Guardar o bilhete da repórter',
  answer,
  onAnswer,
  onClose,
}: {
  data?: ReporterData
  closeLabel?: string
  /** Null while the player has not decided. */
  answer: boolean | null
  onAnswer: (isKept: boolean) => void
  onClose: () => void
}) {
  const { note } = data
  return (
    <article
      aria-label={note.title}
      className="relative -rotate-1 border-outline text-page-ink"
      style={{
        width: px(580),
        padding: px(22),
        borderWidth: px(4),
        backgroundColor: NEWSPRINT,
        boxShadow: `${px(12)} ${px(12)} 0 rgb(0 0 0 / 0.35)`,
        color: INK,
      }}
    >
      {answer !== null && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="absolute font-display leading-none hover:brightness-125"
          style={{ top: px(10), right: px(16), fontSize: px(40) }}
        >
          X
        </button>
      )}
      <h2 className="font-display" style={{ fontSize: px(36), lineHeight: 1 }}>
        {note.title}
      </h2>
      {note.lines.map((line) => (
        <p key={line} style={{ marginTop: px(10), fontSize: px(27), lineHeight: px(30) }}>
          {line}
        </p>
      ))}
      {answer === null ? (
        <div className="flex justify-between" style={{ marginTop: px(18), gap: px(16) }}>
          <button
            type="button"
            onClick={() => {
              playSound('paper')
              onAnswer(true)
            }}
            className="flex-1 border-outline bg-[#2b5f7a] font-display text-[#f3ead6] hover:brightness-110"
            style={{ padding: px(10), borderWidth: px(4), fontSize: px(28) }}
          >
            {note.keep}
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('paper-drag')
              onAnswer(false)
            }}
            className="flex-1 border-outline bg-[#9b2f25] font-display text-[#f3ead6] hover:brightness-110"
            style={{ padding: px(10), borderWidth: px(4), fontSize: px(28) }}
          >
            {note.shred}
          </button>
        </div>
      ) : (
        <p className="italic" style={{ marginTop: px(16), fontSize: px(27), lineHeight: px(30) }}>
          {answer ? note.kept : note.shredded}
        </p>
      )}
    </article>
  )
}
