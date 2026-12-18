import { economy } from '../../data'
import type { SettlementRate } from '../../types/game'
import { formatMoney } from '../format'
import { box, px } from '../office'

interface SettlementPickerProps {
  claimedAmount: number
  onPick: (rate: SettlementRate) => void
  onCancel: () => void
}

const OPTIONS: { rate: SettlementRate; hint: string }[] = [
  { rate: 30, hint: `Econômico (+${formatMoney(economy.settlementBonus)} de bônus)` },
  { rate: 40, hint: 'Padrão da casa' },
  { rate: 50, hint: 'Generoso (a cidade lembra)' },
]

/** Lets the player choose 30%, 40%, or 50% after stamping ACORDO on a form. */
export function SettlementPicker({ claimedAmount, onPick, onCancel }: SettlementPickerProps) {
  return (
    <div
      role="dialog"
      aria-label="Escolher porcentagem do acordo"
      className="z-10 cursor-default border-outline bg-[#f5edd6] text-page-ink"
      style={{
        ...box(18, 212, 564),
        borderWidth: px(4),
        padding: `${px(10)} ${px(14)}`,
        boxShadow: `${px(9)} ${px(9)} 0 rgb(0 0 0 / 0.35)`,
      }}
    >
      <div className="flex items-center justify-between" style={{ lineHeight: 1 }}>
        <p className="font-display text-[#b56a0a]" style={{ fontSize: px(32) }}>
          Oferecer qual acordo?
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
      <ul className="flex flex-col" style={{ marginTop: px(8), gap: px(6) }}>
        {OPTIONS.map(({ rate, hint }, index) => {
          const payout = Math.round((claimedAmount * rate) / 100)
          return (
            <li key={rate}>
              <button
                type="button"
                autoFocus={index === 0}
                data-sound="none"
                onClick={() => onPick(rate)}
                className="flex w-full items-center justify-between border-page-label bg-page text-left hover:bg-[#f2cf7a]"
                style={{
                  height: px(48),
                  gap: px(12),
                  padding: `0 ${px(12)}`,
                  borderWidth: px(2),
                  fontSize: px(26),
                  lineHeight: 1,
                }}
              >
                <span>
                  <span className="font-display text-[#b56a0a]" style={{ fontSize: px(32) }}>
                    {rate}%
                  </span>{' '}
                  ({formatMoney(payout)})
                </span>
                <span className="text-page-label" style={{ fontSize: px(23) }}>
                  {hint}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
