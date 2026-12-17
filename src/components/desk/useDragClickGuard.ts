import { useRef, type MouseEvent } from 'react'

/** Spread on a draggable element so that releasing a drag does not count as a click. */
export function useDragClickGuard() {
  const wasDragged = useRef(false)

  return {
    onPointerDownCapture: () => {
      wasDragged.current = false
    },
    onDragStart: () => {
      wasDragged.current = true
    },
    onClickCapture: (event: MouseEvent) => {
      // Keyboard clicks have no pointer press before them (detail is 0).
      if (wasDragged.current && event.detail > 0) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
  }
}
