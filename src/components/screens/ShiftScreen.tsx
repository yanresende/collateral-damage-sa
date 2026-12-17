import { useEffect, useState } from 'react'
import { Booth } from '../booth/Booth'
import { CorkBoard } from '../booth/CorkBoard'
import { CrtTv } from '../booth/CrtTv'
import { StreetWindow } from '../booth/StreetWindow'
import { Desk } from '../desk/Desk'
import { HudBar } from '../hud/HudBar'
import { OfficeSprite } from '../OfficeSprite'
import { LENS_LAYER_ID } from '../tools/PolaroidDocument'
import { PauseOverlay } from './PauseOverlay'

/** Main screen. Every piece sits at the place and depth given by `officeLayout.json`. */
export function ShiftScreen() {
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsPaused((paused) => !paused)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <div className="office-cursor absolute inset-0 isolate" inert={isPaused}>
        <OfficeSprite id="parede" />
        <OfficeSprite id="mesa" />
        <Booth />
        <StreetWindow />
        <CrtTv />
        <CorkBoard />
        <OfficeSprite id="abajur" />
        <OfficeSprite id="abajur_facho" />
        <HudBar onPause={() => setIsPaused(true)} />
        <Desk />
        <div id={LENS_LAYER_ID} className="pointer-events-none absolute inset-0 z-[60]" />
      </div>
      {isPaused && <PauseOverlay onResume={() => setIsPaused(false)} />}
    </>
  )
}
