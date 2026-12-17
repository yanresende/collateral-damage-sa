import { getCoffeeHint, type CoffeeHint } from '../../engine/coffee'
import { selectCurrentCase, selectIsCurrentCaseDecided, useGameStore } from '../../store/gameStore'
import { box, getPiece, pieceBox, px } from '../office'
import { PieceArt } from '../OfficeSprite'
import { ToolGlow, ToolLabel } from './ToolParts'

const HINTS: Record<CoffeeHint, string> = {
  form: 'Hum. Releia o formulário.',
  photo: 'Hum. Tem algo estranho na foto.',
  map: 'Hum. O mapa confirma essa história?',
  clear: 'Ah. Aqui está tudo em ordem.',
}

/** Empty until coffee is bought at the shop; then, one sip a day. */
export function CoffeeMug() {
  const claimCase = useGameStore(selectCurrentCase)
  const isDecided = useGameStore(selectIsCurrentCaseDecided)
  const hasCoffee = useGameStore((state) => state.ownedItems.includes('coffee'))
  const coffeeCaseId = useGameStore((state) => state.coffeeCaseId)
  const drinkCoffee = useGameStore((state) => state.drinkCoffee)
  const isFull = hasCoffee && coffeeCaseId === null
  const isShowingHint = claimCase !== null && claimCase.id === coffeeCaseId && !isDecided

  return (
    <>
      <button
        type="button"
        disabled={!isFull || isDecided}
        onClick={drinkCoffee}
        className="group"
        style={pieceBox('ferramenta_cafe')}
      >
        <PieceArt file={isFull ? getPiece('ferramenta_cafe').file : 'balcao/cafe_vazio.png'} />
        <ToolLabel isActive={isFull}>{hasCoffee && !isFull ? 'Acabou' : 'Café'}</ToolLabel>
        {isFull && !isDecided && <ToolGlow isOn={false} />}
      </button>
      {isShowingHint && (
        <p
          role="status"
          className="border-outline bg-page text-center text-page-ink"
          style={{
            ...box(24, 664, 372),
            zIndex: 36,
            borderWidth: px(4),
            padding: `${px(8)} ${px(10)}`,
            fontSize: px(26),
            lineHeight: px(26),
          }}
        >
          {HINTS[getCoffeeHint(claimCase)]}
        </p>
      )}
    </>
  )
}
