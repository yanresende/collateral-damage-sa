import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { loadSavedGame } from '../../store/savedGame'
import { useSettingsStore } from '../../store/settingsStore'
import { box, px } from '../office'
import { CalendarPanel } from './CalendarPanel'
import { TitleArt } from './TitleArt'
import { TitleMenu } from './TitleMenu'

/** Places in the main menu. */
const [CONTINUE, NEW_GAME, CALENDAR] = [0, 1, 2]

const CORNERS = [
  'top-[-0.1667rem] left-[-0.1667rem] border-t-[0.1667rem] border-l-[0.1667rem]',
  'top-[-0.1667rem] right-[-0.1667rem] border-t-[0.1667rem] border-r-[0.1667rem]',
  'bottom-[-0.1667rem] left-[-0.1667rem] border-b-[0.1667rem] border-l-[0.1667rem]',
  'right-[-0.1667rem] bottom-[-0.1667rem] border-r-[0.1667rem] border-b-[0.1667rem]',
]

/** Hard shadows piled downwards, two pixels of the art each. */
const TITLE_SHADOW = [
  `0 ${px(6)} 0 #c8741e`,
  `0 ${px(12)} 0 #7a2a1c`,
  `${px(6)} ${px(18)} 0 #0a0816`,
].join(', ')

export function TitleScreen() {
  const startGame = useGameStore((state) => state.startGame)
  const continueGame = useGameStore((state) => state.continueGame)
  const { isMuted, toggleMute } = useSettingsStore()
  const [savedDay] = useState(() => loadSavedGame()?.day ?? null)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [lastIndex, setLastIndex] = useState(savedDay === null ? NEW_GAME : CONTINUE)

  /** Back to the menu, with the focus on the button that had been pressed. */
  const closeTo = (index: number) => {
    setLastIndex(index)
    setIsConfirming(false)
    setIsCalendarOpen(false)
  }

  return (
    <main className="relative h-full overflow-clip bg-black">
      <TitleArt />

      <p
        className="title-sign flex items-center justify-center font-display leading-none whitespace-nowrap text-[#ffb13a]"
        style={{
          ...box(1260, 288, 612, 78),
          fontSize: px(40),
          letterSpacing: px(5),
          textShadow: `0 0 ${px(12)} rgb(255 177 58 / 0.7)`,
        }}
      >
        METRO COLLATERAL INSURANCE
      </p>
      <h1
        className="font-display whitespace-nowrap text-[#ffc24a]"
        style={{ ...box(60, 78), fontSize: px(176), lineHeight: 0.84, textShadow: TITLE_SHADOW }}
      >
        COLLATERAL
        <br />
        DAMAGE S.A.
      </h1>
      <p
        className="leading-none whitespace-nowrap text-page"
        style={{ ...box(66, 404), fontSize: px(46) }}
      >
        Eles salvam o dia. <span className="text-[#ff6a58]">Você cobre a conta.</span>
      </p>

      <div
        inert={isCalendarOpen}
        className="border-[#3a3050] bg-[rgb(10_8_22/0.8)]"
        style={{
          ...box(60, 590, 640),
          borderWidth: px(4),
          padding: [34, 40, 26, 92].map(px).join(' '),
        }}
      >
        {CORNERS.map((corner) => (
          <span
            key={corner}
            aria-hidden
            className={`absolute border-[#ffc24a] ${corner}`}
            style={{ width: px(18), height: px(18) }}
          />
        ))}
        {isConfirming ? (
          <>
            <p
              className="flex items-center leading-none text-page"
              style={{ height: px(84), marginBottom: px(14), fontSize: px(34) }}
            >
              Começar de novo apaga a partida do dia {savedDay}.
            </p>
            <TitleMenu
              key="confirm"
              initialIndex={0}
              items={[
                { label: 'VOLTAR', onSelect: () => closeTo(NEW_GAME) },
                { label: 'APAGAR E COMEÇAR', isPrimary: true, onSelect: () => startGame() },
              ]}
            />
          </>
        ) : (
          <TitleMenu
            key={isCalendarOpen ? 'behind-calendar' : 'main'}
            initialIndex={lastIndex}
            items={[
              {
                label: 'CONTINUAR',
                note: savedDay === null ? 'sem save' : `DIA ${savedDay}`,
                isPrimary: true,
                isDisabled: savedDay === null,
                onSelect: continueGame,
              },
              {
                label: 'NOVO JOGO',
                onSelect: () => (savedDay === null ? startGame() : setIsConfirming(true)),
              },
              { label: 'CALENDÁRIO', onSelect: () => setIsCalendarOpen(true) },
            ]}
          />
        )}
        <div
          className="flex justify-between leading-none whitespace-nowrap text-[#8a84a0]"
          style={{ marginTop: px(12), fontSize: px(24) }}
        >
          <button
            type="button"
            onClick={toggleMute}
            className={isMuted ? 'text-[#ffc24a]' : 'hover:text-white'}
          >
            {isMuted ? '[M] ligar o som' : '[M] desligar o som'}
          </button>
          <p>↑ ↓ escolher · Enter confirmar</p>
        </div>
        {isMuted && (
          <p
            className="absolute border-[#d66a58] bg-[#9a342a] leading-none text-white"
            style={{
              top: px(-22),
              right: px(36),
              borderWidth: px(3),
              padding: `${px(4)} ${px(12)}`,
              fontSize: px(28),
            }}
          >
            SOM DESLIGADO
          </p>
        )}
      </div>

      <p
        className="leading-none whitespace-nowrap text-[#8a84a0]"
        style={{ position: 'absolute', right: px(24), bottom: px(8), fontSize: px(26) }}
      >
        © 1994 Metro Collateral Insurance · v0.1
      </p>
      <div className="pointer-events-none absolute inset-0 scanlines opacity-40" />
      {isCalendarOpen && <CalendarPanel onClose={() => closeTo(CALENDAR)} />}
    </main>
  )
}
