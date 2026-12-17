import { selectCurrentCase, selectWaitingClients, useGameStore } from '../../store/gameStore'
import { box } from '../office'
import { OfficeSprite, OfficeText } from '../OfficeSprite'
import { ClaimantPortrait } from './ClaimantPortrait'
import { DialogueBox } from './DialogueBox'

export function Booth() {
  const claimCase = useGameStore(selectCurrentCase)
  const verdict = useGameStore((state) => state.results[state.caseIndex]?.decision.verdict ?? null)
  const waiting = useGameStore(selectWaitingClients)

  return (
    <>
      <OfficeSprite id="guiche_moldura" />
      {claimCase && <ClaimantPortrait claimant={claimCase.claimant} />}
      <OfficeSprite id="guiche_vidro_e_bancada" />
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
