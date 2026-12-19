import { useEffect, type ComponentType } from 'react'
import { startAudio } from './audio/startAudio'
import { BriefingScreen } from './components/screens/BriefingScreen'
import { ClosingScreen } from './components/screens/ClosingScreen'
import { EndingScreen } from './components/screens/EndingScreen'
import { GameOverScreen } from './components/screens/GameOverScreen'
import { LastNightScreen } from './components/screens/LastNightScreen'
import { ShiftScreen } from './components/screens/ShiftScreen'
import { ShopScreen } from './components/screens/ShopScreen'
import { TitleScreen } from './components/screens/TitleScreen'
import { Stage } from './components/Stage'
import { useGameStore, type GamePhase } from './store/gameStore'

const SCREENS: Record<GamePhase, ComponentType> = {
  title: TitleScreen,
  briefing: BriefingScreen,
  shift: ShiftScreen,
  closing: ClosingScreen,
  shop: ShopScreen,
  game_over: GameOverScreen,
  last_night: LastNightScreen,
  finished: EndingScreen,
}

function App() {
  const Screen = SCREENS[useGameStore((state) => state.phase)]
  useEffect(startAudio, [])

  return (
    <Stage>
      <Screen />
    </Stage>
  )
}

export default App
