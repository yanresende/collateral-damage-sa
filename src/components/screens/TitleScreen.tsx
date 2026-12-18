import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { loadCalendar } from '../../store/calendar'
import { loadSavedGame } from '../../store/savedGame'
import { PrimaryButton } from '../PrimaryButton'
import { SecondaryButton } from '../SecondaryButton'
import { SoundSettings } from '../SoundSettings'
import { CalendarPanel } from './CalendarPanel'

export function TitleScreen() {
  const startGame = useGameStore((state) => state.startGame)
  const continueGame = useGameStore((state) => state.continueGame)
  const [savedDay] = useState(() => loadSavedGame()?.day ?? null)
  const [isConfirming, setIsConfirming] = useState(false)
  const [hasCalendar] = useState(() => loadCalendar().branches.length > 0)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  return (
    <main className="relative flex h-full flex-col items-center justify-center bg-wall-dark">
      <p className="text-2xl leading-none text-metal-light">Metro Collateral Insurance</p>
      <h1 className="mt-6 text-center font-pixel text-5xl leading-tight text-amber">
        COLLATERAL
        <br />
        DAMAGE S.A.
      </h1>
      <p className="mt-6 text-3xl leading-none text-paper">Eles salvam o dia. Você cobre a conta.</p>
      <div className="mt-12 mb-10 flex flex-col items-center gap-5">
        {isConfirming && (
          <p className="text-2xl leading-none text-paper">
            Começar de novo apaga a partida do dia {savedDay}.
          </p>
        )}
        <div className="flex items-center gap-5">
          {savedDay === null ? (
            <PrimaryButton onClick={() => startGame()}>COMEÇAR</PrimaryButton>
          ) : isConfirming ? (
            <>
              <PrimaryButton onClick={() => startGame()}>APAGAR E COMEÇAR</PrimaryButton>
              <SecondaryButton onClick={() => setIsConfirming(false)}>VOLTAR</SecondaryButton>
            </>
          ) : (
            <>
              <PrimaryButton onClick={continueGame}>CONTINUAR DIA {savedDay}</PrimaryButton>
              <SecondaryButton onClick={() => setIsConfirming(true)}>NOVO JOGO</SecondaryButton>
            </>
          )}
          {hasCalendar && !isConfirming && (
            <SecondaryButton onClick={() => setIsCalendarOpen(true)}>CALENDÁRIO</SecondaryButton>
          )}
        </div>
      </div>
      <SoundSettings />
      <div className="pointer-events-none absolute inset-0 scanlines opacity-40" />
      {isCalendarOpen && <CalendarPanel onClose={() => setIsCalendarOpen(false)} />}
    </main>
  )
}
