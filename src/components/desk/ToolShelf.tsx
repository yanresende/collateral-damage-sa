import { getDayConfig } from '../../engine/economy'
import { useGameStore } from '../../store/gameStore'
import type { ToolId } from '../../types/game'
import { box, getPiece, getSpriteUrl, pieceBox, px, type OfficePieceId } from '../office'
import { OfficeSprite, PieceArt } from '../OfficeSprite'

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

/** Calls the next client once the current one has their papers back. */
function IntercomButton({ isReady }: { isReady: boolean }) {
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

interface ToolShelfProps {
  openTools: ToggleToolId[]
  onToggle: (tool: ToggleToolId) => void
  canCallNext: boolean
}

/** Fixed items on the left of the desk. */
export function ToolShelf({ openTools, onToggle, canCallNext }: ToolShelfProps) {
  const day = useGameStore((state) => state.day)
  const { tools } = getDayConfig(day)

  return (
    <>
      <OfficeSprite id="painel_ferramentas" />
      <IntercomButton isReady={canCallNext} />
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
