import type { PhotoHotspot, Polaroid } from '../../types/game'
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
    </svg>
  )
}
