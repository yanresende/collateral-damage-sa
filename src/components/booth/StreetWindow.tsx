import { AnimatePresence, motion, MotionConfig, type Variants } from 'framer-motion'
import { useEffect, useState, type CSSProperties } from 'react'
import { isClosingTime } from '../../engine/shift'
import { getQueue, HERO_VISIT_CLIENT, isArrest } from '../../engine/street'
import { selectLastDismissedIndex, selectWaitingClients, useGameStore } from '../../store/gameStore'
import { box, getPiece, getSpriteUrl, px, type OfficePieceId } from '../office'
import { OfficeSprite } from '../OfficeSprite'
import { getDaylight, getWindowLights } from './daylight'

const STREET = getPiece('rua_fundo')
/** The office door, on the left of the street, relative to it. */
const DOOR_X = 4

const PEOPLE: OfficePieceId[] = ['fila_pessoa_1', 'fila_pessoa_2', 'fila_pessoa_3', 'fila_pessoa_4']
const WALK = { duration: 0.9, ease: 'linear' } as const
/** Steps: one pixel of the art up and down. */
const STEPS = [px(0), px(-3), px(0), px(-3), px(0)]

/** Place of a piece relative to the street. */
function streetBox(id: OfficePieceId): CSSProperties {
  const { x, y, width, height, z } = getPiece(id)
  return { ...box(x - STREET.x, y - STREET.y, width, height), zIndex: z }
}

interface StreetSpriteProps {
  id: OfficePieceId
  variants?: Variants
  className?: string
  style?: CSSProperties
}

function StreetSprite({ id, variants, className = '', style }: StreetSpriteProps) {
  return (
    <motion.img
      src={getSpriteUrl(getPiece(id).file)}
      alt=""
      draggable={false}
      variants={variants}
      className={`max-w-none ${className}`}
      style={{ ...streetBox(id), ...style }}
    />
  )
}

/** The people in line. When the first is called, the others step forward. Coffee slows them. */
function Queue() {
  const caseIndex = useGameStore((state) => state.caseIndex)
  const waiting = useGameStore(selectWaitingClients)
  const isClosed = useGameStore((state) => isClosingTime(state.clock))
  const isSlow = useGameStore((state) => Boolean(state.coffeeSeconds))
  const walk = { ...WALK, duration: WALK.duration * (isSlow ? 2 : 1) }

  return (
    <AnimatePresence initial={false} custom={isClosed}>
      {getQueue(caseIndex, waiting)
        .slice(0, PEOPLE.length)
        .map((client, place) => {
          const { file, y, width, height, z } = getPiece(PEOPLE[client % PEOPLE.length])
          return (
            <motion.img
              key={client}
              data-street="queue"
              src={getSpriteUrl(file)}
              alt=""
              draggable={false}
              className="max-w-none"
              initial={{ x: px(STREET.width) }}
              animate={{ x: px(getPiece(PEOPLE[place]).x - STREET.x), y: STEPS, transition: walk }}
              custom={isClosed}
              variants={{
                // Called, they come in; at closing time, they go home.
                out: (goesHome: boolean) => ({
                  x: px(goesHome ? STREET.width : DOOR_X),
                  y: STEPS,
                  opacity: [1, 1, 0],
                  transition: walk,
                }),
              }}
              exit="out"
              style={{ ...box(0, y - STREET.y, width, height), zIndex: z }}
            />
          )
        })}
    </AnimatePresence>
  )
}

/** Out of the office door, up to the place in the art, and then into the car. */
function escortVariants(id: OfficePieceId, order: number): Variants {
  const toDoor = px(DOOR_X - (getPiece(id).x - STREET.x))
  return {
    hidden: { x: toDoor, opacity: 0 },
    shown: {
      x: px(0),
      y: STEPS,
      opacity: 1,
      transition: {
        ...WALK,
        delay: 1.9 - order * 0.35,
        opacity: { duration: 0.1, delay: 1.9 - order * 0.35 },
      },
    },
    gone: {
      x: px(getPiece('viatura').x + 60 - getPiece(id).x),
      y: STEPS,
      opacity: [1, 1, 0],
      transition: { duration: 0.6, ease: 'linear' },
    },
  }
}

const CAR: Variants = {
  hidden: { x: px(260) },
  shown: { x: px(0), transition: { duration: 1, ease: 'easeOut' } },
  gone: { x: px(260), transition: { duration: 0.9, delay: 0.6, ease: 'easeIn' } },
}

