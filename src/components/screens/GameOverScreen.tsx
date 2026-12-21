import { useState } from 'react'
import { discipline, officeAttack } from '../../data'
import { getFiredText } from '../../engine/discipline'
import { getPublicMood } from '../../engine/morale'
import { getEarlyEnding } from '../../store/calendar'
import { useGameStore } from '../../store/gameStore'
import { formatMoney } from '../format'
import { PrimaryButton } from '../PrimaryButton'
import { SecondaryButton } from '../SecondaryButton'
import { CalendarPanel } from './CalendarPanel'
import { PaperDrop } from './PaperDrop'

export function GameOverScreen() {
  const day = useGameStore((state) => state.day)
  const balance = useGameStore((state) => state.balance)
  const ending = useGameStore(getEarlyEnding)
  const isFired = ending === 'fired'
  const isLoved = useGameStore((state) => getPublicMood(state.publicMorale) === 'loved')
  const startGame = useGameStore((state) => state.startGame)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  return (
    <main className="flex h-full flex-col items-center justify-center gap-12 bg-wall-dark">
      <PaperDrop>
        <article className="w-[38rem] -rotate-1 bg-paper p-10 text-ink paper-shadow">
          <h1 className="font-pixel text-2xl leading-normal text-denied">
            {ending === 'attacked' ? officeAttack.title : isFired ? discipline.firedTitle : 'ORDEM DE DESPEJO'}
          </h1>
          <p className="mt-5 text-3xl leading-tight">
            {ending === 'attacked'
              ? officeAttack.text
              : isFired
              ? getFiredText(day)
              : `Com saldo de ${formatMoney(balance)} no dia ${day}, você não pagou o aluguel. A Metro Collateral lamenta e já anunciou a vaga.`}
          </p>
          <p className="mt-5 text-2xl leading-tight">
            {ending === 'attacked'
              ? officeAttack.note
              : isFired
              ? isLoved
                ? discipline.firedLoved
                : discipline.firedNote
              : 'Este imóvel não tem cobertura contra falência do inquilino.'}
          </p>
        </article>
      </PaperDrop>
      <div className="flex gap-5">
        <SecondaryButton onClick={() => setIsCalendarOpen(true)}>CALENDÁRIO</SecondaryButton>
        <PrimaryButton onClick={() => startGame()}>RECOMEÇAR</PrimaryButton>
      </div>
      {isCalendarOpen && <CalendarPanel onClose={() => setIsCalendarOpen(false)} />}
    </main>
  )
}
