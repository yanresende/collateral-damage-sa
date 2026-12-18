import { caseTemplates } from '../../data'
import { formatMoney } from '../format'
import { px } from '../office'

/** Reference sheet of maximum market prices by photographed subject (Seção 11-A). */
export function PriceTableDocument() {
  const rows = [...caseTemplates.subjects, ...caseTemplates.villains.subjects]

  return (
    <article
      aria-label="Tabela de Preços"
      data-inspect="prices"
      className="border-outline bg-[#f3ead6] text-page-ink"
      style={{
        width: px(660),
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
          TABELA DE PREÇOS (11-A)
        </h2>
        <span className="text-page-label" style={{ fontSize: px(22), lineHeight: 1 }}>
          Teto por bem
        </span>
      </header>
      <ul
        className="grid grid-cols-2"
        style={{ marginTop: px(10), columnGap: px(20), rowGap: px(4), fontSize: px(23), lineHeight: 1.15 }}
      >
        {rows.map(({ id, caption, maxAmount }) => (
          <li
            key={id}
            className="flex items-baseline justify-between border-b border-paper-dark"
            style={{ paddingBottom: px(2) }}
          >
            <span>{caption}</span>
            <strong className="font-display text-[#8f241c]" style={{ fontSize: px(25) }}>
              {formatMoney(maxAmount)}
            </strong>
          </li>
        ))}
      </ul>
      <p className="text-page-label" style={{ marginTop: px(10), fontSize: px(21), lineHeight: 1.1 }}>
        Acima do teto do bem (até $20.000): FRAUDE. Acima de $20.000: NEGADO (1-B).
      </p>
    </article>
  )
}
