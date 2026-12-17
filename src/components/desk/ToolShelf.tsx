import { useRef, type PointerEvent } from 'react'
import { getDayConfig } from '../../engine/economy'
import { selectCurrentCase, selectIsCurrentCaseDecided, useGameStore } from '../../store/gameStore'
import type { ToolId } from '../../types/game'
import { box, getPiece, getSpriteUrl, pieceBox, px, type OfficePieceId } from '../office'
import { OfficeSprite, OfficeText, PieceArt } from '../OfficeSprite'
import { PhotoScene } from '../tools/PhotoScene'

/** Tools the player opens and closes. The other ones arrive with the client. */
export type ToggleToolId = Extract<ToolId, 'magnifier' | 'manual' | 'catalog' | 'map'>

const TOGGLE_TOOLS: { id: ToggleToolId; label: string; piece: OfficePieceId }[] = [
  { id: 'magnifier', label: 'Lupa', piece: 'ferramenta_lupa' },
  { id: 'manual', label: 'Manual', piece: 'ferramenta_manual' },
  { id: 'catalog', label: 'Catálogo', piece: 'ferramenta_catalogo' },
  { id: 'map', label: 'Mapa', piece: 'ferramenta_mapa' },
]

function ToolLabel({ isActive = false, children }: { isActive?: boolean; children: string }) {
  return (
    <span
      className={`absolute inset-x-0 text-center ${isActive ? 'text-[#ffb13a]' : 'text-[#f1e4c4]'}`}
      style={{ top: px(125), fontSize: px(25), lineHeight: 1 }}
    >
      {children}
    </span>
  )
}

/** Lights a tool up under the pointer, or for as long as it is in use. */
function ToolGlow({ isOn }: { isOn: boolean }) {
  const { file, x, y, width, height } = getPiece('brilho_ferramenta')
  const firstTool = getPiece('ferramenta_interfone')
  return (
    <img
      src={getSpriteUrl(file)}
      alt=""
      draggable={false}
      className={`pointer-events-none max-w-none ${
        isOn ? '' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
      }`}
      style={box(x - firstTool.x, y - firstTool.y, width, height)}
    />
  )
}

/** Calls the next client once the current one has been stamped. */
function IntercomButton() {
  const isReady = useGameStore(
    (state) => state.phase === 'shift' && selectIsCurrentCaseDecided(state),
  )
  const isLastClient = useGameStore((state) => state.caseIndex + 1 >= state.cases.length)
  const callNextClient = useGameStore((state) => state.callNextClient)
  const readyLabel = isLastClient ? 'Encerrar' : 'Próximo'

  return (
    <>
      <button
        type="button"
        disabled={!isReady}
        data-sound="none"
        onClick={callNextClient}
        style={pieceBox('ferramenta_interfone')}
      >
        <PieceArt file={getPiece('ferramenta_interfone').file} />
        <ToolLabel isActive={isReady}>{isReady ? readyLabel : 'Interfone'}</ToolLabel>
      </button>
      {isReady && <OfficeSprite id="interfone_aceso" className="office-blink" />}
    </>
  )
}

/** Window pixels the pointer moves before a press becomes a pull. */
const PULL_DISTANCE = 4

/** Where the client's papers arrive. Pull the Polaroid out, or click to open and close it. */
function DocumentTray({ isPhotoOpen, isTrayLit, onTogglePhoto, onPullPhoto }: PhotoProps) {
  /** Where the photo was pressed, until it is pulled or released. */
  const press = useRef<{ x: number; y: number } | null>(null)
  const pullGesture = {
    onPointerDown: ({ clientX, clientY, button, pointerId, currentTarget }: PointerEvent) => {
      if (button !== 0 || isPhotoOpen) return
      press.current = { x: clientX, y: clientY }
      // A quick pull leaves the small photo before the first move event.
      currentTarget.setPointerCapture(pointerId)
    },
    onPointerMove: ({ clientX, clientY, pointerId, currentTarget, nativeEvent }: PointerEvent) => {
      const start = press.current
      if (!start || Math.hypot(clientX - start.x, clientY - start.y) < PULL_DISTANCE) return
      press.current = null
      // Otherwise the release would count as a click on the tray.
      currentTarget.releasePointerCapture(pointerId)
      onPullPhoto(nativeEvent)
    },
    onPointerUp: () => {
      press.current = null
    },
    onPointerCancel: () => {
      press.current = null
    },
  }
  const claimCase = useGameStore(selectCurrentCase)
  const textX = claimCase?.polaroid ? 200 : 129

  return (
    <>
      <OfficeSprite id="balcao_documentos" />
      {isTrayLit && <OfficeSprite id="brilho_balcao" />}
      <div className="absolute z-[31] text-center">
        <OfficeText
          x={textX}
          y={552}
          width={150}
          size={28}
          font="display"
          color="#e8dcb8"
        >
          DOCUMENTOS
        </OfficeText>
        <OfficeText x={textX} y={582} width={150} size={24} color="#c8bc98">
          do cliente
        </OfficeText>
      </div>
      {claimCase?.polaroid && (
        <button
          type="button"
          aria-label="Foto do cliente"
          aria-pressed={isPhotoOpen}
          data-sound="none"
          onClick={onTogglePhoto}
          {...pullGesture}
          className="touch-none hover:brightness-110"
          style={pieceBox('polaroid_miniatura')}
        >
          {/* While the photo is on the desk, its empty place takes it back. */}
          {!isPhotoOpen && (
            <>
              <PieceArt file={getPiece('polaroid_miniatura').file} />
              {/* The sprite shows one fixed photo; this covers it with the client's own. */}
              <PhotoSceneThumbnail />
            </>
          )}
        </button>
      )}
    </>
  )
}

function PhotoSceneThumbnail() {
  const claimCase = useGameStore(selectCurrentCase)
  if (!claimCase?.polaroid) return null
  return (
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
  )
}

interface PhotoProps {
  isPhotoOpen: boolean
  /** Set while the photo is held over the tray. */
  isTrayLit: boolean
  onTogglePhoto: () => void
  onPullPhoto: (event: globalThis.PointerEvent) => void
}

interface ToolShelfProps extends PhotoProps {
  openTools: ToggleToolId[]
  onToggle: (tool: ToggleToolId) => void
}

/** Fixed items on the left of the desk. */
export function ToolShelf({ openTools, onToggle, ...photo }: ToolShelfProps) {
  const day = useGameStore((state) => state.day)
  const { tools } = getDayConfig(day)

  return (
    <>
      <DocumentTray {...photo} />
      <OfficeSprite id="painel_ferramentas" />
      <IntercomButton />
      <div style={pieceBox('ferramenta_cafe')}>
        <PieceArt file={getPiece('ferramenta_cafe').file} />
        <ToolLabel>Café</ToolLabel>
      </div>
      {TOGGLE_TOOLS.filter(({ id }) => tools.includes(id)).map(({ id, label, piece }) => {
        const isOpen = openTools.includes(id)
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isOpen}
            data-sound="toggle"
            onClick={() => onToggle(id)}
            className="group"
            style={pieceBox(piece)}
          >
            <PieceArt file={getPiece(piece).file} />
            <ToolLabel isActive={isOpen}>{label}</ToolLabel>
            <ToolGlow isOn={id === 'magnifier' && isOpen} />
          </button>
        )
      })}
    </>
  )
}
