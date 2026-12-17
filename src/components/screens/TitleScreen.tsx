import { useGameStore } from '../../store/gameStore'
import { PrimaryButton } from '../PrimaryButton'
import { SoundSettings } from '../SoundSettings'

export function TitleScreen() {
  const startGame = useGameStore((state) => state.startGame)

  return (
    <main className="relative flex h-full flex-col items-center justify-center bg-wall-dark">
      <p className="text-2xl leading-none text-metal-light">Metro Collateral Insurance</p>
      <h1 className="mt-6 text-center font-pixel text-5xl leading-tight text-amber">
        COLLATERAL
        <br />
        DAMAGE S.A.
      </h1>
      <p className="mt-6 text-3xl leading-none text-paper">Eles salvam o dia. Você cobre a conta.</p>
      <PrimaryButton onClick={() => startGame()} className="mt-12 mb-10">
        COMEÇAR
      </PrimaryButton>
      <SoundSettings />
      <div className="pointer-events-none absolute inset-0 scanlines opacity-40" />
    </main>
  )
}
