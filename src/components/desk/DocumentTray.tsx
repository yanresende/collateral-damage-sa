import { motion } from 'framer-motion'
import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { playSound } from '../../audio/sounds'
import type { ClaimCase, Verdict } from '../../types/game'
import { box, getPiece, getSpriteUrl, px } from '../office'
import { OfficeSprite, OfficeText, PieceArt } from '../OfficeSprite'
import { PhotoScene } from '../tools/PhotoScene'
import { VERDICT_STYLES } from '../verdicts'

/** What a client brings. It all goes back to them in the end. */
export type ClientPaperId = 'form' | 'polaroid'

/** The dark bottom of the tray. Papers come and go through its top, under the slot. */
const FLOOR = { x: 24, y: 476, width: 366, height: 230 }
const FORM = { x: 52, y: 517, size: 144 }
const PHOTO = { x: 224, y: 510 }

/** Window pixels the pointer moves before a press becomes a pull. */
const PULL_DISTANCE = 4

interface TrayPaperProps {
  label: string
  x: number
  y: number
  width: number
  height: number
  isOnDesk: boolean
  onToggle: () => void
  onPull: (event: globalThis.PointerEvent) => void
  children: ReactNode
}

/** A small paper. Pull it out, or click to take it and to put it back. */
function TrayPaper(props: TrayPaperProps) {
  const { label, x, y, width, height, isOnDesk, onToggle, onPull, children } = props
  /** Where the paper was pressed, until it is pulled or released. */
  const press = useRef<{ x: number; y: number } | null>(null)
  const forgetPress = () => {
    press.current = null
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isOnDesk}
      data-sound="none"
      onClick={onToggle}
      onPointerDown={({ clientX, clientY, button, pointerId, currentTarget }: PointerEvent) => {
        if (button !== 0 || isOnDesk) return
        press.current = { x: clientX, y: clientY }
        // A quick pull leaves the small paper before the first move event.
        currentTarget.setPointerCapture(pointerId)
      }}
      onPointerMove={({ clientX, clientY, pointerId, currentTarget, nativeEvent }: PointerEvent) => {
        const start = press.current
        if (!start || Math.hypot(clientX - start.x, clientY - start.y) < PULL_DISTANCE) return
        forgetPress()
        // Otherwise the release would count as a click on the tray.
        currentTarget.releasePointerCapture(pointerId)
        onPull(nativeEvent)
      }}
      onPointerUp={forgetPress}
      onPointerCancel={forgetPress}
      className="touch-none hover:brightness-110"
      style={box(x - FLOOR.x, y - FLOOR.y, width, height)}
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
        <PhotoScene
          polaroid={claimCase.polaroid}
          claimedSuperId={claimCase.form.claimedSuperId}
          className="size-full"
        />
      </span>
    </>
  )
}

/** The papers sliding in from the client and, once stamped and all back, out to them again. */
function ClientPapers({ claimCase, ...tray }: DocumentTrayProps & { claimCase: ClaimCase }) {
  const { verdict, onDesk, isReturned, onToggle, onPull } = tray
  const photo = getPiece('polaroid_miniatura')

  useEffect(() => {
    playSound('paper')
  }, [isReturned])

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
      transition={{ duration: 0.35, ease: isReturned ? 'easeIn' : 'easeOut' }}
    >
      <TrayPaper
        label="Formulário do cliente"
        x={FORM.x}
        y={FORM.y}
        width={FORM.size}
        height={FORM.size}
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
  /** The label moves to whatever part of the tray is free. */
  const labelX = hasForm ? 212 : hasPhoto ? 48 : 132
  const [title, subtitle] = isAwaitingReturn
    ? ['DEVOLVA', 'ao cliente']
    : ['DOCUMENTOS', 'do cliente']
  const glow = getPiece('brilho_balcao')

  return (
    <>
      <OfficeSprite id="balcao_documentos" />
      {(isLit || isAwaitingReturn) && (
        <img
          src={getSpriteUrl(glow.file)}
          alt=""
          draggable={false}
          className={`pointer-events-none max-w-none ${isLit ? '' : 'office-blink'}`}
          style={{ ...box(glow.x, glow.y, glow.width, glow.height), zIndex: glow.z }}
        />
      )}
      {!(hasForm && hasPhoto) && (
        <div className="absolute z-[31] text-center">
          <OfficeText x={labelX} y={552} width={150} size={28} font="display" color="#e8dcb8">
            {title}
          </OfficeText>
          <OfficeText x={labelX} y={582} width={150} size={24} color="#c8bc98">
            {subtitle}
          </OfficeText>
        </div>
      )}
      <div
        className="overflow-clip"
        style={{ ...box(FLOOR.x, FLOOR.y, FLOOR.width, FLOOR.height), zIndex: 35 }}
      >
        {claimCase && <ClientPapers key={claimCase.id} {...props} claimCase={claimCase} />}
      </div>
    </>
  )
}
