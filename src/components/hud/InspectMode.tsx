import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import { createPortal } from 'react-dom'
import { playSound } from '../../audio/sounds'
import { useConversation } from '../../store/conversation'
import { selectCurrentCase, selectIsCurrentCaseDecided, useGameStore } from '../../store/gameStore'
import { box, getSpriteUrl, pieceBox, px } from '../office'

const MESSAGES = {
  found: 'DISCREPÂNCIA!',
  known: 'ISSO JÁ FOI QUESTIONADO',
  none: 'NADA DE ERRADO ENTRE OS DOIS',
}
const MESSAGE_MS = 1100

const getInspected = (target: EventTarget | null): HTMLElement | null =>
  target instanceof Element ? target.closest<HTMLElement>('[data-inspect]') : null

/** The frames and the line between what was pointed at, in window coordinates. */
interface Marks {
  frames: { left: number; top: number; width: number; height: number }[]
  pointer: { x: number; y: number }
}

/**
 * Points at two things that do not match, anywhere on the desk or in the booth, so that the
 * inspector asks the client about them. Anything with `data-inspect` can be pointed at.
 */
function InspectLayer({ onClose }: { onClose: () => void }) {
  const inspect = useGameStore((state) => state.inspect)
  const interrupt = useConversation((state) => state.interrupt)
  const [picked, setPicked] = useState<HTMLElement[]>([])
  const [outcome, setOutcome] = useState<keyof typeof MESSAGES | null>(null)
  const [marks, setMarks] = useState<Marks>({ frames: [], pointer: { x: 0, y: 0 } })

  /** Measures again at each move, since papers may be dragged meanwhile. */
  const measure = useEffectEvent((elements: HTMLElement[], event: PointerEvent) =>
    setMarks({
      frames: elements
        .filter((element) => element.isConnected)
        .map((element) => {
          const { left, top, width, height } = element.getBoundingClientRect()
          return { left: left - 5, top: top - 5, width: width + 10, height: height + 10 }
        }),
      pointer: { x: event.clientX, y: event.clientY },
    }),
  )

  const pointAt = useEffectEvent((event: PointerEvent) => {
    const element = getInspected(event.target)
    // Anything else still works, to open tools and move papers around.
    if (!element) return
    event.preventDefault()
    event.stopPropagation()
    if (outcome) return

    const [first] = picked
    let next = [element]
    if (first?.isConnected) {
      if (first === element) next = []
      else {
        const result = inspect(first.dataset.inspect ?? '', element.dataset.inspect ?? '')
        setOutcome(result)
        next = [first, element]
        if (result === 'found') playSound('alarm')
      }
    }
    playSound('click')
    setPicked(next)
    measure(next, event)
  })
  const follow = useEffectEvent((event: PointerEvent) => measure(picked, event))

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => pointAt(event)
    const onPointerMove = (event: PointerEvent) => follow(event)
    const onClick = (event: MouseEvent) => {
      if (!getInspected(event.target)) return
      event.preventDefault()
      event.stopPropagation()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // Cancels the inspection instead of pausing the game.
      event.stopPropagation()
      onClose()
    }
    document.body.classList.add('inspecting')
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('pointermove', onPointerMove)
    document.addEventListener('click', onClick, true)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.body.classList.remove('inspecting')
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [onClose])

  const finish = useEffectEvent(() => {
    if (outcome === 'found') {
      interrupt()
      onClose()
    } else {
      setPicked([])
      setMarks({ ...marks, frames: [] })
      setOutcome(null)
    }
  })
  useEffect(() => {
    if (!outcome) return
    const timer = setTimeout(() => finish(), MESSAGE_MS)
    return () => clearTimeout(timer)
  }, [outcome])

  const centers = marks.frames.map(({ left, top, width, height }) => ({
    x: left + width / 2,
    y: top + height / 2,
  }))
  const [from, to = marks.pointer] = centers

  const overlay = (
    <div className="pointer-events-none fixed inset-0 z-[1000]">
      <div className="absolute inset-[0.4rem] border-[0.1875rem] border-dashed border-[#e0402c]" />
      {marks.frames.map((frame, index) => (
        <div
          key={index}
          className="absolute border-[0.1875rem] border-[#fff6d8] bg-[#ffb13a]/15 outline-[0.125rem] outline-outline"
          style={frame}
        />
      ))}
      {from && (
        <svg className="absolute inset-0 size-full">
          <polyline
            points={`${from.x},${from.y} ${to.x},${from.y} ${to.x},${to.y}`}
            fill="none"
            stroke={outcome === 'found' ? '#e0402c' : '#fff6d8'}
            strokeWidth={4}
            strokeDasharray="6 6"
          />
        </svg>
      )}
    </div>
  )

  return (
    <>
      {createPortal(overlay, document.body)}
      {/* On the free part of the top bar, where it covers no paper. */}
      <p
        role="status"
        className={`pointer-events-none flex items-center justify-center border-outline font-display whitespace-nowrap ${
          outcome === 'found' ? 'bg-[#b8201a] text-white' : 'bg-outline text-[#ffb13a]'
        }`}
        style={{ ...box(1130, 5, 630, 46), zIndex: 70, fontSize: px(34), lineHeight: 1 }}
      >
        {outcome ? MESSAGES[outcome] : 'APONTE DUAS COISAS QUE NÃO BATEM'}
      </p>
    </>
  )
}

/** The red button of the inspection, over the papers on the corner of the desk. */
export function InspectMode() {
  const [isOn, setIsOn] = useState(false)
  const canInspect = useGameStore(
    (state) => selectCurrentCase(state) !== null && !selectIsCurrentCaseDecided(state),
  )
  const isActive = isOn && canInspect
  const close = useCallback(() => setIsOn(false), [])

  return (
    <>
      <button
        type="button"
        aria-pressed={isActive}
        disabled={!canInspect}
        data-sound="toggle"
        onClick={() => setIsOn(!isActive)}
        className={`font-display hover:brightness-125 disabled:text-[#7f878c] disabled:brightness-100 ${
          isActive ? 'text-[#ff8a6a]' : 'text-[#ffb13a]'
        }`}
        style={pieceBox('inspecionar')}
      >
        <img
          src={getSpriteUrl(`mesa/inspecionar${isActive ? '_ligado' : canInspect ? '' : '_apagado'}.png`)}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full max-w-none"
        />
        {/* On the plate of the drawing. */}
        <span
          className="flex items-center justify-center"
          style={{ ...box(63, 18, 150, 36), fontSize: px(27), lineHeight: 1 }}
        >
          {isActive ? 'CANCELAR' : 'INSPECIONAR'}
        </span>
      </button>
      {isActive && <InspectLayer onClose={close} />}
    </>
  )
}
