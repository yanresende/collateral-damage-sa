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
    [4, 10, 31, 22, '#dd9a3f'],
    [4, 19, 31, 4, '#f3ead2'],
    [35, 16, 11, 16, '#dd9a3f'],
    [38, 18, 7, 6, '#7cb3c9'],
    [4, 30, 42, 3, '#a4672a'],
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

SUBJECTS.newsstand = [
  [9, 10, 32, 27, '#3f6f5a'],
  [6, 7, 38, 4, '#2c5142'],
  [12, 13, 26, 14, '#1f2a28'],
  ...Array.from({ length: 10 }, (_, i): Block => [
    13 + (i % 5) * 5,
    i < 5 ? 14 : 21,
    4,
    5,
    ['#e6dcc0', '#c24a3a', '#d9a441', '#5f9ab8', '#e6dcc0', '#8a6aa0', '#f3ead2'][i % 7],
  ]),
  [9, 28, 32, 2, '#2c5142'],
]
SUBJECTS['news-cart'] = [
  [10, 18, 28, 13, '#b5443a'],
  [10, 18, 28, 3, '#f3ead2'],
  [12, 13, 8, 5, '#e6dcc0'],
  [21, 12, 8, 6, '#d8d0b8'],
  [30, 14, 6, 4, '#e6dcc0'],
  [38, 20, 8, 2, '#5a3a26'],
  [14, 30, 7, 7, '#24211f'],
  [16, 32, 3, 3, '#9c9890'],
  [28, 30, 7, 7, '#24211f'],
  [30, 32, 3, 3, '#9c9890'],
]
SUBJECTS['luxury-car'] = [
  [16, 14, 18, 8, '#2a2c36'],
  [18, 15, 7, 6, '#cfe8ef'],
  [26, 15, 6, 6, '#cfe8ef'],
  [2, 21, 46, 11, '#3a3d4a'],
  [2, 21, 46, 1, '#8a90a4'],
  [2, 29, 46, 3, '#23252e'],
  [45, 23, 3, 2, '#ffe28a'],
  [2, 23, 2, 2, '#d8543a'],
  [8, 29, 8, 8, '#17161a'],
  [10, 31, 4, 4, '#dfe4ea'],
  [34, 29, 8, 8, '#17161a'],
  [36, 31, 4, 4, '#dfe4ea'],
]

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
