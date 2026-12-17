import { SoundSettings } from '../SoundSettings'

export function PauseOverlay({ onResume }: { onResume: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Jogo pausado"
      className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-black/85"
    >
      <p className="font-pixel text-3xl leading-none text-amber">PAUSADO</p>
      <button
        type="button"
        autoFocus
        onClick={onResume}
        className="bg-metal px-6 py-4 font-pixel text-sm leading-none text-white bevel-out hover:bg-metal-light active:bevel-in"
      >
        CONTINUAR
      </button>
      <SoundSettings />
    </div>
  )
}
