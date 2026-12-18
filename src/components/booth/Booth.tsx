import { selectCurrentCase, selectWaitingClients, useGameStore } from '../../store/gameStore'
import { box, getSpriteUrl, pieceBox } from '../office'
import { OfficeSprite, OfficeText } from '../OfficeSprite'
import { VERDICT_MOODS } from '../verdicts'
import { BoothPortrait } from './ClaimantPortrait'
import { DialogueBox } from './DialogueBox'

export function Booth() {
  const claimCase = useGameStore(selectCurrentCase)
  const verdict = useGameStore((state) => state.results[state.caseIndex]?.decision.verdict ?? null)
  const hasArmoredGlass = useGameStore((state) => state.ownedItems.includes('armored-glass'))
  const waiting = useGameStore(selectWaitingClients)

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
        {claimCase && <DialogueBox key={claimCase.id} claimCase={claimCase} verdict={verdict} />}
      </div>
    </>
  )
}
