import type { CSSProperties, ReactNode } from 'react'
import { box, getPiece, getSpriteUrl, pieceBox, px, type OfficePieceId } from './office'

interface OfficeSpriteProps {
  id: OfficePieceId
  className?: string
  style?: CSSProperties
}

/** A decorative piece of the main screen, at its place in the design. */
export function OfficeSprite({ id, className = '', style }: OfficeSpriteProps) {
  return (
    <img
      src={getSpriteUrl(getPiece(id).file)}
      alt=""
      draggable={false}
      className={`pointer-events-none max-w-none ${className}`}
      style={{ ...pieceBox(id), ...style }}
    />
  )
}

/** The sprite of a piece filling its parent, which has the size of the piece. */
export function PieceArt({ file }: { file: string }) {
  return (
    <img
      src={getSpriteUrl(file)}
      alt=""
      draggable={false}
      className="pointer-events-none absolute inset-0 size-full max-w-none"
    />
  )
}

interface OfficeTextProps {
  x: number
  y: number
  size: number
  color: string
  font?: 'display' | 'terminal'
  width?: number
  /** Line height in design pixels; the font size when omitted. */
  leading?: number
  className?: string
  children: ReactNode
}

/** Text written over the art, in design pixels. */
export function OfficeText({
  x,
  y,
  size,
  color,
  font = 'terminal',
  width,
  leading = size,
  className = '',
  children,
}: OfficeTextProps) {
  return (
    <p
      className={`${font === 'display' ? 'font-display' : 'font-terminal'} ${
        width === undefined ? 'whitespace-nowrap' : ''
      } ${className}`}
      style={{ ...box(x, y, width), fontSize: px(size), lineHeight: px(leading), color }}
    >
      {children}
    </p>
  )
}
