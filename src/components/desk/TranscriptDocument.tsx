import { getSpokenLines } from '../../engine/testimony'
import { useConversation } from '../../store/conversation'
import { useGameStore } from '../../store/gameStore'
import type { Challenge, ClaimCase, Verdict } from '../../types/game'
import { px } from '../office'

function Exchange({ question, reply }: Challenge) {
  return (
    <div style={{ paddingLeft: px(20) }}>
      <p className="text-[#2440a0]">Você: {question}</p>
      <p>{reply}</p>
    </div>
  )
}

interface TranscriptDocumentProps {
  claimCase: ClaimCase | null
  verdict: Verdict | null
}

/** Everything said at the booth. The lines about the form can be pointed at in the inspection. */
export function TranscriptDocument({ claimCase, verdict }: TranscriptDocumentProps) {
  const spoken = useConversation((state) => state.spoken)
  const challenges = useGameStore((state) => state.challenges)

  const lines = claimCase ? getSpokenLines(claimCase.dialogue) : []
  const heard = verdict ? lines : lines.slice(0, spoken)
  const reaction = verdict && claimCase?.dialogue.reactions[verdict]

  return (
    <article
      aria-label="Transcrição das falas"
      aria-busy={heard.length < lines.length}
      className="border-outline bg-[#f4efdf] text-page-ink"
      style={{
        width: px(560),
        borderWidth: px(4),
        padding: px(18),
        boxShadow: `${px(12)} ${px(12)} 0 rgb(0 0 0 / 0.35)`,
        fontSize: px(26),
        lineHeight: px(28),
      }}
    >
      <header className="border-page-label" style={{ borderBottomWidth: px(3), paddingBottom: px(6) }}>
        <h2 className="font-display" style={{ fontSize: px(32), lineHeight: 1 }}>
          TRANSCRIÇÃO
        </h2>
        <p className="text-page-label" style={{ marginTop: px(4), fontSize: px(22), lineHeight: 1 }}>
          Não bate com o formulário? Aperte INSPECIONAR.
        </p>
      </header>
      {!claimCase && <p style={{ marginTop: px(12) }}>Ninguém no guichê.</p>}
      <ol className="flex flex-col" style={{ marginTop: px(10), gap: px(8) }}>
        {heard.map(({ text, testimonyIndex }, index) => {
          const id = `line:${testimonyIndex}`
          const challenge = challenges.find((other) => other.id === id)
          return (
            <li key={index}>
              <p
                data-inspect={testimonyIndex === null ? undefined : id}
                className={`w-fit ${challenge ? 'line-through opacity-60' : ''}`}
              >
                {text}
              </p>
              {challenge && <Exchange {...challenge} />}
            </li>
          )
        })}
        {challenges
          .filter(({ id }) => !id.startsWith('line:'))
          .map((challenge) => (
            <li key={challenge.id}>
              <Exchange {...challenge} />
            </li>
          ))}
        {reaction && <li>{reaction}</li>}
      </ol>
    </article>
  )
}
