import { economy } from '../../data'
import type { ClaimCase, Rule, TestimonyLine } from '../../types/game'
import { formatMoney } from '../format'
import { px } from '../office'
import { VERDICT_STYLES } from '../verdicts'

interface ErrorNoticeProps {
  claimCase: ClaimCase
  /** What the client said wrong and went uncontested, when that is the error. */
  missedSlip?: TestimonyLine
  /** Errors made today, this one included. */
  errorCount: number
  /** Under audit, even the first error is fined. */
  isAudited: boolean
  /** The clauses in force for this client. */
  rules: Rule[]
}

/** Slip from the boss after a decision that breaks the manual. */
export function ErrorNotice({ claimCase, missedSlip, errorCount, isAudited, rules }: ErrorNoticeProps) {
  const codes = rules
    .filter(({ id }) => claimCase.violatedRuleIds.includes(id))
    .map(({ code }) => code)
  const isWarning = !isAudited && errorCount <= economy.freeErrorsPerDay

  return (
    <article
      className="border-outline bg-[#f2b8ae] text-page-ink"
      style={{
        width: px(396),
        borderWidth: px(4),
        padding: px(20),
        boxShadow: `${px(12)} ${px(12)} 0 rgb(0 0 0 / 0.35)`,
        fontSize: px(29),
        lineHeight: px(31),
      }}
      role="alert"
    >
      <h2
        className="border-page-red font-display text-page-red"
        style={{ borderBottomWidth: px(4), paddingBottom: px(6), fontSize: px(40), lineHeight: 1 }}
      >
        ERRO TÉCNICO
      </h2>
      {missedSlip ? (
        <p style={{ marginTop: px(14) }}>
          O cliente disse “{missedSlip.text}” {missedSlip.challenge} Você pagou sem contestar.
        </p>
      ) : (
        <p style={{ marginTop: px(14) }}>
          Pelo manual, o correto era {VERDICT_STYLES[claimCase.expectedVerdict].label}
          {codes.length > 0 && ` (${codes.join(', ')})`}.
        </p>
      )}
      <p style={{ marginTop: px(10) }}>
        {isWarning
          ? 'Desta vez é só um aviso.'
          : `Multa de ${formatMoney(economy.errorFine)} no fim do dia.${isAudited ? ' Você está sob auditoria.' : ''}`}
      </p>
      <p className="text-right" style={{ marginTop: px(10) }}>
        Sr. Vance
      </p>
    </article>
  )
}
