import { economy } from '../../data'
import { isAudited } from '../../engine/bribe'
import { getAiredBulletin } from '../../engine/bulletins'
import { getActiveRules } from '../../engine/rules'
import { selectLastDismissedIndex, useGameStore } from '../../store/gameStore'
import { formatMoney } from '../format'
import { px } from '../office'
import { VERDICT_STYLES } from '../verdicts'

/** Slip from the boss about the last client who left, when the decision broke the manual. */
export function ErrorNotice({ onClose }: { onClose: () => void }) {
  const index = useGameStore(selectLastDismissedIndex)
  const claimCase = useGameStore((state) => state.cases[index])
  const results = useGameStore((state) => state.results)
  const day = useGameStore((state) => state.day)
  /** Under audit, even the first error is fined. */
  const isUnderAudit = useGameStore((state) => isAudited(state.day, state.storyVerdicts))
  /** The bulletin in force for that client. */
  const bulletin = useGameStore((state) => getAiredBulletin(state.bulletin, state.calledAt[index] ?? -1))
  const result = results[index]
  if (!claimCase || !result || result.isCorrect) return null

  const { missedSlip } = result
  const rules = getActiveRules(day, bulletin)
  /** Errors made today, this one included. */
  const errorCount = results.slice(0, index + 1).filter(({ isCorrect }) => !isCorrect).length
  const codes = rules
    .filter(({ id }) => claimCase.violatedRuleIds.includes(id))
    .map(({ code }) => code)
  const isWarning = !isUnderAudit && errorCount <= economy.freeErrorsPerDay

  return (
    <article
      className="relative border-outline bg-[#f2b8ae] text-page-ink"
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
      <p className="font-display" style={{ marginTop: px(12) }}>
        Cliente anterior: {claimCase.claimant.name}
      </p>
      {missedSlip ? (
        <p style={{ marginTop: px(14) }}>
          Você ouviu “{missedSlip.text}” {missedSlip.challenge} Você pagou sem contestar.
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
          : `Multa de ${formatMoney(economy.errorFine)} no fim do dia.${isUnderAudit ? ' Você está sob auditoria.' : ''}`}
      </p>
      <p className="text-right" style={{ marginTop: px(10) }}>
        Sr. Vance
      </p>
      <button
        type="button"
        aria-label="Guardar o aviso de erro"
        onClick={onClose}
        className="absolute font-display text-page-red hover:brightness-125"
        style={{ top: px(16), right: px(18), fontSize: px(36), lineHeight: 1 }}
      >
        X
      </button>
    </article>
  )
}
