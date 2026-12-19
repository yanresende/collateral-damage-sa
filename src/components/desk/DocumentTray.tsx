import { motion } from 'framer-motion'
import { useEffect, type ReactNode } from 'react'
import { playSound } from '../../audio/sounds'
import type { ClaimCase, Verdict } from '../../types/game'
import { box, getPiece, getSpriteUrl, px } from '../office'
import { OfficeSprite, OfficeText, PieceArt } from '../OfficeSprite'
import { getArrivalSeconds } from '../booth/walk'
import { useGameStore } from '../../store/gameStore'
import { PhotoScene } from '../tools/PhotoScene'
import { VERDICT_STYLES } from '../verdicts'
import { usePull } from './usePull'

/** What a client brings. It all goes back to them in the end. */
export type ClientPaperId = 'form' | 'polaroid'

/** The top of the counter. Papers come and go through the slot at its far end. */
const FLOOR = { x: 6, y: 474, width: 390, height: 252 }
const FORM = { x: 45, y: 540, size: 144, turn: -8 }
const PHOTO = { x: 228, y: 528, turn: 4 }

interface TrayPaperProps {
  label: string
  x: number
  y: number
  width: number
  height: number
  /** Left askew on the counter, in degrees. */
  turn: number
  isOnDesk: boolean
  onToggle: () => void
  onPull: (event: globalThis.PointerEvent) => void
  children: ReactNode
}

/** A small paper. Pull it out, or click to take it and to put it back. */
function TrayPaper(props: TrayPaperProps) {
  const { label, x, y, width, height, turn, isOnDesk, onToggle, onPull, children } = props
  const pull = usePull(isOnDesk ? null : onPull)

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isOnDesk}
      data-sound="none"
      onClick={onToggle}
      {...pull}
      className="touch-none hover:brightness-110"
      style={{ ...box(x - FLOOR.x, y - FLOOR.y, width, height), rotate: `${turn}deg` }}
    >
      {/* While the paper is on the desk, its empty place takes it back. */}
      {!isOnDesk && children}
    </button>
  )
}

function FormThumbnail({ verdict }: { verdict: Verdict | null }) {
  return (
    <>
      <PieceArt file="papeis/formulario_miniatura.png" />
      {verdict && (
        <span
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[8deg] font-display mix-blend-multiply"
          style={{
            color: VERDICT_STYLES[verdict].ink,
            border: `${px(3)} solid`,
            padding: `${px(3)} ${px(5)}`,
            fontSize: px(21),
            lineHeight: 1,
          }}
        >
          {VERDICT_STYLES[verdict].label}
        </span>
      )}
    </>
  )
}

function PhotoThumbnail({ claimCase }: { claimCase: ClaimCase }) {
  if (!claimCase.polaroid) return null
  return (
    <>
      <PieceArt file={getPiece('polaroid_miniatura').file} />
      {/* The sprite shows one fixed photo; this covers it with the client's own. */}
      <span
        className="absolute origin-top-left rotate-[5.6deg]"
        style={{ left: px(20), top: px(7), width: px(98), height: px(98) }}
      >
        <PhotoScene polaroid={claimCase.polaroid} className="size-full" />
      </span>
    </>
  )
}

/** The papers sliding in from the client and, once stamped and all back, out to them again. */
function ClientPapers({ claimCase, ...tray }: DocumentTrayProps & { claimCase: ClaimCase }) {
  const { verdict, onDesk, isReturned, onToggle, onPull } = tray
  const photo = getPiece('polaroid_miniatura')

  // The papers come when the client is at the glass.
  const arrival = useGameStore((state) => getArrivalSeconds(state.caseIndex))
  const delay = isReturned ? 0 : arrival

  useEffect(() => {
    const timer = setTimeout(() => playSound('paper'), delay * 1000)
    return () => clearTimeout(timer)
  }, [delay])

  const paperProps = (id: ClientPaperId) => ({
    isOnDesk: onDesk.includes(id),
    onToggle: () => onToggle(id),
    onPull: (event: globalThis.PointerEvent) => onPull(id, event),
  })

  return (
    <motion.div
      className="absolute inset-0"
      inert={isReturned}
      initial={{ y: '-100%' }}
      animate={{ y: isReturned ? '-100%' : 0 }}
      transition={{ delay, duration: 0.35, ease: isReturned ? 'easeIn' : 'easeOut' }}
    >
      <TrayPaper
        label="Formulário do cliente"
        x={FORM.x}
        y={FORM.y}
        width={FORM.size}
        height={FORM.size}
        turn={FORM.turn}
        {...paperProps('form')}
      >
        <FormThumbnail verdict={verdict} />
      </TrayPaper>
      {claimCase.polaroid && (
        <TrayPaper
          label="Foto do cliente"
          x={PHOTO.x}
          y={PHOTO.y}
          width={photo.width}
          height={photo.height}
          turn={PHOTO.turn}
          {...paperProps('polaroid')}
        >
          <PhotoThumbnail claimCase={claimCase} />
        </TrayPaper>
      )}
    </motion.div>
  )
}

export interface DocumentTrayProps {
  claimCase: ClaimCase | null
  /** The stamp on the form, once decided. */
  verdict: Verdict | null
  /** The client's papers that are on the desk now. */
  onDesk: ClientPaperId[]
  /** Stamped and all back in the tray: the client takes them. */
  isReturned: boolean
  /** Set while a paper is held over the tray. */
  isLit: boolean
  onToggle: (paper: ClientPaperId) => void
  onPull: (paper: ClientPaperId, event: globalThis.PointerEvent) => void
}

/** The counter where the client leaves the papers, and gets them back. */
export function DocumentTray(props: DocumentTrayProps) {
  const { claimCase, verdict, onDesk, isReturned, isLit } = props
  const isAwaitingReturn = verdict !== null && !isReturned

  const hasForm = claimCase !== null && !isReturned && !onDesk.includes('form')
  const hasPhoto = Boolean(claimCase?.polaroid) && !isReturned && !onDesk.includes('polaroid')
  /** The request moves to whatever part of the counter is free. */
  const requestX = hasForm ? 212 : hasPhoto ? 48 : 126
  const glow = getPiece('brilho_balcao')

  return (
    <>
      <OfficeSprite id="balcao" />
      {(isLit || isAwaitingReturn) && (
        <img
          src={getSpriteUrl(glow.file)}
          alt=""
          draggable={false}
          className={`pointer-events-none max-w-none ${isLit ? '' : 'office-blink'}`}
          style={{ ...box(glow.x, glow.y, glow.width, glow.height), zIndex: glow.z }}
        />
      )}
      <div className="absolute z-[31] text-center">
        <OfficeText x={72} y={483} width={258} size={22} font="display" color="#3a4030">
          DOCUMENTOS
        </OfficeText>
        {isAwaitingReturn && (
          <>
            <OfficeText x={requestX} y={588} width={156} size={30} font="display" color="#ffe9a8">
              DEVOLVA
            </OfficeText>
            <OfficeText x={requestX} y={621} width={156} size={26} color="#f1e4c4">
              ao cliente
            </OfficeText>
          </>
        )}
      </div>
      <div
        className="overflow-clip"
        style={{ ...box(FLOOR.x, FLOOR.y, FLOOR.width, FLOOR.height), zIndex: 35 }}
      >
        {claimCase && <ClientPapers key={claimCase.id} {...props} claimCase={claimCase} />}
      </div>
    </>
  )
}
