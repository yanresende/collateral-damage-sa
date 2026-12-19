import { useEffect, useState } from 'react'
import { Booth } from '../booth/Booth'
import { CorkBoard } from '../booth/CorkBoard'
import { CrtTv } from '../booth/CrtTv'
import { StreetWindow } from '../booth/StreetWindow'
import { Desk } from '../desk/Desk'
import { HudBar } from '../hud/HudBar'
import { InspectMode } from '../hud/InspectMode'
import { selectIsHeadlightOn, useGameStore } from '../../store/gameStore'
import { OfficeSprite } from '../OfficeSprite'
import { LENS_LAYER_ID } from '../tools/PolaroidDocument'
import { PauseOverlay } from './PauseOverlay'

/** Where a headlight in front of the booth shines from: the face of who is there. */
const HEADLIGHT = '9.4% 19.7%'

/** Main screen. Every piece sits at the place and depth given by `officeLayout.json`. */
export function ShiftScreen() {
  const [isPaused, setIsPaused] = useState(false)
  const [light, setLight] = useState({ x: 50, y: 60 })
  const day = useGameStore((state) => state.day)
  const tick = useGameStore((state) => state.tick)
  const isBlackout = day === 29
  const isHeadlightOn = useGameStore(selectIsHeadlightOn)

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
              background: 'rgba(4, 4, 10, 0.88)',
              // The dark opens around the pointer and, when there is one, in front of the headlight.
              maskImage: [
                `radial-gradient(circle 16rem at ${light.x}% ${light.y}%, transparent, rgb(0 0 0 / 0.82) 65%, #000)`,
                ...(isHeadlightOn ? [`radial-gradient(ellipse 46rem 34rem at ${HEADLIGHT}, transparent 35%, #000)`] : []),
              ].join(', '),
              maskComposite: 'intersect',
            }}
          />
        )}
        {isHeadlightOn && (
          <div
            aria-label="Farol aceso na frente do guichê"
            className="pointer-events-none absolute inset-0 z-[56] mix-blend-screen"
            style={{
              background: `radial-gradient(circle 3rem at ${HEADLIGHT}, rgb(255 244 200 / 0.75), transparent), radial-gradient(ellipse 40rem 30rem at ${HEADLIGHT}, rgb(255 226 150 / 0.28), transparent)`,
            }}
          />
        )}
        <div id={LENS_LAYER_ID} className="pointer-events-none absolute inset-0 z-[60]" />
      </div>
      {isPaused && <PauseOverlay onResume={() => setIsPaused(false)} />}
    </>
  )
}
