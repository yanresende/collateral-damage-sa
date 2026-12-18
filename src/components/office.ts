import officeLayout from '../data/officeLayout.json'
import type { ClientMood, FamilyDrawing } from '../types/game'

/** One piece of the main screen, in pixels of the 1920x1080 design. */
export interface OfficePiece {
  file: string
  x: number
  y: number
  width: number
  height: number
  z: number
}

export type OfficePieceId = keyof typeof officeLayout

const PIECES: Record<OfficePieceId, OfficePiece> = officeLayout

const FILES = import.meta.glob<string>('../assets/office/**/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const getPiece = (id: OfficePieceId): OfficePiece => PIECES[id]

/** `file` is relative to `src/assets/office`. */
export const getSpriteUrl = (file: string): string => FILES[`../assets/office/${file}`]

export const getDrawingUrl = (drawing: FamilyDrawing): string =>
  getSpriteUrl(`familia/desenho_${drawing}.png`)

export const getSuperPortraitUrl = (portraitId: string): string =>
  getSpriteUrl(`supers/${portraitId}.png`)

/** Dona Marlene came with the art pack, under another name. */
export const getClaimantPortraitUrl = (portraitId: string, mood: ClientMood | null = null): string =>
  getSpriteUrl(
    (portraitId === 'claimant-marlene-prado'
      ? getPiece('dona_marlene').file
      : `cliente/${portraitId}.png`
    ).replace('.png', mood ? `-${mood}.png` : '.png'),
  )

/** Design pixels to rem: the 1920 px wide design is 80rem wide (see D-011). */
export const px = (pixels: number): string => `${pixels / 24}rem`

/** Absolute box given in design pixels. */
export const box = (x: number, y: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left: px(x),
  top: px(y),
  width: width === undefined ? undefined : px(width),
  height: height === undefined ? undefined : px(height),
})

/** Box of a piece on the screen, with its place in the pile. */
export function pieceBox(id: OfficePieceId) {
  const { x, y, width, height, z } = getPiece(id)
  return { ...box(x, y, width, height), zIndex: z }
}
