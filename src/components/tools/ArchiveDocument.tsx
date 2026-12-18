import { useGameStore } from '../../store/gameStore'
import { formatDate, formatMoney } from '../format'
import { px } from '../office'

interface PaidEntry {
  policyNumber: string
  claimant: string
  paidDate: string
  amount: number
}

const ARCHIVE_DECOYS: PaidEntry[] = [
  { policyNumber: 'MC-0101', claimant: 'Arnaldo Siqueira', paidDate: '1994-03-14', amount: 3400 },
  { policyNumber: 'MC-0102', claimant: 'Tereza Bastos', paidDate: '1994-03-16', amount: 6200 },
  { policyNumber: 'MC-0103', claimant: 'Kenji Morita', paidDate: '1994-03-19', amount: 7500 },
  { policyNumber: 'MC-0104', claimant: 'Bruna Leal', paidDate: '1994-03-23', amount: 5100 },
]

/** Paid-claims ledger (Seção 12-A): lists policies that were already paid before. */
export function ArchiveDocument() {
  const cases = useGameStore((state) => state.cases)
  const line = useGameStore((state) => state.line)
  const visits = useGameStore((state) => state.visits)

  const paidFromToday: PaidEntry[] = [...cases, ...line, ...visits.map(({ claimCase }) => claimCase)]
    .filter(({ form }) => form.alreadyPaid)
    .map(({ claimant, form }) => ({
      policyNumber: form.policyNumber,
      claimant: claimant.name,
      paidDate: form.alreadyPaid!.paidDate,
      amount: form.alreadyPaid!.amount,
    }))

  const seen = new Set<string>()
  const entries = [...paidFromToday, ...ARCHIVE_DECOYS]
    .filter(({ policyNumber }) => {
      if (seen.has(policyNumber)) return false
      seen.add(policyNumber)
      return true
    })
    .sort((a, b) => a.policyNumber.localeCompare(b.policyNumber))

  return (
    <article
      aria-label="Arquivo de Sinistros"
      className="border-outline bg-[#e8e2d0] text-page-ink"
      style={{
        width: px(640),
        borderWidth: px(4),
        padding: px(18),
        boxShadow: `${px(12)} ${px(12)} 0 rgb(0 0 0 / 0.35)`,
      }}
    >
      <header
        className="flex items-baseline justify-between border-page-label"
        style={{ borderBottomWidth: px(3), paddingBottom: px(6) }}
      >
        <h2 className="font-display text-[#2e261c]" style={{ fontSize: px(34), lineHeight: 1 }}>
          ARQUIVO DE SINISTROS (12-A)
        </h2>
        <span className="text-page-label" style={{ fontSize: px(22), lineHeight: 1 }}>
          Já pagos
        </span>
      </header>
      <ul className="flex flex-col" style={{ marginTop: px(10), gap: px(6), fontSize: px(24), lineHeight: 1.15 }}>
        {entries.map((entry) => (
          <li
            key={entry.policyNumber}
            data-inspect={`archive:${entry.policyNumber}`}
            className="flex items-baseline justify-between border-b border-paper-dark"
            style={{ paddingBottom: px(4), gap: px(12) }}
          >
            <strong className="font-display text-[#8f241c]" style={{ fontSize: px(26) }}>
              {entry.policyNumber}
            </strong>
            <span className="flex-1 truncate">{entry.claimant}</span>
            <span className="text-page-label">{formatDate(entry.paidDate)}</span>
            <span>{formatMoney(entry.amount)}</span>
          </li>
        ))}
      </ul>
      <p className="text-page-label" style={{ marginTop: px(10), fontSize: px(21), lineHeight: 1.1 }}>
        Se o número da apólice do formulário estiver nesta lista, o sinistro já foi pago: FRAUDE.
      </p>
    </article>
  )
}
