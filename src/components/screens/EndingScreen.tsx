import { useState } from 'react'
import { familyData, moraleConfig } from '../../data'
import { getFamilyMood } from '../../engine/family'
import { getDayConfig } from '../../engine/economy'
import { getPublicMood } from '../../engine/morale'
import { getFinalEdition } from '../../engine/newspaper'
import { useGameStore } from '../../store/gameStore'
import { formatMoney } from '../format'
import { PrimaryButton } from '../PrimaryButton'
import { Newspaper } from './Newspaper'
import { SecondaryButton } from '../SecondaryButton'
import { CalendarPanel } from './CalendarPanel'
import { PaperDrop } from './PaperDrop'

function nextDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, 10)
}

export function EndingScreen() {
  const day = useGameStore((state) => state.day)
  const balance = useGameStore((state) => state.balance)
  const reports = useGameStore((state) => state.reports)
  const previousResults = useGameStore((state) => state.previousResults)
  const mood = useGameStore((state) => getPublicMood(state.publicMorale))
  const home = useGameStore((state) => familyData.endings[getFamilyMood(state.familyChoices)])
  const startGame = useGameStore((state) => state.startGame)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  const correct = reports.reduce((total, { correctCount }) => total + correctCount, 0)
  const errors = reports.reduce((total, { errorCount }) => total + errorCount, 0)
  const quotasMet = reports.filter(({ isQuotaMet }) => isQuotaMet).length

  return (
    <main className="flex h-full items-center justify-center gap-8 bg-wood wood-grain">
      <PaperDrop>
        <Newspaper
          date={nextDate(getDayConfig(day).date)}
          stories={getFinalEdition(previousResults, reports, mood)}
        />
      </PaperDrop>
      <div className="flex w-[28rem] flex-col gap-5">
        <PaperDrop delay={0.2}>
          <article className="bg-paper p-6 text-ink paper-shadow">
            <p className="text-lg leading-none">Metro Collateral Insurance</p>
            <h2 className="mt-2.5 border-b-[0.1875rem] border-ink pb-3 font-pixel text-sm leading-normal">
              AVALIAÇÃO DE EXPERIÊNCIA
            </h2>
            <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-2 text-2xl leading-tight">
              <dt>Decisões corretas</dt>
              <dd>
                {correct} de {correct + errors}
              </dd>
              <dt>Cotas atingidas</dt>
              <dd>
                {quotasMet} de {reports.length}
              </dd>
              <dt>Opinião pública</dt>
              <dd>{moraleConfig.moods[mood].label}</dd>
              <dt>Saldo final</dt>
              <dd>{formatMoney(balance)}</dd>
            </dl>
            <p className="mt-5 text-xl leading-tight">
              {errors === 0
                ? 'Nenhum erro. A diretoria gosta de gente que não faz perguntas.'
                : 'A diretoria anotou cada erro. Principalmente os generosos.'}
            </p>
            <p className="mt-3 text-xl leading-tight">{moraleConfig.moods[mood].verdictOfVance}</p>
            <p className="mt-3 text-right text-xl leading-none">Sr. Vance</p>
            <p className="mt-4 border-t-[0.125rem] border-paper-dark pt-3 text-xl leading-tight text-[#3a72d0]">
              {home}
            </p>
          </article>
        </PaperDrop>
        <div className="flex flex-col items-end gap-4">
          <p className="self-start text-2xl leading-tight text-paper">
            {day === 10
              ? 'Fim do Ato 1.'
              : day === 20
                ? 'Fim do Ato 2.'
                : day > 20
                  ? 'Ato 3 em andamento.'
                  : 'Ato 2 em andamento.'}{' '}
            Continua no dia {day + 1}.
          </p>
          <div className="flex gap-4">
            <SecondaryButton onClick={() => setIsCalendarOpen(true)}>CALENDÁRIO</SecondaryButton>
            <PrimaryButton onClick={() => startGame()}>RECOMEÇAR</PrimaryButton>
          </div>
        </div>
      </div>
      {isCalendarOpen && <CalendarPanel onClose={() => setIsCalendarOpen(false)} />}
    </main>
  )
}
