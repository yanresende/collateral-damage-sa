import { getDayConfig } from '../../engine/economy'
import { isClosingTime } from '../../engine/shift'
import { useGameStore } from '../../store/gameStore'
import type { ToolId } from '../../types/game'
import { box, getPiece, getSpriteUrl, pieceBox, type OfficePieceId } from '../office'
import { OfficeSprite, PieceArt } from '../OfficeSprite'
import { CoffeeMug } from './CoffeeMug'
import { ToolGlow, ToolLabel } from './ToolParts'

/** Tools the player opens and closes. The other ones arrive with the client. */
type ShelfToolId = Extract<ToolId, 'magnifier' | 'manual' | 'catalog' | 'map'>
export type ToggleToolId = ShelfToolId | 'terminal'

const TOGGLE_TOOLS: { id: ShelfToolId; label: string; piece: OfficePieceId }[] = [
  { id: 'magnifier', label: 'Lupa', piece: 'ferramenta_lupa' },
  { id: 'manual', label: 'Manual', piece: 'ferramenta_manual' },
  { id: 'catalog', label: 'Catálogo', piece: 'ferramenta_catalogo' },
  { id: 'map', label: 'Mapa', piece: 'ferramenta_mapa' },
]

/** On the right end of the desk, over the papers like the stamp drawer. */
const TERMINAL_BOX = { ...box(1674, 436, 210, 105), zIndex: 44 }

/** Calls the first client, and each next one once the current has their papers back. */
function IntercomButton({ isReady }: { isReady: boolean }) {
  const isOver = useGameStore((state) => isClosingTime(state.clock) && state.visits.length === 0)
  const callNextClient = useGameStore((state) => state.callNextClient)
  const readyLabel = isOver ? 'Encerrar' : 'Próximo'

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
  const hasTerminal = useGameStore((state) => state.ownedItems.includes('search-terminal'))

  return (
    <>
      <OfficeSprite id="painel_ferramentas" />
      <IntercomButton isReady={canCallNext} />
      <CoffeeMug />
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
      {hasTerminal && (
        <button
          type="button"
          aria-label="Terminal"
          aria-pressed={openTools.includes('terminal')}
          data-sound="toggle"
          onClick={() => onToggle('terminal')}
          className="hover:brightness-125"
          style={TERMINAL_BOX}
        >
          <img
            src={getSpriteUrl('balcao/terminal.png')}
            alt=""
            draggable={false}
            className="size-full max-w-none"
          />
        </button>
      )}
    </>
  )
}
