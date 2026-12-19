import { useEffect, useState } from 'react'
import { Booth } from '../booth/Booth'
import { CorkBoard } from '../booth/CorkBoard'
import { CrtTv } from '../booth/CrtTv'
import { StreetWindow } from '../booth/StreetWindow'
import { Desk } from '../desk/Desk'
import { HudBar } from '../hud/HudBar'
import { InspectMode } from '../hud/InspectMode'
import { useGameStore } from '../../store/gameStore'
import { OfficeSprite } from '../OfficeSprite'
import { LENS_LAYER_ID } from '../tools/PolaroidDocument'
import { PauseOverlay } from './PauseOverlay'

/** Main screen. Every piece sits at the place and depth given by `officeLayout.json`. */
export function ShiftScreen() {
  const [isPaused, setIsPaused] = useState(false)
  const [light, setLight] = useState({ x: 50, y: 60 })
  const day = useGameStore((state) => state.day)
  const tick = useGameStore((state) => state.tick)
  const isBlackout = day === 29

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsPaused((paused) => !paused)
    }
    // Time does not pass for who is looking at another tab.
    const onVisibilityChange = () => {
      if (document.hidden) setIsPaused(true)
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [isPaused, tick])

  return (
    <>
      <div
        className="office-cursor absolute inset-0 isolate"
        inert={isPaused}
        onPointerMove={
          isBlackout
            ? (event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                setLight({
                  x: ((event.clientX - rect.left) / rect.width) * 100,
                  y: ((event.clientY - rect.top) / rect.height) * 100,
                })
              }
            : undefined
        }
      >
        <OfficeSprite id="parede" />
        <OfficeSprite id="mesa" />
        <Booth isPaused={isPaused} />
        <StreetWindow isPaused={isPaused} />
        <CrtTv />
        <CorkBoard />
        <OfficeSprite id="abajur" />
        {!isBlackout && <OfficeSprite id="abajur_facho" />}
        <HudBar onPause={() => setIsPaused(true)} />
        <Desk />
        <InspectMode />
        {isBlackout && (
          <div
            aria-label="Apagão no escritório"
            className="pointer-events-none absolute inset-0 z-[55]"
            style={{
              background: `radial-gradient(circle 16rem at ${light.x}% ${light.y}%, rgba(255, 240, 190, 0.06) 0%, rgba(8, 8, 16, 0.72) 65%, rgba(4, 4, 10, 0.88) 100%)`,
            }}
          />
        )}
        <div id={LENS_LAYER_ID} className="pointer-events-none absolute inset-0 z-[60]" />
      </div>
      {isPaused && <PauseOverlay onResume={() => setIsPaused(false)} />}
    </>
  )
}
