import { useState } from 'react'
import { getDayConfig } from '../../engine/economy'
import { isClosingTime } from '../../engine/shift'
import { useGameStore } from '../../store/gameStore'
import type { GameDay, ToolId } from '../../types/game'
import { box, getSpriteUrl, type OfficePieceId } from '../office'
import { CoffeeMug } from './CoffeeMug'
import { CounterObject } from './CounterObject'
import { PLACES } from './counterPlaces'

/** Tools the player opens and closes. The other ones arrive with the client. */
type ShelfToolId = Extract<ToolId, 'magnifier' | 'manual' | 'catalog' | 'map'>
export type ToggleToolId = ShelfToolId | 'terminal' | 'uv' | 'phone' | 'price_table' | 'archive'

/** Things on the counter that become a paper on the desk. They can be pulled, and dropped back. */
export type StoredId = 'map' | 'manual' | 'catalog' | 'transcript'

const COUNTER_TOOLS: { id: StoredId | 'magnifier'; label: string; piece: OfficePieceId }[] = [
  { id: 'map', label: 'Mapa', piece: 'objeto_mapa' },
  { id: 'transcript', label: 'Falas', piece: 'microfone' },
  { id: 'manual', label: 'Manual', piece: 'objeto_manual' },
  { id: 'magnifier', label: 'Lupa', piece: 'objeto_lupa' },
  { id: 'catalog', label: 'Catálogo', piece: 'objeto_catalogo' },
]

/** The microphone is there from the first day, and is nobody's tool in `days.json`. */
const hasTool = (day: GameDay, id: StoredId | 'magnifier') =>
  id === 'transcript' || getDayConfig(day).tools.includes(id)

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

  return (
    <CounterObject
      name={isReady ? (isOver ? 'Encerrar' : 'Próximo') : 'Interfone'}
      piece="objeto_interfone"
      file={isReady ? 'balcao/objeto_interfone_aceso.png' : undefined}
      place={PLACES.intercom}
      isDisabled={!isReady}
      isCalling={isReady}
      sound="none"
      onClick={callNextClient}
    />
  )
}

interface ToolShelfProps {
  openTools: ToggleToolId[]
  isTranscriptOpen: boolean
  onToggle: (tool: ToggleToolId | 'transcript') => void
  onPull: (tool: StoredId, event: PointerEvent) => void
  canCallNext: boolean
  /** Someone at the booth is still to be judged: the microphone is on. */
  isListening: boolean
  /** The paper held over the counter. */
  awaited: string | null
}

/** The things on the counter, and the other tools around the desk. */
export function ToolShelf({
  openTools,
  isTranscriptOpen,
  onToggle,
  onPull,
  canCallNext,
  isListening,
  awaited,
}: ToolShelfProps) {
  const day = useGameStore((state) => state.day)
  const { tools } = getDayConfig(day)
  const hasTerminal = useGameStore((state) => state.ownedItems.includes('search-terminal'))
  /** What is new today says its name until the first use. */
  const [used, setUsed] = useState<string[]>([])
  const isNew = (id: StoredId | 'magnifier') =>
    !used.includes(id) && (day === 1 || !hasTool((day - 1) as GameDay, id))

  return (
    <>
      <IntercomButton isReady={canCallNext} />
      <CoffeeMug />
      {COUNTER_TOOLS.filter(({ id }) => hasTool(day, id)).map(({ id, label, piece }) => {
        const isOpen = id === 'transcript' ? isTranscriptOpen : openTools.includes(id)
        const isStored = id !== 'magnifier'
        // The microphone stays in place: only its transcript goes to the desk.
        const isAway = isOpen && isStored && id !== 'transcript'
        const markUsed = () => setUsed((current) => [...current, id])
        return (
          <CounterObject
            key={id}
            name={label}
            piece={piece}
            file={id === 'transcript' && isListening ? 'balcao/microfone_ligado.png' : undefined}
            place={PLACES[id]}
            isPressed={isOpen}
            isAway={isAway}
            isActive={isOpen && !isAway}
            isCalling={!isOpen && isNew(id)}
            isAwaited={awaited === id}
            onClick={() => {
              markUsed()
              onToggle(id)
            }}
            onPull={
              isStored && !isOpen
                ? (event) => {
                    markUsed()
                    onPull(id, event)
                  }
                : undefined
            }
          />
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
