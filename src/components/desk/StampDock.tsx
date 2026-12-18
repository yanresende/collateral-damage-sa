import { motion, type PanInfo } from 'framer-motion'
import { playSound } from '../../audio/sounds'
import { getDayConfig } from '../../engine/economy'
import { useGameStore } from '../../store/gameStore'
import type { Verdict } from '../../types/game'
import { box, getPiece, getSpriteUrl, pieceBox, px, type OfficePieceId } from '../office'
import { PieceArt } from '../OfficeSprite'
import { VERDICT_STYLES } from '../verdicts'
import { useDragClickGuard } from './useDragClickGuard'

export interface Point {
  x: number
  y: number
}

interface StampProps {
  verdict: Verdict
  isArmed: boolean
  isDisabled: boolean
  onToggle: () => void
  onHold: () => void
  onMove: (point: Point) => void
  onDrop: (point: Point) => void
  /** Held over the form: lets the preview of the mark show through. */
  isOverForm: boolean
}

function Stamp({ verdict, isArmed, isDisabled, onToggle, onHold, onMove, onDrop, isOverForm }: StampProps) {
  const { label, stamp } = VERDICT_STYLES[verdict]
  const clickGuard = useDragClickGuard()

  return (
    <motion.button
      type="button"
      disabled={isDisabled}
      aria-pressed={isArmed}
      drag={!isDisabled}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ zIndex: 60 }}
      {...clickGuard}
      data-sound="stamp-grab"
      onDragStart={() => {
        clickGuard.onDragStart()
        playSound('stamp-grab')
        onHold()
      }}
      onDrag={(_event, info: PanInfo) => onMove(info.point)}
      animate={{ opacity: isOverForm ? 0.2 : 1 }}
      transition={{ duration: 0.12 }}
      onClick={onToggle}
      onDragEnd={(_event, info: PanInfo) => onDrop(info.point)}
      className="touch-none"
      style={pieceBox(stamp)}
    >
      <PieceArt file={getPiece(stamp).file} />
      <span
        className="absolute inset-x-0 flex items-center justify-center font-display text-white"
        style={{ top: px(84), height: px(51), fontSize: px(34), lineHeight: 1 }}
      >
        {label}
      </span>
    </motion.button>
  )
}

/** An effect the art pack places on one stamp, moved to the slot of another. */
function SlotEffect({ id, from, to }: { id: OfficePieceId; from: OfficePieceId; to: OfficePieceId }) {
  const { file, x, y, width, height, z } = getPiece(id)
  return (
    <img
      src={getSpriteUrl(file)}
      alt=""
      draggable={false}
      className="pointer-events-none max-w-none"
      style={{ ...box(x + getPiece(to).x - getPiece(from).x, y, width, height), zIndex: z }}
    />
  )
}

interface StampDockProps {
  /** The stamp picked by a click or held by the pointer. */
  active: Verdict | null
  isDisabled: boolean
  onArm: (verdict: Verdict | null) => void
  onHold: (verdict: Verdict) => void
  /** Called with the window position of the stamp being dragged. */
  onMove: (point: Point) => void
  /** Called with the window position where a dragged stamp was released. */
  onDrop: (verdict: Verdict, point: Point) => void
  /** The stamp held over the form. */
  overForm: Verdict | null
}

/** The stamps in the open drawer. Drag one onto the form, or click it and then click the form. */
export function StampDock({ active, isDisabled, onArm, onHold, onMove, onDrop, overForm }: StampDockProps) {
  const day = useGameStore((state) => state.day)
  const { stamps } = getDayConfig(day)

  return (
    <div role="group" aria-label="Carimbos">
      {stamps.map((verdict) => (
        <Stamp
          key={verdict}
          verdict={verdict}
          isArmed={active === verdict}
          isDisabled={isDisabled}
          onToggle={() => onArm(active === verdict ? null : verdict)}
          onHold={() => onHold(verdict)}
          onMove={onMove}
          onDrop={(point) => onDrop(verdict, point)}
          isOverForm={overForm === verdict}
        />
      ))}
      {stamps
        .filter((verdict) => isDisabled || (active !== null && active !== verdict))
        .map((verdict) => (
          <SlotEffect
            key={verdict}
            id="veu_carimbo"
            from="carimbo_negado"
            to={VERDICT_STYLES[verdict].stamp}
          />
        ))}
      {active && (
        <SlotEffect id="brilho_carimbo" from="carimbo_aprovado" to={VERDICT_STYLES[active].stamp} />
      )}
    </div>
  )
}
