import { animate, motion, useDragControls, useMotionValue } from 'framer-motion'
import {
  useEffect,
  useEffectEvent,
  useRef,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react'
import { playSound } from '../../audio/sounds'
import { box } from '../office'
import { useDragClickGuard } from './useDragClickGuard'

interface DraggableDocumentProps {
  /** Where the paper lands, in design pixels. */
  x: number
  y: number
  boundsRef: RefObject<HTMLDivElement | null>
  zIndex: number
  onGrab: () => void
  /** The pointer press that pulled the paper out of the tray: it appears already in the hand. */
  grabbedBy?: PointerEvent | null
  /** Less than 1 to hold it at the size it has in the tray. */
  scale?: number
  /** Called while dragging, with the pointer in window coordinates. */
  onMove?: (pointerX: number, pointerY: number) => void
  /** Called on release; the returned distance, in window pixels, slides the paper sideways. */
  onRelease?: (pointerX: number, paper: DOMRect, pointerY: number) => number
  ref?: Ref<HTMLDivElement>
  children: ReactNode
}

/** A paper on the desk: lands on top of the pile, drag to move, press to bring to the front. */
export function DraggableDocument({
  x,
  y,
  boundsRef,
  zIndex,
  onGrab,
  grabbedBy = null,
  scale = 1,
  onMove,
  onRelease,
  ref,
  children,
}: DraggableDocumentProps) {
  const clickGuard = useDragClickGuard()
  const controls = useDragControls()
  const offsetX = useMotionValue(0)
  const contentRef = useRef<HTMLDivElement>(null)
  const shrinkRef = useRef<HTMLDivElement>(null)

  const land = useEffectEvent(() => {
    onGrab()
    playSound('paper-drag')
    if (grabbedBy) controls.start(grabbedBy, { snapToCursor: true })
  })
  useEffect(() => {
    // Waits for StrictMode's second mount in development, which would cut the drag short.
    let isMounted = true
    queueMicrotask(() => {
      if (isMounted) land()
    })
    return () => {
      isMounted = false
    }
  }, [])

  return (
    <motion.div
      ref={ref}
      drag
      dragControls={controls}
      dragConstraints={boundsRef}
      dragElastic={0}
      dragMomentum={false}
      onPointerDown={onGrab}
      onFocus={onGrab}
      {...clickGuard}
      onDragStart={() => {
        clickGuard.onDragStart()
        playSound('paper-drag', 1.25)
      }}
      onDrag={(_event, { point }) => {
        // Shrinks towards the hand, not towards the middle of the paper.
        const paper = contentRef.current?.getBoundingClientRect()
        if (paper && shrinkRef.current) {
          shrinkRef.current.style.transformOrigin = `${point.x - paper.left}px ${point.y - paper.top}px`
        }
        onMove?.(point.x, point.y)
      }}
      onDragEnd={(_event, { point }) => {
        playSound('paper')
        if (!onRelease || !contentRef.current) return
        const slide = onRelease(point.x, contentRef.current.getBoundingClientRect(), point.y)
        if (slide) animate(offsetX, offsetX.get() + slide, { duration: 0.15 })
      }}
      style={{ ...box(x, y), zIndex, x: offsetX }}
      className="pointer-events-auto touch-none"
    >
      {/* The entrance moves an inner element, leaving the drag position alone. */}
      <motion.div
        ref={contentRef}
        initial={grabbedBy ? false : { y: '-110%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        onAnimationComplete={() => {
          if (!grabbedBy) playSound('paper')
        }}
      >
        <div
          ref={shrinkRef}
          className="transition-transform duration-100"
          style={{ transform: scale === 1 ? undefined : `scale(${scale})` }}
        >
          {children}
        </div>
      </motion.div>
    </motion.div>
  )
}
