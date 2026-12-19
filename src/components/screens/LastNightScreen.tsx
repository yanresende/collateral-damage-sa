import { motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { lastDay } from '../../data'
import { getLastNight } from '../../engine/lastDay'
import { getDaylight } from '../booth/daylight'
import { SHIFT_MINUTES } from '../../engine/shift'
import { useGameStore } from '../../store/gameStore'
import { box, getPiece, getSpriteUrl, px } from '../office'
import { SecondaryButton } from '../SecondaryButton'

/** The window of the booth, seen from up close. */
const ZOOM = 2.5
const STREET = getPiece('rua_fundo')
const FRAME = getPiece('janela_vidro_e_caixilho')
const LEFT = (1920 - FRAME.width * ZOOM) / 2
const TOP = 24
/** Frames in the film of the street sign; the last one is how the day ends. */
const SIGN_FILM = getSpriteUrl('rua/placa/dia_30.png')

/** Size of the sprites and places on the sidewalk, in pixels of the art. Those behind stand higher. */
const PERSON = { width: 18, height: 36 }
const PLACES = [
  { x: 54, y: 57 },
  { x: 36, y: 57 },
  { x: 72, y: 57 },
  { x: 27, y: 49 },
  { x: 45, y: 49 },
  { x: 63, y: 49 },
  { x: 81, y: 49 },
]
const SECONDS_APART = 0.8
const WALK_SECONDS = 1.8
const EMPTY_SECONDS = 2.5

/** Box in pixels of the street art, three design pixels each. */
const streetBox = (x: number, y: number, width: number, height: number) =>
  box(x * 3 * ZOOM, y * 3 * ZOOM, width * 3 * ZOOM, height * 3 * ZOOM)

/** The shift is over. Nobody says who these people are, or why the street may be empty. */
export function LastNightScreen() {
  const verdicts = useGameStore((state) => state.storyVerdicts)
  const leaveOffice = useGameStore((state) => state.leaveOffice)
  const isStill = useReducedMotion()
  const people = getLastNight(verdicts)
  const { sceneLabel, leaveLabel } = lastDay.street
  const wait = isStill ? 0 : people.length ? (people.length - 1) * SECONDS_APART + WALK_SECONDS + 1 : EMPTY_SECONDS

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative h-full overflow-clip bg-[#0d0f12]">
        <div
          role="img"
          aria-label={[sceneLabel, ...people.map(({ name }) => name)].join(' ')}
          className="overflow-clip"
          style={box(
            LEFT + (STREET.x - FRAME.x) * ZOOM,
            TOP + (STREET.y - FRAME.y) * ZOOM,
            STREET.width * ZOOM,
            STREET.height * ZOOM,
          )}
        >
          <img src={getSpriteUrl(STREET.file)} alt="" draggable={false} className="absolute size-full max-w-none" />
          <div
            className="absolute inset-0"
            style={{ backgroundImage: `url(${SIGN_FILM})`, backgroundSize: '4000% 100%', backgroundPosition: '100% 0', imageRendering: 'pixelated' }}
          />
          <div
            className="absolute inset-0 mix-blend-multiply"
            style={{ backgroundColor: `rgb(${getDaylight(SHIFT_MINUTES).join(' ')})` }}
          />
          <img src={getSpriteUrl('rua/janelas_acesas.png')} alt="" draggable={false} className="absolute size-full max-w-none" />
          {people.map(({ name, sprite }, index) => {
            const { x, y } = PLACES[index]
            return (
              <motion.img
                key={name}
                data-street="last-night"
                src={getSpriteUrl(`rua/ultima_noite/${sprite}.png`)}
                alt=""
                draggable={false}
                className="max-w-none brightness-90"
                initial={{ x: px((STREET.width - x * 3) * ZOOM) }}
                animate={{ x: px(0), y: [px(0), px(-8), px(0), px(-8), px(0), px(-8), px(0)] }}
                transition={{ duration: WALK_SECONDS, delay: index * SECONDS_APART, ease: 'linear' }}
                style={{ ...streetBox(x, y, PERSON.width, PERSON.height), zIndex: y }}
              />
            )
          })}
        </div>
        <img
          src={getSpriteUrl(FRAME.file)}
          alt=""
          draggable={false}
          className="pointer-events-none max-w-none"
          style={box(LEFT, TOP, FRAME.width * ZOOM, FRAME.height * ZOOM)}
        />
        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, visibility: 'hidden' }}
          animate={{ opacity: 1, visibility: 'visible' }}
          transition={{ delay: wait, duration: 0.6 }}
          style={box(0, 970, 1920)}
        >
          <SecondaryButton onClick={leaveOffice}>{leaveLabel}</SecondaryButton>
        </motion.div>
      </main>
    </MotionConfig>
  )
}
