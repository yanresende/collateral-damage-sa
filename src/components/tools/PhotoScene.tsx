import type { PhotoHotspot, PhotoStain, Polaroid } from '../../types/game'
import { SpritePixels } from '../PixelSprite'
import { DAMAGE_MARKS } from './damageMarks'
import { BACKDROP, SUBJECTS, type Block } from './photoScenes'

/** Fills the corners that turning the camera leaves empty. */
const TILTED_SCALE = 1.25

function Mark({ mark, x, y }: Pick<PhotoHotspot, 'mark' | 'x' | 'y'>) {
  const sprite = DAMAGE_MARKS[mark]
  return (
    <SpritePixels
      {...sprite}
      x={Math.round((x - sprite.rows[0].length) / 2)}
      y={Math.round((y - sprite.rows.length) / 2)}
    />
  )
}

const Blocks = ({ blocks }: { blocks: Block[] }) =>
  blocks.map(([x, y, width, height, fill], index) => (
    <rect key={index} x={x} y={y} width={width} height={height} fill={fill} />
  ))

/**
 * Acid eaten into the photo paper: a milky green blot with a burnt rim and two drips. Drawn in the
 * 50x50 grid of the scene, from the stain's place, so the same stain looks the same everywhere.
 */
function Stain({ x, y, radius }: PhotoStain) {
  const cx = x / 2
  const cy = y / 2
  const r = radius / 2
  const cells: Block[] = []
  for (let row = Math.floor(cy - r); row <= Math.ceil(cy + r); row++) {
    for (let col = Math.floor(cx - r); col <= Math.ceil(cx + r); col++) {
      // A ragged edge, the same for every stain in the same place.
      const edge = r - ((col * 7 + row * 13) % 5) * 0.35
      const distance = Math.hypot(col + 0.5 - cx, row + 0.5 - cy)
      if (distance > edge || col < 0 || row < 0 || col > 49 || row > 49) continue
      const fill = distance > edge - 1.2 ? '#3d2a14' : (col + row) % 4 === 0 ? '#6f9a4c' : '#a7c98a'
      cells.push([col, row, 1, 1, fill])
    }
  }
  const drip = (dx: number, length: number): Block[] =>
    Array.from({ length }, (_, step): Block => [Math.round(cx + dx), Math.round(cy + r) - 1 + step, 1, 1, step === length - 1 ? '#3d2a14' : '#6f9a4c'])
  const drips = cy < 25 ? [...drip(-1.5, 4), ...drip(2, 3)] : []
  return <Blocks blocks={[...cells, ...drips.filter(([, row]) => row <= 49)]} />
}

interface PhotoSceneProps {
  polaroid: Polaroid
  /** Reveals clues that are invisible to the naked eye (e.g., ectoplasm). */
  isUvOn?: boolean
  className?: string
}

export function PhotoScene({ polaroid, isUvOn = false, className }: PhotoSceneProps) {
  const { subjectId, hotspots, props = [], tilt } = polaroid
  return (
    <svg viewBox="0 0 50 50" shapeRendering="crispEdges" className={className} aria-hidden>
      <g transform={tilt ? `rotate(${tilt} 25 25) translate(25 25) scale(${TILTED_SCALE}) translate(-25 -25)` : undefined}>
        <Blocks blocks={BACKDROP} />
        {props.map(({ mark, x, y }) => (
          <Mark key={mark} mark={mark} x={x} y={y} />
        ))}
        <Blocks blocks={SUBJECTS[subjectId] ?? []} />
      </g>
      {hotspots
        .filter(({ requiresUv }) => !requiresUv || isUvOn)
        .map(({ id, x, y, mark }) => (
          <Mark key={id} mark={mark} x={x} y={y} />
        ))}
      {polaroid.stain && <Stain {...polaroid.stain} />}
    </svg>
  )
}
