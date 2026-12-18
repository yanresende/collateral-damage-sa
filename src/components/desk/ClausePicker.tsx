import type { Rule } from '../../types/game'
import { box, px } from '../office'

interface ClausePickerProps {
  rules: Rule[]
  onPick: (ruleId: string) => void
  onCancel: () => void
}

/**
 * A denial must cite the violated clause (see D-008). The slip leaves the amount and the
 * signature of the form in sight, since they decide most denials.
 */
export function ClausePicker({ rules, onPick, onCancel }: ClausePickerProps) {
  const isTwoColumns = rules.length > 6
  const isCompact = rules.length > 10

  return (
    <div
      role="dialog"
      aria-label="Escolher cláusula violada"
      className="z-10 cursor-default border-outline bg-[#f5edd6] text-page-ink"
      style={{
        ...box(18, isCompact ? 110 : 212, 564),
        borderWidth: px(4),
        padding: `${px(10)} ${px(14)}`,
        boxShadow: `${px(9)} ${px(9)} 0 rgb(0 0 0 / 0.35)`,
      }}
    >
      <div className="flex items-center justify-between" style={{ lineHeight: 1 }}>
        <p className="font-display text-page-red" style={{ fontSize: px(32) }}>
          Negar por qual cláusula?
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="text-page-label underline hover:text-page-red"
          style={{ fontSize: px(25) }}
        >
          Cancelar
        </button>
      </div>
      <ul
        className={isTwoColumns ? 'grid grid-cols-2' : 'flex flex-col'}
        style={{ marginTop: px(8), gap: px(4) }}
      >
        {rules.map(({ id, code, title }, index) => (
          <li key={id}>
            <button
              type="button"
              autoFocus={index === 0}
              data-sound="none"
              onClick={() => onPick(id)}
              className="flex w-full items-center border-page-label bg-page text-left hover:bg-[#f2cf7a]"
              style={{
                height: px(isCompact ? 36 : 42),
                gap: px(isTwoColumns ? 8 : 14),
                padding: `0 ${px(isTwoColumns ? 8 : 12)}`,
                borderWidth: px(2),
                fontSize: px(isCompact ? 20 : isTwoColumns ? 22 : 28),
                lineHeight: 1,
              }}
            >
              <span
                className="shrink-0 font-display text-page-red"
                style={{ fontSize: px(isCompact ? 23 : isTwoColumns ? 25 : 30) }}
              >
                {code}
              </span>{' '}
              <span className="truncate">{title}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
