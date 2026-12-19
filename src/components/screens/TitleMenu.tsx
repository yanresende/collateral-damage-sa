import { useEffect, useRef, useState } from 'react'
import { playSound } from '../../audio/sounds'
import { useSettingsStore } from '../../store/settingsStore'
import { px } from '../office'
import { TitleVolume } from './TitleVolume'

export interface TitleMenuItem {
  label: string
  /** Smaller text at the right end of the button. */
  note?: string
  isPrimary?: boolean
  isDisabled?: boolean
  onSelect: () => void
}

interface TitleMenuProps {
  items: TitleMenuItem[]
  /** Where the focus starts. */
  initialIndex: number
}

/** Marks what the keyboard is on. */
const Arrow = () => (
  <span
    aria-hidden
    className="absolute top-1/2 -translate-y-1/2 bg-[#ffc24a]"
    style={{
      left: px(-52),
      width: px(24),
      height: px(36),
      clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
    }}
  />
)

/** The buttons and the volumes of the title screen, walked through with the up and down arrows. */
export function TitleMenu({ items, initialIndex }: TitleMenuProps) {
  const [selected, setSelected] = useState(initialIndex)
  const controls = useRef<(HTMLElement | null)[]>([])
  const { musicVolume, effectsVolume, isMuted, setMusicVolume, setEffectsVolume } = useSettingsStore()
  const volumes = [
    { label: 'Música', value: musicVolume, onChange: setMusicVolume },
    {
      label: 'Efeitos',
      value: effectsVolume,
      onChange: (volume: number) => {
        setEffectsVolume(volume)
        playSound('toggle')
      },
    },
  ]
  const count = items.length + volumes.length

  useEffect(() => {
    controls.current[initialIndex]?.focus()
  }, [initialIndex])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : count - 1
        let next = (selected + step) % count
        while (items[next]?.isDisabled) next = (next + step) % count
        controls.current[next]?.focus()
      } else if (event.key === 'Enter' && !event.repeat && document.activeElement === document.body) {
        // A click on the scenery takes the focus away, but the arrow is still there.
        event.preventDefault()
        controls.current[selected]?.click()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [items, count, selected])

  return (
    <div className="flex flex-col" style={{ gap: px(14) }}>
      {items.map(({ label, note, isPrimary, isDisabled, onSelect }, index) => (
        <div key={label} className="relative">
          {index === selected && <Arrow />}
          <button
            type="button"
            ref={(button) => {
              controls.current[index] = button
            }}
            disabled={isDisabled}
            onClick={onSelect}
            onFocus={() => setSelected(index)}
            onMouseEnter={(event) => event.currentTarget.focus()}
            className={`flex w-full items-center justify-between border-[0.125rem] font-display leading-none whitespace-nowrap text-white outline-none enabled:active:translate-y-[0.25rem] disabled:border-[#3a3648] disabled:bg-[#24212f] disabled:text-[#6a667a] ${
              isPrimary ? 'border-[#d66a58] bg-[#9a342a]' : 'border-[#8a90aa] bg-[#4a5068]'
            } ${index === selected ? 'brightness-115' : ''}`}
            style={{ height: px(84), padding: `0 ${px(24)}`, fontSize: px(48) }}
          >
            {label}{' '}
            {note && (
              <span className="font-terminal" style={{ fontSize: px(34) }}>
                {note}
              </span>
            )}
          </button>
        </div>
      ))}
      <div className="flex flex-col" style={{ gap: px(8) }}>
        {volumes.map(({ label, value, onChange }, index) => (
          <div key={label} className="relative">
            {items.length + index === selected && <Arrow />}
            <TitleVolume
              ref={(volume) => {
                controls.current[items.length + index] = volume
              }}
              label={label}
              value={value}
              isMuted={isMuted}
              isSelected={items.length + index === selected}
              onChange={onChange}
              onFocus={() => setSelected(items.length + index)}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
