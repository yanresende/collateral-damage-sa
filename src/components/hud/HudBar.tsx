import { bribe } from '../../data'
import { isAudited } from '../../engine/bribe'
import { getDayConfig } from '../../engine/economy'
import { formatClock, getEfficiency, isLastCall } from '../../engine/shift'
import { selectLastDismissedIndex, useGameStore } from '../../store/gameStore'
import { formatMoney } from '../format'
import { box, getPiece, pieceBox, px } from '../office'
import { PieceArt } from '../OfficeSprite'

/** Left edge of each slot of the bar, between the dividers of the sprite. */
const SLOTS = [24, 261, 507, 747, 987]

interface HudStatProps {
  x: number
  label: string
  value: string
  color?: string
}

function HudStat({ x, label, value, color = '#ffb13a' }: HudStatProps) {
  return (
    <div className="flex items-center" style={{ ...box(x, 0, undefined, 57), gap: px(12) }}>
      <dt className="text-[#b9b2a2]" style={{ fontSize: px(28), lineHeight: 1 }}>
        {label}
      </dt>
      <dd className="font-display" style={{ color, fontSize: px(34), lineHeight: 1 }}>
        {value}
      </dd>
    </div>
  )
}

export function HudBar({ onPause }: { onPause: () => void }) {
  const day = useGameStore((state) => state.day)
  const balance = useGameStore((state) => state.balance)
  const allResults = useGameStore((state) => state.results)
  const lastDismissed = useGameStore(selectLastDismissedIndex)
  const clock = useGameStore((state) => state.clock)
  const isSlow = useGameStore((state) => Boolean(state.coffeeSeconds))
  const isUnderAudit = useGameStore((state) => isAudited(state.day, state.storyVerdicts))

  // The stamp of the client still at the booth does not count yet, or it would tell an error.
  const results = allResults.slice(0, lastDismissed + 1)
  const correctCount = results.filter(({ isCorrect }) => isCorrect).length
  const efficiency = getEfficiency(results)

  const stats = [
    { label: 'DIA', value: String(day) },
    {
      label: 'RELÓGIO',
      value: formatClock(clock),
      color: isLastCall(clock) ? '#ff6a55' : isSlow ? '#8fc7ff' : undefined,
    },
    { label: 'COTA', value: `${correctCount}/${getDayConfig(day).quota}` },
    {
      // Under audit the boss watches the efficiency, and so does the player.
      label: isUnderAudit ? bribe.auditLabel : 'EFICIÊNCIA',
      value: efficiency === null ? '--' : `${efficiency}%`,
      color: isUnderAudit ? '#ff6a55' : undefined,
    },
    { label: 'SALDO', value: formatMoney(balance) },
  ]

  return (
    <header style={pieceBox('barra_topo')}>
      <PieceArt file={getPiece('barra_topo').file} />
      <dl>
        {stats.map((stat, index) => (
          <HudStat key={stat.label} x={SLOTS[index]} {...stat} />
        ))}
      </dl>
      <button
        type="button"
        onClick={onPause}
        className="font-display text-white hover:brightness-125 hover:text-[#ffb13a]"
        style={{ ...box(1785, 9, 114, 42), fontSize: px(28), lineHeight: 1 }}
      >
        PAUSA
      </button>
    </header>
  )
}
