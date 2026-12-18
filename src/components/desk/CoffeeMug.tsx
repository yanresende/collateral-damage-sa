import { selectCanDrinkCoffee, useGameStore } from '../../store/gameStore'
import { CounterObject } from './CounterObject'
import { PLACES } from './counterPlaces'

/** Empty until coffee is bought at the shop; then, one mug a day, which slows the clock. */
export function CoffeeMug() {
  const hasCoffee = useGameStore((state) => state.ownedItems.includes('coffee'))
  const isFull = useGameStore((state) => hasCoffee && state.coffeeSeconds === null)
  const isWorking = useGameStore((state) => Boolean(state.coffeeSeconds))
  const canDrink = useGameStore(selectCanDrinkCoffee)
  const drinkCoffee = useGameStore((state) => state.drinkCoffee)

  return (
    <CounterObject
      name={isWorking ? 'Devagar' : hasCoffee && !isFull ? 'Acabou' : 'Café'}
      piece="objeto_cafe"
      file={isFull ? undefined : 'balcao/objeto_cafe_vazio.png'}
      place={PLACES.coffee}
      isDisabled={!canDrink}
      isActive={isWorking}
      sound="click"
      onClick={drinkCoffee}
    />
  )
}
