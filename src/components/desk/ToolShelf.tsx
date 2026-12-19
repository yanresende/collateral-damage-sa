import { useState } from 'react'
import { getDayConfig } from '../../engine/economy'
import { isClosingTime } from '../../engine/shift'
import { useGameStore } from '../../store/gameStore'
import type { GameDay, ToolId } from '../../types/game'
import { box, getPiece, getSpriteUrl, pieceBox, type OfficePieceId } from '../office'
import { CoffeeMug } from './CoffeeMug'
import { CounterObject } from './CounterObject'
import { BACK_PLACES, PLACES } from './counterPlaces'

/** Tools the player opens and closes. The other ones arrive with the client. */
type ShelfToolId = Extract<ToolId, 'magnifier' | 'manual' | 'catalog' | 'map'>
export type ToggleToolId = ShelfToolId | 'terminal' | 'uv' | 'phone' | 'price_table' | 'archive'

/** Things on the counter that become a paper on the desk. They can be pulled, and dropped back. */
export type StoredId = 'map' | 'manual' | 'catalog' | 'transcript'

/** Papers kept at the back of the desk, which work the same way. */
export type BackPaperId = 'archive' | 'price_table'

const COUNTER_TOOLS: { id: StoredId | 'magnifier'; label: string; piece: OfficePieceId }[] = [
  { id: 'map', label: 'Mapa', piece: 'objeto_mapa' },
  { id: 'transcript', label: 'Falas', piece: 'microfone' },
  { id: 'manual', label: 'Manual', piece: 'objeto_manual' },
  { id: 'magnifier', label: 'Lupa', piece: 'objeto_lupa' },
  { id: 'catalog', label: 'Catálogo', piece: 'objeto_catalogo' },
]

/** At the back of the desk. Each arrives in its day. */
const BACK_TOOLS: { id: keyof typeof BACK_PLACES; label: string; piece: OfficePieceId }[] = [
  { id: 'archive', label: 'Arquivo', piece: 'arquivo' },
  { id: 'price_table', label: 'Tabela', piece: 'tabela' },
  { id: 'phone', label: 'Telefone', piece: 'telefone' },
  { id: 'uv', label: 'Luz UV', piece: 'luz_uv' },
]

/** The microphone is there from the first day, and is nobody's tool in `days.json`. */
const hasTool = (day: GameDay, id: ToolId | 'transcript') =>
  id === 'transcript' || getDayConfig(day).tools.includes(id)

/** On the right end of the desk, over the papers like the stamp drawer. */
const TERMINAL_BOX = { ...box(1674, 436, 210, 105), zIndex: 44 }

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
  onPull: (tool: StoredId | BackPaperId, event: PointerEvent) => void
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
  const isNew = (id: ToolId | 'transcript') =>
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
      {openTools.includes('uv') && (
        <img
          src={getSpriteUrl('mesa/luz_uv_facho.png')}
          alt=""
          draggable={false}
          className="pointer-events-none max-w-none"
          style={pieceBox('luz_uv')}
        />
      )}
      {BACK_TOOLS.filter(({ id }) => tools.includes(id)).map(({ id, label, piece }) => {
        const isOpen = openTools.includes(id)
        const markUsed = () => setUsed((current) => [...current, id])
        return (
          <CounterObject
            key={id}
            name={label}
            piece={piece}
            // The open drawer, the empty stand, the handset off the hook, the lit tube.
            file={isOpen ? getPiece(piece).file.replace('.png', '_em_uso.png') : undefined}
            place={BACK_PLACES[id]}
            isPressed={isOpen}
            isActive={isOpen && id === 'uv'}
            isCalling={!isOpen && isNew(id)}
            onClick={() => {
              markUsed()
              onToggle(id)
            }}
            onPull={
              (id === 'archive' || id === 'price_table') && !isOpen
                ? (event) => {
                    markUsed()
                    onPull(id, event)
                  }
                : undefined
            }
          />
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
