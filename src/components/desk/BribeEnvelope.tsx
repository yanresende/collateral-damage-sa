import { bribe } from '../../data'
import { formatMoney } from '../format'
import { px } from '../office'

const KRAFT = '#c9a46a'
const INK = '#2e261c'

/** The envelope of the bribe: keep it or send it back. Afterwards it says what happened. */
export function BribeEnvelope({
  answer,
  onAnswer,
  onClose,
}: {
  /** Null while the player has not decided. */
  answer: boolean | null
  onAnswer: (isKept: boolean) => void
  onClose: () => void
}) {
  const { note } = bribe
  const button = 'font-display border-outline hover:brightness-110'
  return (
    <article
      aria-label={note.title}
      className="relative rotate-1 text-page-ink"
      style={{
        width: px(560),
        padding: px(22),
        backgroundColor: KRAFT,
        boxShadow: `${px(12)} ${px(12)} 0 rgb(0 0 0 / 0.35)`,
        color: INK,
      }}
    >
      {answer !== null && (
        <button
          type="button"
          aria-label="Guardar o envelope"
          onClick={onClose}
          className="absolute font-display leading-none hover:brightness-125"
          style={{ top: px(10), right: px(16), fontSize: px(40) }}
        >
          X
        </button>
      )}
      <h2 className="font-display" style={{ fontSize: px(40), lineHeight: 1 }}>
        {note.title} · {formatMoney(bribe.amount)}
      </h2>
      {note.lines.map((line) => (
        <p key={line} style={{ marginTop: px(10), fontSize: px(28), lineHeight: px(30) }}>
          {line}
        </p>
      ))}
      {answer === null ? (
        <div className="flex justify-between" style={{ marginTop: px(18), gap: px(16) }}>
          {[
            { label: note.accept, isKept: true, color: '#3f7a3a' },
            { label: note.refuse, isKept: false, color: '#9b2f25' },
          ].map(({ label, isKept, color }) => (
            <button
              key={label}
              type="button"
              onClick={() => onAnswer(isKept)}
              className={button}
              style={{
                flex: 1,
                padding: px(10),
                borderWidth: px(4),
                backgroundColor: color,
                color: '#f3ead6',
                fontSize: px(30),
              }}
            >
              {label}
            </button>
          ))}
        </div>
      ) : (
        <p className="italic" style={{ marginTop: px(16), fontSize: px(28), lineHeight: px(30) }}>
          {answer ? note.accepted : note.refused}
        </p>
      )}
    </article>
  )
}
