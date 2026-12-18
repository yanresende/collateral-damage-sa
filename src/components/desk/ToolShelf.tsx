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
export type ToggleToolId = ShelfToolId | 'terminal' | 'uv' | 'phone' | 'price_table' | 'archive'

const TOGGLE_TOOLS: { id: ShelfToolId; label: string; piece: OfficePieceId }[] = [
  { id: 'magnifier', label: 'Lupa', piece: 'ferramenta_lupa' },
  { id: 'manual', label: 'Manual', piece: 'ferramenta_manual' },
  { id: 'catalog', label: 'Catálogo', piece: 'ferramenta_catalogo' },
  { id: 'map', label: 'Mapa', piece: 'ferramenta_mapa' },
]

/** On the right end of the desk, over the papers like the stamp drawer. */
const TERMINAL_BOX = { ...box(1674, 436, 210, 105), zIndex: 44 }
/** Top-edge desk tools, arranged cleanly left of the stamp drawer tab (x=1197). */
const ARCHIVE_BOX = { ...box(426, 435, 174, 48), zIndex: 44 }
const PRICE_TABLE_BOX = { ...box(612, 435, 174, 48), zIndex: 44 }
const PHONE_BOX = { ...box(798, 435, 174, 48), zIndex: 44 }
const UV_BOX = { ...box(984, 435, 196, 48), zIndex: 44 }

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
      {tools.includes('archive') && (
        <button
          type="button"
          aria-pressed={openTools.includes('archive')}
          data-sound="toggle"
          onClick={() => onToggle('archive')}
          className={`flex items-center justify-center border-outline font-display transition-colors ${
            openTools.includes('archive')
              ? 'bg-[#6b4d2b] text-[#f3ead6]'
              : 'bg-[#3c3830] text-[#e6dec8] hover:bg-[#524c41]'
          }`}
          style={{
            ...ARCHIVE_BOX,
            borderWidth: '0.125rem',
            fontSize: '1rem',
            lineHeight: 1,
          }}
        >
          ARQUIVO
        </button>
      )}
      {tools.includes('price_table') && (
        <button
          type="button"
          aria-pressed={openTools.includes('price_table')}
          data-sound="toggle"
          onClick={() => onToggle('price_table')}
          className={`flex items-center justify-center border-outline font-display transition-colors ${
            openTools.includes('price_table')
              ? 'bg-[#8f5e1c] text-[#f3ead6]'
              : 'bg-[#3c3830] text-[#e6dec8] hover:bg-[#524c41]'
          }`}
          style={{
            ...PRICE_TABLE_BOX,
            borderWidth: '0.125rem',
            fontSize: '1rem',
            lineHeight: 1,
          }}
        >
          TABELA
        </button>
      )}
      {tools.includes('phone') && (
        <button
          type="button"
          aria-pressed={openTools.includes('phone')}
          data-sound="toggle"
          onClick={() => onToggle('phone')}
          className={`flex items-center justify-center border-outline font-display transition-colors ${
            openTools.includes('phone')
              ? 'bg-[#2d5a7b] text-[#f3ead6]'
              : 'bg-[#3c3830] text-[#e6dec8] hover:bg-[#524c41]'
          }`}
          style={{
            ...PHONE_BOX,
            borderWidth: '0.125rem',
            fontSize: '1rem',
            lineHeight: 1,
          }}
        >
          TELEFONE
        </button>
      )}
      {tools.includes('uv') && (
        <button
          type="button"
          aria-pressed={openTools.includes('uv')}
          data-sound="toggle"
          onClick={() => onToggle('uv')}
          className={`flex items-center justify-center border-outline font-display transition-colors ${
            openTools.includes('uv')
              ? 'bg-[#6b2fa0] text-[#e7fff5] shadow-[0_0_0.75rem_#a45ee5]'
              : 'bg-[#2c1a40] text-[#d4b8f0] hover:bg-[#422563]'
          }`}
          style={{
            ...UV_BOX,
            borderWidth: '0.125rem',
            fontSize: '1rem',
            lineHeight: 1,
          }}
        >
          {openTools.includes('uv') ? 'LUZ UV: LIGADA' : 'LUZ UV'}
        </button>
      )}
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
