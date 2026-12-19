import { playSound } from '../../audio/sounds'
import { useGameStore } from '../../store/gameStore'
import type { DeskNote } from '../../types/game'
import { familyData } from '../../data'
import { getDrawingUrl, px } from '../office'

const NEWSPRINT = '#e6e0cc'
const INK = '#24201c'

/** A paper that landed on the desk. With a choice, it can only be put away after the answer. */
export function DeskNotePaper({ note, onClose }: { note: DeskNote; onClose: () => void }) {
  const { choice } = note
  const answer = useGameStore((state) => state.storyVerdicts[note.caseId])
  const answerNote = useGameStore((state) => state.answerNote)
  const isWaiting = choice !== undefined && !answer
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
      {!isWaiting && (
        <button
          type="button"
          aria-label={note.closeLabel}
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
      {note.picture && (
        <img
          src={getDrawingUrl(note.picture)}
          alt={familyData.drawingAlt[note.picture]}
          draggable={false}
          className="mx-auto border-outline"
          style={{ marginTop: px(12), height: px(230), borderWidth: px(4) }}
        />
      )}
      {note.lines.map((line) => (
        <p key={line} style={{ marginTop: px(10), fontSize: px(27), lineHeight: px(30) }}>
          {line}
        </p>
      ))}
      {isWaiting && (
        <div className="flex justify-between" style={{ marginTop: px(18), gap: px(16) }}>
          <button
            type="button"
            onClick={() => {
              playSound('paper')
              answerNote(note.caseId, 'approved')
            }}
            className="flex-1 border-outline bg-[#2b5f7a] font-display text-[#f3ead6] hover:brightness-110"
            style={{ padding: px(10), borderWidth: px(4), fontSize: px(28) }}
          >
            {choice.approved.label}
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('paper-drag')
              answerNote(note.caseId, 'denied')
            }}
            className="flex-1 border-outline bg-[#9b2f25] font-display text-[#f3ead6] hover:brightness-110"
            style={{ padding: px(10), borderWidth: px(4), fontSize: px(28) }}
          >
            {choice.denied.label}
          </button>
        </div>
      )}
      {choice && (answer === 'approved' || answer === 'denied') && (
        <p className="italic" style={{ marginTop: px(16), fontSize: px(27), lineHeight: px(30) }}>
          {choice[answer].result}
        </p>
      )}
    </article>
  )
}
