import { useEffect, useRef } from 'react'
import { formatClock, getMinutesAfterOpening, SHIFT_MINUTES } from '../../engine/shift'
import { box } from '../office'

/** Size in pixels of the art, shown three times larger like the rest of it. */
const SIZE = 33
const CENTER = (SIZE - 1) / 2
const MIDNIGHT = getMinutesAfterOpening('00:00')

/** Draws pixel by pixel: the canvas would smooth lines and circles. */
function drawClock(context: CanvasRenderingContext2D, clock: number, color: string) {
  const plot = (x: number, y: number, fill: string) => {
    context.fillStyle = fill
    context.fillRect(Math.round(x), Math.round(y), 1, 1)
  }
  context.clearRect(0, 0, SIZE, SIZE)

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const radius = Math.hypot(x - CENTER, y - CENTER)
      if (radius > 16.4) continue
      // Minutes after opening that this direction of the dial stands for, over twelve hours.
      const angle = (Math.atan2(x - CENTER, CENTER - y) / (2 * Math.PI) + 1) % 1
      const minutes = (angle * 720 + MIDNIGHT + 1440) % 720
      const isLeft = minutes >= clock && minutes < SHIFT_MINUTES
      plot(
        x,
        y,
        radius > 15.4 ? '#14100e' : radius > 13.4 ? '#b98a3c' : radius > 10.2 && isLeft ? color : '#f2e8cc',
      )
    }
  }
  const drawHand = (turn: number, from: number, to: number, fill: string, isThick = false) => {
    const [dx, dy] = [Math.sin(turn * 2 * Math.PI), -Math.cos(turn * 2 * Math.PI)]
    for (let r = from; r <= to; r += 0.5) {
      plot(CENTER + dx * r, CENTER + dy * r, fill)
      if (isThick) plot(CENTER + dx * r - dy, CENTER + dy * r + dx, fill)
    }
  }
  for (let hour = 0; hour < 12; hour++) drawHand(hour / 12, hour % 3 ? 12.5 : 11, 13, '#3a2c22')
  const time = clock - MIDNIGHT
  drawHand((time / 720) % 1, 0, 6.5, '#14100e', true)
  drawHand((time / 60) % 1, 0, 10, '#14100e')
  plot(CENTER, CENTER, '#b8201a')
}

interface WallClockProps {
  clock: number
  /** Of the ring with the time left until closing. */
  color: string
}

/** Hangs from the top bar. The colored ring is what is left of the shift. */
export function WallClock({ clock, color }: WallClockProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d')
    if (context) drawClock(context, clock, color)
  }, [clock, color])

  return (
    <canvas
      ref={canvasRef}
      width={SIZE}
      height={SIZE}
      role="img"
      aria-label={`Relógio: ${formatClock(clock)}`}
      className="[image-rendering:pixelated]"
      // Relative to its slot of the bar, right after the label.
      style={box(130, 3, SIZE * 3, SIZE * 3)}
    />
  )
}
