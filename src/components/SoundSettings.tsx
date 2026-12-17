import { playSound } from '../audio/sounds'
import { useSettingsStore } from '../store/settingsStore'

interface VolumeSliderProps {
  label: string
  value: number
  onChange: (value: number) => void
}

function VolumeSlider({ label, value, onChange }: VolumeSliderProps) {
  return (
    <label className="grid grid-cols-[6rem_14rem_3.5rem] items-center gap-4 text-2xl leading-none">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={10}
        value={Math.round(value * 100)}
        onChange={(event) => onChange(Number(event.target.value) / 100)}
        className="w-full cursor-pointer accent-amber"
      />
      <span className="text-right">{Math.round(value * 100)}%</span>
    </label>
  )
}

export function SoundSettings() {
  const { musicVolume, effectsVolume, isMuted, setMusicVolume, setEffectsVolume, toggleMute } =
    useSettingsStore()

  return (
    <div className="flex flex-col items-center gap-4 text-paper">
      <VolumeSlider label="Música" value={musicVolume} onChange={setMusicVolume} />
      <VolumeSlider
        label="Efeitos"
        value={effectsVolume}
        onChange={(volume) => {
          setEffectsVolume(volume)
          playSound('toggle')
        }}
      />
      <button
        type="button"
        onClick={toggleMute}
        className="px-2 py-1 text-2xl leading-none text-amber hover:text-white"
      >
        {isMuted ? 'Ligar o som (M)' : 'Desligar o som (M)'}
      </button>
    </div>
  )
}
