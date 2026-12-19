import type { CSSProperties } from 'react'
import { box, getPiece, getSpriteUrl, px, type OfficePieceId } from '../office'
import { usePull } from './usePull'

interface CounterObjectProps {
  name: string
  piece: OfficePieceId
  /** Another drawing of the same object. */
  file?: string
  /** Its place on the counter, in design pixels: what can be clicked. */
  place: { x: number; y: number; width: number; height: number }
  isPressed?: boolean
  /** Taken to the desk: only its empty place is left. */
  isAway?: boolean
  isDisabled?: boolean
  /** Keeps the label on, and the outline blinking, until it is used. */
  isCalling?: boolean
  /** In use: the label and the outline stay on. */
  isActive?: boolean
  /** Its paper is held over the counter, about to be put away here. */
  isAwaited?: boolean
  sound?: string
  onClick: () => void
  onPull?: (event: globalThis.PointerEvent) => void
}

/** A thing kept on the counter, or at the back of the desk. Its name shows under the pointer. */
export function CounterObject({
  name,
  piece,
  file = getPiece(piece).file,
  place,
  isPressed,
  isAway = false,
  isDisabled = false,
  isCalling = false,
  isActive = false,
  isAwaited = false,
  sound = 'toggle',
  onClick,
  onPull,
}: CounterObjectProps) {
  const { x, y, width, height, z } = getPiece(piece)
  const pull = usePull(isAway || isDisabled || !onPull ? null : onPull)
  const artStyle: CSSProperties = box(x - place.x, y - place.y, width, height)
  const outline = isActive
    ? ''
    : isCalling
      ? 'office-blink'
      : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'

  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={isPressed}
      disabled={isDisabled}
      data-sound={sound}
      onClick={onClick}
      {...pull}
      className="group touch-none"
      style={{ ...box(place.x, place.y, place.width, place.height), zIndex: z }}
    >
      {!isAway && (
        <>
          <img
            src={getSpriteUrl(file)}
            alt=""
            draggable={false}
            className="pointer-events-none max-w-none"
            style={artStyle}
          />
          {!isDisabled && (
            <img
              src={getSpriteUrl(file)}
              alt=""
              draggable={false}
              className={`office-outline pointer-events-none max-w-none ${outline}`}
              style={artStyle}
            />
          )}
        </>
      )}
      {isAway && (
        <span
          className={`absolute inset-0 border-dashed border-[#ffe9a8] ${
            isAwaited ? '' : 'opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60'
          }`}
          style={{ borderWidth: px(3) }}
        />
      )}
      <span
        aria-hidden
        className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 border-outline bg-[#1c150c] whitespace-nowrap ${
          isCalling || isActive
            ? 'text-[#ffb13a]'
            : 'text-[#f1e4c4] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
        }`}
        style={{ top: px(place.height - 6), padding: `${px(1)} ${px(7)}`, fontSize: px(24), lineHeight: 1 }}
      >
        {isAway ? 'Guardar' : name}
      </span>
    </button>
  )
}
