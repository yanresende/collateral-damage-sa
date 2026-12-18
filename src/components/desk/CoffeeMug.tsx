import { selectCanDrinkCoffee, useGameStore } from '../../store/gameStore'
import { getPiece, pieceBox } from '../office'
import { PieceArt } from '../OfficeSprite'
import { ToolGlow, ToolLabel } from './ToolParts'

/** Empty until coffee is bought at the shop; then, one mug a day, which slows the clock. */
export function CoffeeMug() {
  const hasCoffee = useGameStore((state) => state.ownedItems.includes('coffee'))
  const isFull = useGameStore((state) => hasCoffee && state.coffeeSeconds === null)
  const isWorking = useGameStore((state) => Boolean(state.coffeeSeconds))
  const canDrink = useGameStore(selectCanDrinkCoffee)
  const drinkCoffee = useGameStore((state) => state.drinkCoffee)
  const label = isWorking ? 'Devagar' : hasCoffee && !isFull ? 'Acabou' : 'Café'

  return (
    <button
      type="button"
      disabled={!canDrink}
      onClick={drinkCoffee}
      className="group"
      style={pieceBox('ferramenta_cafe')}
    >
      <PieceArt file={isFull ? getPiece('ferramenta_cafe').file : 'balcao/cafe_vazio.png'} />
      <ToolLabel isActive={canDrink || isWorking}>{label}</ToolLabel>
      {(canDrink || isWorking) && <ToolGlow isOn={isWorking} />}
    </button>
  )
}
