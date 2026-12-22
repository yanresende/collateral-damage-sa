import { useState } from 'react'
import { familyData, moraleConfig } from '../../data'
import { getDayConfig } from '../../engine/economy'
import { getCampaignEnding } from '../../engine/endings'
import { getFamilyMood } from '../../engine/family'
import { getPublicMood } from '../../engine/morale'
import { getFinalEdition } from '../../engine/newspaper'
import { getConspiracyLabel } from '../../engine/story'
import { useGameStore } from '../../store/gameStore'
import { formatMoney } from '../format'
import { PrimaryButton } from '../PrimaryButton'
import { SecondaryButton } from '../SecondaryButton'
import { CalendarPanel } from './CalendarPanel'
import { Newspaper } from './Newspaper'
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
  const storyVerdicts = useGameStore((state) => state.storyVerdicts)
  const publicMorale = useGameStore((state) => state.publicMorale)
  const mood = getPublicMood(publicMorale)
  const ending = getCampaignEnding(storyVerdicts, publicMorale, reports)
  const home = useGameStore((state) => familyData.endings[getFamilyMood(state.familyChoices)])
  const startGame = useGameStore((state) => state.startGame)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  const correct = reports.reduce((total, { correctCount }) => total + correctCount, 0)
  const errors = reports.reduce((total, { errorCount }) => total + errorCount, 0)
  const quotasMet = reports.filter(({ isQuotaMet }) => isQuotaMet).length
  const edition = getFinalEdition(previousResults, reports, mood, storyVerdicts)
  const leadClaimant = edition.find(({ claimant }) => claimant)?.claimant
  const finalStories = [{ ...ending.newspaper, claimant: leadClaimant }, ...edition.slice(0, 2)]

  return (
    <main className="flex h-full items-center justify-center gap-8 bg-wood wood-grain">
      <PaperDrop>
        <Newspaper date={nextDate(getDayConfig(day).date)} stories={finalStories} />
      </PaperDrop>
      <div className="flex w-[28rem] flex-col gap-5">
        <PaperDrop delay={0.2}>
          <article className="bg-paper p-6 text-ink paper-shadow">
            <p className="text-lg leading-none">Metro Collateral Insurance — {ending.subtitle}</p>
            <h2 className="mt-2.5 border-b-[0.1875rem] border-ink pb-3 font-pixel text-sm leading-normal">
              FINAL: {ending.title}
            </h2>
            <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1 text-xl leading-tight">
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
              <dt>Conspiração</dt>
              <dd>{getConspiracyLabel(storyVerdicts)}</dd>
              <dt>Saldo final</dt>
              <dd>{formatMoney(balance)}</dd>
            </dl>
            <p className="mt-4 text-xl leading-tight">{ending.epilogue}</p>
            <p className="mt-3 border-t-[0.125rem] border-paper-dark pt-3 text-xl leading-tight text-[#3a72d0]">
              {home}
            </p>
          </article>
        </PaperDrop>
        <div className="flex flex-col items-end gap-4">
          <p className="self-start text-2xl leading-tight text-paper">
            Fim da campanha de 30 dias. Obrigado por jogar!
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
