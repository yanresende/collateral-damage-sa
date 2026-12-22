import { useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import type { Polaroid } from '../../types/game'
import { box, getPiece, getSpriteUrl, px } from '../office'
import { PieceArt } from '../OfficeSprite'
import { PhotoScene } from './PhotoScene'

const PHOTO_SIZE = 360
/** Diameter of the glass, and its center inside the ring sprite. */
const LENS_SIZE = 300
const LENS_CENTER = 156
const ZOOM = 2.5
/** Below this height of the photo, in percent, the lens hides the caption: it is repeated above. */
const COVERS_CAPTION_FROM = 50

/** Where the lens is drawn, above the stamps and the wall (see ShiftScreen). */
export const LENS_LAYER_ID = 'lens-layer'

interface Lens {
  /** Center over the photo, as percentages. */
  x: number
  y: number
  /** The same point on the stage, as percentages. */
  stageX: number
  stageY: number
}

interface PolaroidDocumentProps {
  polaroid: Polaroid
  isMagnifierOn: boolean
  isUvOn?: boolean
}

export function PolaroidDocument({
  polaroid,
  isMagnifierOn,
  isUvOn = false,
}: PolaroidDocumentProps) {
  const { file, width, height } = getPiece('polaroid')
  const ring = getPiece('lupa_aro')
  const photoRef = useRef<HTMLDivElement>(null)
  const [lens, setLens] = useState<Lens | null>(null)
  const isLensEnabled = isMagnifierOn || isUvOn
  const lensLayer = isLensEnabled && lens ? document.getElementById(LENS_LAYER_ID) : null

  const activeLens = isLensEnabled ? lens : null
  const visibleHotspots = polaroid.hotspots.filter(({ requiresUv }) => !requiresUv || isUvOn)
  // Neighbouring details may overlap: the closest one wins.
  const detail =
    activeLens &&
    visibleHotspots
      .map((hotspot) => ({
        ...hotspot,
        distance: Math.hypot(hotspot.x - activeLens.x, hotspot.y - activeLens.y),
      }))
      .filter(({ distance, radius }) => distance <= radius)
      .sort((a, b) => a.distance - b.distance)[0]
  const stain = polaroid.stain
  const isOverStain =
    activeLens && stain && Math.hypot(stain.x - activeLens.x, stain.y - activeLens.y) <= stain.radius
  const lensText = detail?.description ?? (isOverStain ? stain.description : null)

  const moveLens = (clientX: number, clientY: number) => {
    const photo = photoRef.current?.getBoundingClientRect()
    const stage = document.getElementById(LENS_LAYER_ID)?.getBoundingClientRect()
    if (!photo || !stage) return
    setLens({
      x: ((clientX - photo.left) / photo.width) * 100,
      y: ((clientY - photo.top) / photo.height) * 100,
      stageX: ((clientX - stage.left) / stage.width) * 100,
      stageY: ((clientY - stage.top) / stage.height) * 100,
    })
  }
  const focusDetail = (x: number, y: number) => {
    const photo = photoRef.current?.getBoundingClientRect()
    if (photo) moveLens(photo.left + (x / 100) * photo.width, photo.top + (y / 100) * photo.height)
  }
  const sceneOffset = (percent: number) =>
    px(LENS_SIZE / 2 - (percent / 100) * PHOTO_SIZE * ZOOM)

  return (
    <article data-inspect="photo" className="relative text-page-ink" style={{ width: px(width), height: px(height) }}>
      <PieceArt file={file} />
      <h2 className="sr-only">Polaroid</h2>
      <div
        ref={photoRef}
        className={isLensEnabled ? 'cursor-none' : ''}
        style={box(24, 24, PHOTO_SIZE, PHOTO_SIZE)}
        onPointerMove={({ clientX, clientY }: PointerEvent) => moveLens(clientX, clientY)}
        onPointerLeave={() => setLens(null)}
      >
        <PhotoScene polaroid={polaroid} className="size-full" />

        {/* Keyboard access: tabbing through the details moves the lens to each one. */}
        {isLensEnabled &&
          visibleHotspots.map(({ id, x, y }, index) => (
            <button
              key={id}
              type="button"
              aria-label={`Examinar detalhe ${index + 1}`}
              onFocus={() => focusDetail(x, y)}
              onBlur={() => setLens(null)}
              className="pointer-events-none absolute size-0 outline-none"
              style={{ left: `${x}%`, top: `${y}%` }}
            />
          ))}
      </div>
      <p
        className="flex items-center justify-center text-center"
        style={{ ...box(24, 396, 360, 120), fontSize: px(30), lineHeight: px(30) }}
        aria-live="polite"
      >
        {lensText ?? polaroid.caption}
      </p>

      {activeLens &&
        lensLayer &&
        createPortal(
          <div
            className="absolute"
            style={{ left: `${activeLens.stageX}%`, top: `${activeLens.stageY}%` }}
          >
            <div
              className={`overflow-hidden rounded-full ${isUvOn ? 'bg-[#22103c]' : 'bg-[#ebe6d8]'}`}
              style={box(-LENS_SIZE / 2, -LENS_SIZE / 2, LENS_SIZE, LENS_SIZE)}
            >
              <div
                className="absolute"
                style={{
                  left: sceneOffset(activeLens.x),
                  top: sceneOffset(activeLens.y),
                  width: px(PHOTO_SIZE * ZOOM),
                  height: px(PHOTO_SIZE * ZOOM),
                  filter: isUvOn ? 'brightness(0.85) contrast(1.15)' : undefined,
                }}
              >
                <PhotoScene
                  polaroid={polaroid}
                  isUvOn={isUvOn}
                  className="size-full"
                />
              </div>
              {isUvOn && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ backgroundColor: 'rgb(122 53 168 / 0.24)' }}
                />
              )}
            </div>
            <img
              src={getSpriteUrl(ring.file)}
              alt=""
              draggable={false}
              className="max-w-none"
              style={{
                ...box(-LENS_CENTER, -LENS_CENTER, ring.width, ring.height),
                filter: isUvOn ? 'hue-rotate(250deg) saturate(1.8)' : undefined,
              }}
            />
            {lensText && activeLens.y > COVERS_CAPTION_FROM && (
              <p
                aria-hidden
                className="-translate-x-1/2 border-outline bg-page text-center text-page-ink"
                style={{
                  ...box(0, 0, 340),
                  top: undefined,
                  bottom: px(LENS_SIZE / 2 + 14),
                  borderWidth: px(4),
                  padding: `${px(8)} ${px(10)}`,
                  fontSize: px(28),
                  lineHeight: px(28),
                }}
              >
                {lensText}
              </p>
            )}
          </div>,
          lensLayer,
        )}
    </article>
  )
}
