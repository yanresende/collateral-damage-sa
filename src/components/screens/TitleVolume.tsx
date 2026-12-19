import type { KeyboardEvent, Ref } from 'react'
import { px } from '../office'

const SEGMENTS = 12

interface TitleVolumeProps {
  label: string
  /** From 0 to 1. */
  value: number
  isMuted: boolean
  isSelected: boolean
  onChange: (value: number) => void
  onFocus: () => void
  ref: Ref<HTMLDivElement>
}

/** A volume bar of the title screen: each segment is one step of the arrow keys. */
export function TitleVolume({ label, value, isMuted, isSelected, onChange, onFocus, ref }: TitleVolumeProps) {
  const lit = Math.round(value * SEGMENTS)
  const percent = Math.round(value * 100)
  const light = (count: number) => {
    const next = Math.min(SEGMENTS, Math.max(0, count))
    if (next !== lit) onChange(next / SEGMENTS)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    light(lit + (event.key === 'ArrowRight' ? 1 : -1))
  }

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent}%`}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onMouseEnter={(event) => event.currentTarget.focus()}
      className={`flex items-center justify-between leading-none whitespace-nowrap outline-none ${
        isMuted ? 'text-[#6a667a]' : isSelected ? 'text-[#ffc24a]' : 'text-[#b8b09a]'
      }`}
      style={{ height: px(34), fontSize: px(34) }}
    >
      <span>
        {label} {percent}%
      </span>
      <span className="flex cursor-pointer">
        {Array.from({ length: SEGMENTS }, (_, index) => (
          // The gap belongs to the segment, so there is no dead spot between two of them.
          <span
            key={index}
            data-segment={index + 1}
            // Pressing the only one that is lit turns it off.
            onPointerDown={() => light(index === 0 && lit === 1 ? 0 : index + 1)}
            onPointerEnter={(event) => event.buttons === 1 && light(index + 1)}
            style={{ padding: `${px(7)} ${px(2)}` }}
          >
            <span
              className={`block ${index >= lit ? 'bg-[#2e2a3c]' : isMuted ? 'bg-[#6a667a]' : 'bg-[#ffc24a]'}`}
              style={{ width: px(17), height: px(20) }}
            />
          </span>
        ))}
      </span>
    </div>
  )
}
