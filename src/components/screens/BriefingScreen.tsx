import { rules, shiftConfig } from '../../data'
import { getMemoWarning } from '../../engine/discipline'
import { getMemoStress } from '../../engine/stress'
import { getDayConfig } from '../../engine/economy'
import { getPublicMood } from '../../engine/morale'
import { getDayEdition, getMemo, getSmallPrint } from '../../engine/newspaper'
import { useGameStore } from '../../store/gameStore'
import { PrimaryButton } from '../PrimaryButton'
import { Newspaper } from './Newspaper'
import { PaperDrop } from './PaperDrop'

export function BriefingScreen() {
  const day = useGameStore((state) => state.day)
  const previousResults = useGameStore((state) => state.previousResults)
  const mood = useGameStore((state) => getPublicMood(state.publicMorale))
  const verdicts = useGameStore((state) => state.storyVerdicts)
  const startShift = useGameStore((state) => state.startShift)
  const seed = useGameStore((state) => state.seed)
  const warning = useGameStore((state) => getMemoWarning(state.reports))
  const sleep = useGameStore((state) => getMemoStress(state.guilt ?? 0, state.isSleepless ?? false, state.hunger ?? 0))

  const { date, quota } = getDayConfig(day)
  const stories = getDayEdition(day, previousResults, mood, verdicts)
  const newRules = rules.filter(({ activeFromDay }) => activeFromDay === day)

  return (
    <main className="flex h-full items-center justify-center gap-8 bg-wood wood-grain">
      <PaperDrop>
        <Newspaper
          date={date}
          stories={stories}
          smallPrint={getSmallPrint(day, seed, stories)}
        />
      </PaperDrop>
      <div className="flex h-[38rem] w-[28rem] flex-col justify-between gap-4">
        <PaperDrop delay={0.2}>
          <article className="bg-paper p-6 text-ink paper-shadow">
            <p className="text-lg leading-none">Metro Collateral Insurance</p>
            <h2 className="mt-2.5 border-b-[0.1875rem] border-ink pb-3 font-pixel text-sm leading-none">
              MEMORANDO: DIA {day}
            </h2>
            {getMemo(day, verdicts).map((paragraph) => (
              <p key={paragraph} className="mt-3 text-xl leading-tight">
                {paragraph}
              </p>
            ))}
            {warning && <p className="mt-3 text-xl leading-tight text-denied">{warning}</p>}
            {newRules.length > 0 && (
              <h3 className="mt-4 text-xl leading-none text-denied">Cláusulas novas</h3>
            )}
            <ul className="mt-1.5">
              {newRules.map(({ id, code, title }) => (
                <li key={id} className="text-xl leading-tight">
                  {code} {title}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xl leading-tight">
              O guichê fecha às {shiftConfig.closesAt}. A cota é de {quota} acertos.
            </p>
            <p className="mt-3 text-right text-xl leading-none">Sr. Vance</p>
          </article>
        </PaperDrop>
        {/* Beside the button, where it pushes nothing: the memo of day 1 already fills the column. */}
        <div className="flex items-end justify-between gap-4">
          {sleep && (
            <PaperDrop delay={0.4}>
              <p className="whitespace-nowrap bg-[#cfe3ef] px-3 py-2 text-xl leading-none text-ink paper-shadow">
                {sleep}
              </p>
            </PaperDrop>
          )}
          <PrimaryButton onClick={startShift} className="ml-auto shrink-0">
            ABRIR GUICHÊ
          </PrimaryButton>
        </div>
      </div>
    </main>
  )
}
