import { useState } from 'react'
import { bribe, days, economy, familyData, stress } from '../../data'
import { getClosingWarning } from '../../engine/discipline'
import {
  buildDayReport,
  getDayConfig,
  getDueExpenses,
  getUpcomingExpenses,
} from '../../engine/economy'
import { getFamilyRequests, isFamilyRequest } from '../../engine/family'
import type { Expense } from '../../types/game'
import { useGameStore } from '../../store/gameStore'
import { formatDate, formatMoney } from '../format'
import { PrimaryButton } from '../PrimaryButton'
import { ErrorNotice } from '../desk/ErrorNotice'
import { HomeNote } from './HomeNote'
import { PaperDrop } from './PaperDrop'

function Line({ label, amount }: { label: string; amount: number }) {
  return (
    <li className="flex items-baseline justify-between text-2xl leading-tight">
      <span>{label}</span>
      <span className={amount < 0 ? 'text-denied' : ''}>{formatMoney(amount)}</span>
    </li>
  )
}

function OptionalLine({
  expense: { id, label, amount },
  isSkipped,
  onToggle,
}: {
  expense: Expense
  isSkipped: boolean
  onToggle: (id: string) => void
}) {
  return (
    <li>
      <label className="flex cursor-pointer items-center gap-3 bg-paper-dark/60 px-2 py-1.5 text-2xl leading-tight">
        <input
          type="checkbox"
          checked={!isSkipped}
          onChange={() => onToggle(id)}
          className="size-5 accent-denied"
        />
        <span className="flex-1">{label}</span>
        <span className={isSkipped ? 'line-through' : 'text-denied'}>{formatMoney(-amount)}</span>
      </label>
    </li>
  )
}

/** The only bill the note about one's own insurance talks about. */
const INSURANCE = 'home-insurance'

