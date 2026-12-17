import { supers } from '../../data'
import type { Polaroid } from '../../types/game'
import { SpritePixels } from '../PixelSprite'
import { DAMAGE_MARKS } from './damageMarks'

/** x, y, width, height, color, on a 50x50 grid. */
type Block = [number, number, number, number, string]

const BACKDROP: Block[] = [
  [0, 0, 50, 36, '#86b4cf'],
  [0, 8, 9, 28, '#5f87a3'],
  [12, 14, 8, 22, '#6a93ae'],
  [30, 5, 10, 31, '#5f87a3'],
  [43, 12, 7, 24, '#6a93ae'],
  [0, 36, 50, 14, '#6b6763'],
  [0, 36, 50, 2, '#a9a297'],
]

// Placeholder art, keyed by `ClaimSubject.id`, until real photos exist.
const SUBJECTS: Record<string, Block[]> = {
  car: [
    [13, 12, 23, 9, '#c94f3d'],
    [15, 14, 9, 7, '#cfe8ef'],
    [26, 14, 8, 7, '#cfe8ef'],
    [5, 20, 40, 12, '#c94f3d'],
    [5, 28, 40, 4, '#96342a'],
    [43, 22, 2, 3, '#ffe28a'],
    [10, 29, 8, 8, '#24211f'],
    [12, 31, 4, 4, '#9c9890'],
    [32, 29, 8, 8, '#24211f'],
    [34, 31, 4, 4, '#9c9890'],
  ],
  'shop-window': [
    [3, 3, 44, 34, '#b98a5e'],
    [3, 3, 44, 5, '#7c4f33'],
    ...Array.from({ length: 11 }, (_, i): Block => [
      3 + i * 4,
      8,
      4,
      5,
      i % 2 ? '#f3ead2' : '#c24a3a',
    ]),
    [6, 15, 25, 17, '#bfe3ea'],
    [34, 15, 10, 22, '#5a3a26'],
    [36, 17, 6, 10, '#bfe3ea'],
  ],
  roof: [
    [8, 19, 34, 18, '#eadfbd'],
    [20, 4, 10, 4, '#b0452f'],
    [14, 8, 22, 4, '#b0452f'],
    [9, 12, 32, 4, '#b0452f'],
    [4, 16, 42, 4, '#8c3322'],
    [12, 23, 8, 7, '#7cb3c9'],
    [27, 24, 8, 13, '#6b4226'],
  ],
  van: [
    [4, 10, 31, 22, '#eef0ea'],
    [4, 19, 31, 4, '#3f7fb0'],
    [35, 16, 11, 16, '#eef0ea'],
    [38, 18, 7, 6, '#7cb3c9'],
    [4, 30, 42, 3, '#a7aaa3'],
    [9, 29, 8, 8, '#24211f'],
    [11, 31, 4, 4, '#9c9890'],
    [34, 29, 8, 8, '#24211f'],
    [36, 31, 4, 4, '#9c9890'],
  ],
  'garage-door': [
    [3, 5, 44, 32, '#d8c8a2'],
    [3, 5, 44, 4, '#9a7b4f'],
    [8, 12, 34, 25, '#7d8b94'],
    ...[16, 21, 26, 31].map((y): Block => [8, y, 34, 1, '#56626a']),
    [23, 33, 4, 1, '#24211f'],
  ],
  'snack-stand': [
    [8, 15, 2, 22, '#7c4f33'],
    [40, 15, 2, 22, '#7c4f33'],
    [10, 15, 30, 8, '#4a3527'],
    [6, 23, 38, 14, '#e0a53c'],
    [6, 23, 38, 2, '#f7d689'],
    ...Array.from({ length: 10 }, (_, i): Block => [
      5 + i * 4,
      9,
      4,
      6,
      i % 2 ? '#f3ead2' : '#3f8f5a',
    ]),
  ],
}

interface PhotoSceneProps {
  polaroid: Polaroid
  /** Staged marks imitate the damage of this super. */
  claimedSuperId: string
  className?: string
}

export function PhotoScene({ polaroid, claimedSuperId, className }: PhotoSceneProps) {
  const findMark = (signatureId: string | null) => {
    const author = supers.find(({ id, visualSignatures }) =>
      signatureId
        ? visualSignatures.some((signature) => signature.id === signatureId)
        : id === claimedSuperId,
    )
    return author && DAMAGE_MARKS[author.damageType]
  }

  return (
    <svg viewBox="0 0 50 50" shapeRendering="crispEdges" className={className} aria-hidden>
      {[...BACKDROP, ...(SUBJECTS[polaroid.subjectId] ?? [])].map(
        ([x, y, width, height, fill], index) => (
          <rect key={index} x={x} y={y} width={width} height={height} fill={fill} />
        ),
      )}
      {polaroid.hotspots.map(({ id, x, y, matchesSignatureId }) => {
        const mark = findMark(matchesSignatureId)
        return (
          mark && (
            <SpritePixels key={id} {...mark} x={Math.round(x / 2) - 5} y={Math.round(y / 2) - 4} />
          )
        )
      })}
    </svg>
  )
}
