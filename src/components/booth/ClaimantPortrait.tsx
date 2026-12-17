import type { Claimant } from '../../types/game'
import { box, getPiece, getSpriteUrl, pieceBox, type OfficePieceId } from '../office'
import { PixelSprite } from '../PixelSprite'

/** Clients with final art, by portraitId. */
const PORTRAITS: Record<string, OfficePieceId> = {
  'claimant-marlene-prado': 'dona_marlene',
}

// Placeholder art: a face assembled from the portraitId until real portraits exist.
const FACE = [
  '....SSSSSSSS....',
  '....SSSSSSSS....',
  '....SESSSSES....',
  '....SSSSSSSS....',
  '....SSSDDSSS....',
  '.....SMMMMS.....',
  '.....SSSSSS.....',
  '......DDDD......',
  '...CCCCSSCCCC...',
  '..CCCCCCCCCCCC..',
  '..CCCCCCCCCCCC..',
]

const HAIRSTYLES = [
  ['.....HHHHHH.....', '....HHHHHHHH....', '....HHSSSSHH....'],
  ['....HHHHHHHH....', '...HHHHHHHHHH...', '...HHHHHHSSHH...'],
  ['................', '.....SSSSSS.....', '....HSSSSSSH....'],
  ['.....TTTTTT.....', '....TTTTTTTT....', '...TTTTTTTTTT...'],
]

const SKIN_TONES = [
  { S: '#f0c39c', D: '#cf9870' },
  { S: '#d49a6a', D: '#ad7547' },
  { S: '#a56a43', D: '#80492a' },
  { S: '#70452c', D: '#51301d' },
]
const HAIR_COLORS = ['#2a1d18', '#6e4325', '#9a9a94', '#b5772e']
const SHIRT_COLORS = ['#8c3b3b', '#3b5f8c', '#4f7a4a', '#8a7a3c', '#6a4a80']

function hashText(text: string): number {
  return [...text].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7)
}

/** Fills the height of its parent, which decides where it goes: the booth, or a newspaper photo. */
export function ClaimantPortrait({ claimant }: { claimant: Claimant }) {
  const label = `Retrato de ${claimant.name}`
  const piece = PORTRAITS[claimant.portraitId]
  if (piece) {
    return (
      <img
        src={getSpriteUrl(getPiece(piece).file)}
        alt={label}
        draggable={false}
        className="pointer-events-none h-full max-w-none"
      />
    )
  }

  const hash = hashText(claimant.portraitId)
  const choose = <T,>(options: T[], divisor: number) =>
    options[Math.floor(hash / divisor) % options.length]

  return (
    <PixelSprite
      rows={[...choose(HAIRSTYLES, 1), ...FACE]}
      palette={{
        ...choose(SKIN_TONES, 7),
        H: choose(HAIR_COLORS, 53),
        T: choose(SHIRT_COLORS, 101),
        C: choose(SHIRT_COLORS, 211),
        E: '#1c1714',
        M: '#7a3030',
      }}
      label={label}
      className="h-full"
    />
  )
}

/** The client behind the glass of the booth. */
export function BoothPortrait({ claimant }: { claimant: Claimant }) {
  const piece = PORTRAITS[claimant.portraitId]
  const place = piece
    ? pieceBox(piece)
    : // Placeholder faces stand on the counter.
      { ...box(24, 132, 304, 266), zIndex: getPiece('dona_marlene').z }
  return (
    <div style={place}>
      <ClaimantPortrait claimant={claimant} />
    </div>
  )
}
