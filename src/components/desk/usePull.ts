import { useRef, type PointerEvent } from 'react'

/** Window pixels the pointer moves before a press becomes a pull. */
const PULL_DISTANCE = 4

/** Spread on a button kept on the counter, to take its paper to the desk in one gesture. */
export function usePull(onPull: ((event: globalThis.PointerEvent) => void) | null) {
  /** Where it was pressed, until it is pulled or released. */
  const press = useRef<{ x: number; y: number } | null>(null)
  const forgetPress = () => {
    press.current = null
  }

  return {
    onPointerDown: ({ clientX, clientY, button, pointerId, currentTarget }: PointerEvent) => {
      if (button !== 0 || !onPull) return
      press.current = { x: clientX, y: clientY }
      // A quick pull leaves the button before the first move event.
      currentTarget.setPointerCapture(pointerId)
    },
    onPointerMove: ({ clientX, clientY, pointerId, currentTarget, nativeEvent }: PointerEvent) => {
      const start = press.current
      if (!start || !onPull) return
      if (Math.hypot(clientX - start.x, clientY - start.y) < PULL_DISTANCE) return
      forgetPress()
      // Otherwise the release would count as a click on the button.
      currentTarget.releasePointerCapture(pointerId)
      onPull(nativeEvent)
    },
    onPointerUp: forgetPress,
    onPointerCancel: forgetPress,
  }
}
