import type { Polaroid } from '../../types/game'
import { SpritePixels } from '../PixelSprite'
import { DAMAGE_MARKS } from './damageMarks'
import { BACKDROP, SUBJECTS } from './photoScenes'

interface PhotoSceneProps {
  polaroid: Polaroid
  className?: string
}

export function PhotoScene({ polaroid, className }: PhotoSceneProps) {
  return (
    <svg viewBox="0 0 50 50" shapeRendering="crispEdges" className={className} aria-hidden>
      {[...BACKDROP, ...(SUBJECTS[polaroid.subjectId] ?? [])].map(
        ([x, y, width, height, fill], index) => (
          <rect key={index} x={x} y={y} width={width} height={height} fill={fill} />
        ),
      )}
      {polaroid.hotspots.map(({ id, x, y, mark }) => {
        const sprite = DAMAGE_MARKS[mark]
        return (
          <SpritePixels
            key={id}
            {...sprite}
            x={Math.round((x - sprite.rows[0].length) / 2)}
            y={Math.round((y - sprite.rows.length) / 2)}
          />
        )
      })}
    </svg>
  )
}