/** The police takes a caught swindler away once the next client is called, and stays until another. */
function Arrest() {
  const caseIndex = useGameStore((state) => state.caseIndex)
  const isHappening = useGameStore((state) => isArrest(state.results[selectLastDismissedIndex(state)]))

  return (
    <AnimatePresence>
      {isHappening && (
        <motion.div
          key={caseIndex}
          data-street="arrest"
          initial="hidden"
          animate="shown"
          exit="gone"
          variants={{ hidden: {}, shown: {}, gone: {} }}
        >
          <StreetSprite id="viatura" variants={CAR} />
          <StreetSprite id="viatura_giroflex" variants={CAR} className="office-blink" />
          <StreetSprite id="policial_1" variants={escortVariants('policial_1', 0)} />
          <StreetSprite id="golpista" variants={escortVariants('golpista', 1)} />
          <StreetSprite id="policial_2" variants={escortVariants('policial_2', 2)} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type HeroVisit = 'before' | 'now' | 'after'

const HERO_DELAY_MS = 2500
const HERO_SECONDS = 2.4
/** When the hero reaches the sign, as a fraction of the visit. */
const HIT = 0.45
/** Height of the board in the sprite of the torn sign; the post is below it. */
const BOARD_HEIGHT = 63

/** Once a day the hero swings by and tears the street sign off its post. */
function HeroVisit() {
  const [visit, setVisit] = useState<HeroVisit>('before')
  const isTime = useGameStore((state) => state.caseIndex >= HERO_VISIT_CLIENT)

  useEffect(() => {
    if (!isTime) return
    const start = setTimeout(() => setVisit('now'), HERO_DELAY_MS)
    const end = setTimeout(() => setVisit('after'), HERO_DELAY_MS + HERO_SECONDS * 1000)
    return () => {
      clearTimeout(start)
      clearTimeout(end)
    }
  }, [isTime])

  const sign = getPiece('placa_arrancada')
  const isTorn = visit !== 'before'

  return (
    <>
      <StreetSprite
        id="placa_arrancada"
        style={{ clipPath: `inset(${px(BOARD_HEIGHT)} 0 0 0)` }}
      />
      <motion.img
        data-street="sign"
        data-torn={isTorn}
        src={getSpriteUrl(sign.file)}
        alt=""
        draggable={false}
        className="max-w-none"
        initial={false}
        animate={
          isTorn
            ? {
                // Hit, thrown up as drawn in the art, and dropped on the sidewalk.
                x: [px(0), px(0), px(-4), px(-18)],
                y: [px(12), px(12), px(-30), px(93)],
                rotate: [-13, -13, 0, 12],
              }
            : { x: px(0), y: px(12), rotate: -13 }
        }
        transition={{ duration: HERO_SECONDS, times: [0, HIT, 0.62, 0.9] }}
        style={{
          ...streetBox('placa_arrancada'),
          clipPath: `inset(0 0 ${px(sign.height - BOARD_HEIGHT)} 0)`,
          transformOrigin: `50% ${px(28)}`,
        }}
      />
      {visit === 'now' && (
        <motion.img
          data-street="hero"
          src={getSpriteUrl(getPiece('heroi_aracno_vigia').file)}
          alt=""
          draggable={false}
          className="max-w-none"
          initial={{ x: px(-330), y: px(-120), rotate: 25 }}
          animate={{
            x: [px(-330), px(-130), px(30), px(40), px(250)],
            y: [px(-120), px(40), px(45), px(40), px(-190)],
            rotate: [25, 12, 0, 0, -20],
          }}
          transition={{ duration: HERO_SECONDS, times: [0, 0.25, HIT, 0.6, 1], ease: 'linear' }}
          style={streetBox('heroi_aracno_vigia')}
        />
      )}
    </>
  )
}

/** The afternoon goes by over everything on the street, and the windows light up. */
function Daylight() {
  const clock = useGameStore((state) => state.clock)
  return (
    <>
      <div
        data-street="daylight"
        className="absolute inset-0 mix-blend-multiply"
        style={{
          zIndex: 100,
          backgroundColor: `rgb(${getDaylight(clock).join(' ')})`,
          transition: 'background-color 1s linear',
        }}
      />
      <img
        src={getSpriteUrl('rua/janelas_acesas.png')}
        alt=""
        draggable={false}
        className="max-w-none"
        style={{
          ...box(0, 0, STREET.width, STREET.height),
          zIndex: 101,
          opacity: getWindowLights(clock),
          transition: 'opacity 1s linear',
        }}
      />
    </>
  )
}

/** The street behind the booth. Everything in it is scenery: no event changes the game. */
export function StreetWindow() {
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="pointer-events-none overflow-clip"
        style={{ ...box(STREET.x, STREET.y, STREET.width, STREET.height), zIndex: STREET.z }}
      >
        <StreetSprite id="rua_fundo" />
        <Queue />
        <HeroVisit />
        <Arrest />
        <Daylight />
      </div>
      <OfficeSprite id="janela_vidro_e_caixilho" />
    </MotionConfig>
  )
}
