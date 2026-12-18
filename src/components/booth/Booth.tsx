import { selectCurrentCase, selectWaitingClients, useGameStore } from '../../store/gameStore'
import { useConversation } from '../../store/conversation'
import { box, getSpriteUrl, pieceBox, px } from '../office'
import { OfficeSprite, OfficeText } from '../OfficeSprite'
import { VERDICT_MOODS } from '../verdicts'
import { BoothPortrait } from './ClaimantPortrait'
import { DialogueBox } from './DialogueBox'

export function Booth() {
  const claimCase = useGameStore(selectCurrentCase)
  const verdict = useGameStore((state) => state.results[state.caseIndex]?.decision.verdict ?? null)
  const hasArmoredGlass = useGameStore((state) => state.ownedItems.includes('armored-glass'))
  const waiting = useGameStore(selectWaitingClients)

  const isTranscriptOpen = useConversation((state) => state.isTranscriptOpen)
  const toggleTranscript = useConversation((state) => state.toggleTranscript)

  return (
    <>
      <OfficeSprite id="guiche_moldura" />
      {claimCase && (
        <BoothPortrait claimant={claimCase.claimant} mood={verdict && VERDICT_MOODS[verdict]} />
      )}
      <OfficeSprite id="guiche_vidro_e_bancada" />
      {hasArmoredGlass && (
        <img
          src={getSpriteUrl('cliente/vidro_blindado.png')}
          alt=""
          draggable={false}
          className="pointer-events-none max-w-none"
          style={pieceBox('guiche_vidro_e_bancada')}
        />
      )}
      {/* Above the window, since the speech bubble reaches over it. */}
      <div style={{ ...box(0, 0), zIndex: 25 }}>
        <OfficeText
          x={300}
          y={101}
          width={108}
          size={25}
          font="display"
          color="#ffb13a"
          className="text-center"
        >
          FILA: {waiting}
        </OfficeText>
        <button
          type="button"
          aria-pressed={isTranscriptOpen}
          data-sound="toggle"
          onClick={toggleTranscript}
          className={`border-outline font-display hover:brightness-125 ${
            isTranscriptOpen ? 'bg-[#6b4d2b] text-[#ffb13a]' : 'bg-[#3c3830] text-[#e6dec8]'
          }`}
          style={{ ...box(27, 81, 96, 36), borderWidth: px(3), fontSize: px(22), lineHeight: 1 }}
        >
          FALAS
        </button>
        {claimCase && <DialogueBox key={claimCase.id} claimCase={claimCase} verdict={verdict} />}
      </div>
    </>
  )
}
