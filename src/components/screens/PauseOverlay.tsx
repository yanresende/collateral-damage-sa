import { useGameStore } from '../../store/gameStore'
import { SecondaryButton } from '../SecondaryButton'
import { SoundSettings } from '../SoundSettings'

export function PauseOverlay({ onResume }: { onResume: () => void }) {
  const quitToTitle = useGameStore((state) => state.quitToTitle)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Jogo pausado"
      className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-black/85"
    >
      <p className="font-pixel text-3xl leading-none text-amber">PAUSADO</p>
      <div className="flex gap-5">
        <SecondaryButton autoFocus onClick={onResume}>
          CONTINUAR
        </SecondaryButton>
        <SecondaryButton onClick={quitToTitle}>SAIR PARA O MENU</SecondaryButton>
      </div>
      <p className="text-2xl leading-none text-metal-light">
        O jogo salva sozinho a cada carimbo e a cada cliente.
      </p>
      <SoundSettings />
    </div>
  )
}
