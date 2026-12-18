import { useState } from 'react'
import { calendarText, days } from '../../data'
import { getBranchLabel } from '../../engine/calendar'
import { loadCalendar } from '../../store/calendar'
import { useGameStore } from '../../store/gameStore'
import type { EndingId, GameDay } from '../../types/game'
import { formatDate } from '../format'
import { PrimaryButton } from '../PrimaryButton'
import { SecondaryButton } from '../SecondaryButton'

const ENDINGS: EndingId[] = ['evicted', 'whistleblower', 'corrupt', 'guardian', 'employee']

/** The wall calendar: every morning reached, on each branch of the story, can be played again. */
export function CalendarPanel({ onClose }: { onClose: () => void }) {
  const replayDay = useGameStore((state) => state.replayDay)
  const [calendar] = useState(loadCalendar)
  const [chosen, setChosen] = useState<{ branchId: number; day: GameDay; label: string } | null>(
    null,
  )

  const rows = calendar.branches.map((branch, index) => ({
    ...branch,
    label:
      getBranchLabel(
        branch.verdicts,
        calendar.branches.filter((other) => other !== branch).map(({ verdicts }) => verdicts),
      ) ?? `${calendarText.untitled} ${index + 1}`,
  }))

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Calendário"
      className="absolute inset-0 z-50 flex items-center justify-center bg-wood wood-grain"
    >
      <article className="w-[66rem] bg-paper p-8 text-ink paper-shadow">
        <header className="border-b-[0.1875rem] border-ink pb-4">
          <h1 className="font-pixel text-xl leading-none text-denied">CALENDÁRIO</h1>
          <p className="mt-3 text-2xl leading-tight">
            Escolha uma manhã para voltar. A história lembra o que você carimbou; a fila vem com
            outra gente. A Metro Collateral não paga hora extra por dia repetido.
          </p>
        </header>

        <table className="mt-4 w-full border-collapse text-2xl leading-none">
          <thead>
            <tr className="text-xl text-page-label">
              <th className="w-[19rem] pb-2 text-left font-normal">Caminho</th>
              {days.map(({ day, date }) => (
                <th key={day} className="pb-2 font-normal">
                  Dia {day}
                  <br />
                  {formatDate(date).slice(0, 5)}
                </th>
              ))}
              <th className="w-[13rem] pb-2 text-left font-normal">Fim</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, label, mornings, ending }) => (
              <tr key={id} className="border-t-[0.125rem] border-paper-dark">
                <th scope="row" className="py-2 pr-3 text-left font-normal">
                  {label}
                  {id === calendar.currentId && (
                    <span className="text-xl text-approved">{' (atual)'}</span>
                  )}
                </th>
                {days.map(({ day, date }) => (
                  <td key={day} className="px-1 py-2 text-center">
                    {mornings[day] && (
                      <button
                        type="button"
                        aria-label={`Dia ${day}`}
                        aria-pressed={chosen?.branchId === id && chosen.day === day}
                        onClick={() => setChosen({ branchId: id, day, label })}
                        className="h-[2.5rem] w-full bg-white/60 font-display text-3xl leading-none bevel-out hover:bg-[#fff3b0] aria-pressed:bg-[#f3e27a]"
                      >
                        {date.slice(-2)}
                      </button>
                    )}
                  </td>
                ))}
                <td className={`py-2 pl-3 ${ending?.id === 'evicted' ? 'text-denied' : ''}`}>
                  {ending && `${calendarText.endings[ending.id]}, dia ${ending.day}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="mt-5 border-t-[0.1875rem] border-ink pt-4">
          <h2 className="text-xl leading-none text-page-label">Finais vistos</h2>
          <ul className="mt-2 flex gap-3">
            {ENDINGS.map((id) => {
              const isSeen = calendar.endingsSeen.includes(id)
              return (
                <li
                  key={id}
                  className={`flex-1 border-[0.125rem] px-3 py-2 text-center text-2xl leading-none ${
                    isSeen ? 'border-ink' : 'border-dashed border-paper-dark text-paper-dark'
                  }`}
                >
                  {isSeen ? calendarText.endings[id] : '???'}
                </li>
              )
            })}
          </ul>
        </section>

        <footer className="mt-6 flex min-h-[3.5rem] items-center justify-end gap-5">
          {chosen ? (
            <>
              <p className="flex-1 text-2xl leading-tight">
                Voltar para a manhã do dia {chosen.day}, em “{chosen.label}”? O dia que estava em
                andamento se perde; o caminho antigo fica guardado.
              </p>
              <SecondaryButton onClick={() => setChosen(null)}>VOLTAR</SecondaryButton>
              <PrimaryButton onClick={() => replayDay(chosen.branchId, chosen.day)}>
                RECOMEÇAR AQUI
              </PrimaryButton>
            </>
          ) : (
            <SecondaryButton onClick={onClose}>FECHAR</SecondaryButton>
          )}
        </footer>
      </article>
    </div>
  )
}