export function ClosingScreen() {
  const day = useGameStore((state) => state.day)
  const results = useGameStore((state) => state.results)
  const balance = useGameStore((state) => state.balance)
  const verdicts = useGameStore((state) => state.storyVerdicts)
  const ownedItems = useGameStore((state) => state.ownedItems)
  const guilt = useGameStore((state) => state.guilt ?? 0)
  const hunger = useGameStore((state) => state.hunger ?? 0)
  const closeDay = useGameStore((state) => state.closeDay)
  const isLastWrong = results.at(-1)?.isCorrect === false
  const [isNoticeOpen, setIsNoticeOpen] = useState(true)
  const [skippedIds, setSkippedIds] = useState<string[]>([])

  const report = buildDayReport(day, results, balance, skippedIds, verdicts, ownedItems, guilt, hunger)
  const dueExpenses = getDueExpenses(day, verdicts, guilt, hunger).filter(
    ({ id }) => !report.preventedExpenses.some((prevented) => prevented.id === id),
  )
  const bills = dueExpenses.filter(({ id }) => !isFamilyRequest(id))
  const homeBills = dueExpenses.filter(({ id }) => isFamilyRequest(id))
  const requests = getFamilyRequests(day, verdicts)
  const upcoming = getUpcomingExpenses(day)
  const isBroke = report.balanceAfter < 0
  const pastReports = useGameStore((state) => state.reports)
  // Without money for the bills, what comes is the eviction.
  const warning = isBroke ? null : getClosingWarning([...pastReports, report], day === days.at(-1)?.day)

  const hasTherapy = bills.some(({ id }) => id === stress.therapy.id)
  const isSkippingFood = bills.some(({ id }) => id === stress.foodId) && skippedIds.includes(stress.foodId)
  const hasInsurance = bills.some(({ id, isOptional }) => isOptional && id === INSURANCE)
  const noteCount =
    [isBroke, warning !== null, requests.length > 0, hasTherapy, isSkippingFood, hasInsurance].filter(Boolean)
      .length + upcoming.length
  // More papers on the desk: the others shrink, to keep the button on the screen.
  const isPacked = noteCount >= 5
  const isCrowded = isPacked || isBroke || warning !== null
  const noteSize = isPacked ? 'px-3 py-2 text-lg' : isCrowded ? 'px-4 py-3 text-xl' : 'p-5 text-2xl'

  const toggleExpense = (id: string) =>
    setSkippedIds((current) =>
      current.includes(id) ? current.filter((other) => other !== id) : [...current, id],
    )

  return (
    <main className="relative flex h-full items-center justify-center gap-8 bg-wood wood-grain">
      <PaperDrop>
        <article className="w-[36rem] bg-paper p-8 text-ink paper-shadow">
          <header className="border-b-[0.1875rem] border-ink pb-4">
            <h1 className="font-pixel text-base leading-none">FECHAMENTO DO DIA {day}</h1>
            <p className="mt-3 text-xl leading-none">
              {formatDate(getDayConfig(day).date)}. Acertos: {report.correctCount}. Erros:{' '}
              {report.errorCount}.
            </p>
          </header>
          <ul className="mt-4 flex flex-col gap-1">
            <Line label="Saldo anterior" amount={report.balanceBefore} />
            <Line
              label={`Casos corretos (${report.correctCount - report.extraCount} x ${formatMoney(economy.payPerCorrectCase)})`}
              amount={report.casePay}
            />
            {report.extraCount > 0 && (
              <Line
                label={`Além da cota (${report.extraCount} x ${formatMoney(economy.payPerExtraCase)})`}
                amount={report.extraPay}
              />
            )}
            {report.fraudBonus > 0 && (
              <Line label="Bônus por fraudes flagradas" amount={report.fraudBonus} />
            )}
            {report.settlementBonus > 0 && (
              <Line label="Bônus por acordos econômicos (30%)" amount={report.settlementBonus} />
            )}
            <Line
              label={report.isQuotaMet ? 'Bônus da cota' : 'Bônus da cota (não atingida)'}
              amount={report.quotaBonus}
            />
            {report.bribe > 0 && <Line label={bribe.incomeLabel} amount={report.bribe} />}
            {report.noteIncome.map(({ label, amount }) => (
              <Line key={label} label={label} amount={amount} />
            ))}
            {report.fines > 0 && <Line label="Multas por erro técnico" amount={-report.fines} />}
          </ul>
          <h2 className="mt-5 border-b-[0.125rem] border-paper-dark pb-1.5 text-xl leading-none text-denied">
            Contas
          </h2>
          <ul className="mt-2 flex flex-col gap-1">
            {bills.map((expense) =>
              expense.isOptional ? (
                <OptionalLine
                  key={expense.id}
                  expense={expense}
                  isSkipped={skippedIds.includes(expense.id)}
                  onToggle={toggleExpense}
                />
              ) : (
                <Line key={expense.id} label={expense.label} amount={-expense.amount} />
              ),
            )}
            {report.preventedExpenses.map(({ id, label }) => (
              <li key={id} className="flex items-baseline justify-between text-2xl leading-tight text-approved">
                <span>{label}</span>
                <span>O vidro aguentou</span>
              </li>
            ))}
          </ul>
          {homeBills.length > 0 && (
            <ul className="mt-1">
              <Line
                label={familyData.closingTitle}
                amount={-homeBills
                  .filter(({ id }) => !skippedIds.includes(id))
                  .reduce((total, { amount }) => total + amount, 0)}
              />
            </ul>
          )}
          <p className="mt-5 flex items-center justify-between border-t-[0.1875rem] border-ink pt-4 font-pixel text-base leading-none">
            <span>SALDO</span>
            <span className={isBroke ? 'text-denied' : ''}>{formatMoney(report.balanceAfter)}</span>
          </p>
        </article>
      </PaperDrop>
      <div className={`flex w-[22rem] flex-col items-start ${isPacked ? 'gap-2.5' : isCrowded ? 'gap-4' : 'gap-8'}`}>
        {isBroke && (
          <PaperDrop delay={0.2}>
            <p className={`bg-[#f2b8ae] ${noteSize} leading-tight text-ink paper-shadow`}>
              O dinheiro não cobre as contas. Se fechar o dia assim, você será despejado.
            </p>
          </PaperDrop>
        )}
        {warning && (
          <PaperDrop delay={0.2}>
            <div className={`${noteSize} leading-tight text-ink paper-shadow ${warning.title ? 'bg-[#f2b8ae]' : 'bg-[#f3e27a]'}`}>
              {warning.title && <h2 className="mb-2 font-display text-3xl leading-none text-denied">{warning.title}</h2>}
              <p>{warning.text}</p>
            </div>
          </PaperDrop>
        )}
        {requests.length > 0 && (
          <PaperDrop delay={0.3}>
            <HomeNote
              title={familyData.closingTitle.toUpperCase()}
              footer={familyData.closingHint}
              notes={requests.map(({ id, from, ask, amount }) => ({
                from,
                text: ask,
                action: (
                  <label className="mt-1 flex w-fit cursor-pointer items-center gap-2 text-xl leading-none">
                    <input
                      type="checkbox"
                      checked={!skippedIds.includes(id)}
                      onChange={() => toggleExpense(id)}
                      className="size-5 accent-[#3a72d0]"
                    />
                    <span className={skippedIds.includes(id) ? 'line-through' : ''}>
                      Pagar {formatMoney(amount)}
                    </span>
                  </label>
                ),
              }))}
            />
          </PaperDrop>
        )}
        {hasTherapy && (
          <PaperDrop delay={0.2}>
            <p className={`bg-[#cfe3ef] ${noteSize} leading-tight text-ink paper-shadow`}>{stress.closingNote}</p>
          </PaperDrop>
        )}
        {isSkippingFood && (
          <PaperDrop delay={0.1}>
            <p className={`bg-[#f2b8ae] ${noteSize} leading-tight text-ink paper-shadow`}>{stress.skipFoodNote}</p>
          </PaperDrop>
        )}
        {hasInsurance && (
          <PaperDrop delay={0.2}>
            <p className={`bg-[#f3e27a] ${noteSize} leading-tight text-ink paper-shadow`}>
              Seu próprio seguro vence hoje. Cancelar economiza, mas deixa o apartamento
              desprotegido.
            </p>
          </PaperDrop>
        )}
        {upcoming.map(({ id, label, amount }) => (
          <PaperDrop key={id} delay={0.2}>
            <p className={`bg-[#f3e27a] ${noteSize} leading-tight text-ink paper-shadow`}>
              Vence amanhã:
              <br />
              {label}, {formatMoney(amount)}.
            </p>
          </PaperDrop>
        ))}
        <PrimaryButton onClick={() => closeDay(skippedIds)}>FECHAR O DIA</PrimaryButton>
      </div>
      {/* The last client of the day has no next one to bring the slip. */}
      {isLastWrong && isNoticeOpen && (
        <PaperDrop delay={0.5} className="absolute top-12 left-4 z-10">
          <ErrorNotice onClose={() => setIsNoticeOpen(false)} />
        </PaperDrop>
      )}
    </main>
  )
}
