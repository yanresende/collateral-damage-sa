import { useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { streetSigns } from '../../data'
import { SIGN_BREAKS_CLIENT } from '../../engine/street'
import { useGameStore } from '../../store/gameStore'
import { box, getPiece, getSpriteUrl, px } from '../office'

/** Frames in each film, as drawn by `scripts/draw_street_signs.py`. */
const FRAMES = 40
const DELAY_MS = 2500
const FILM_MS = 4000

const STREET = getPiece('rua_fundo')
/** The sign in the film, in pixels of the art. */
const SIGN = { x: 86, y: 40, width: 36, height: 52 }

type SignState = 'standing' | 'breaking' | 'broken'

/**
 * The sign asks not to be broken. Every morning it comes back with a new reinforcement, and every
 * day someone breaks it in another way. Under the pointer, it tells what was tried, or what happened.
 */
export function useStreetSign(isPaused: boolean) {
  const day = useGameStore((state) => state.day)
  const caseIndex = useGameStore((state) => state.caseIndex)
  const isStill = useReducedMotion()
  // Who comes back to a game saved later in the day finds it broken already.
  const [state, setState] = useState<SignState>(caseIndex > SIGN_BREAKS_CLIENT ? 'broken' : 'standing')
  const isTime = caseIndex >= SIGN_BREAKS_CLIENT
  const shown = isStill && isTime ? 'broken' : state
  const { fix, broken } = streetSigns[day - 1]

  return {
    /** The film of the day, over the street. Goes inside the window. */
    film: (
      <div
        data-street="sign"
        data-state={shown}
        onAnimationStart={() => setState('breaking')}
        onAnimationEnd={() => setState('broken')}
        style={{
          ...box(0, 0, STREET.width, STREET.height),
          zIndex: 16,
          imageRendering: 'pixelated',
          backgroundImage: `url(${getSpriteUrl(`rua/placa/dia_${String(day).padStart(2, '0')}.png`)})`,
          backgroundSize: `${FRAMES * 100}% 100%`,
          backgroundPosition: shown === 'broken' ? '100% 0' : '0 0',
          animation:
            isTime && shown !== 'broken'
              ? `street-sign ${FILM_MS}ms steps(${FRAMES - 1}) ${DELAY_MS}ms forwards`
              : undefined,
          animationPlayState: isPaused ? 'paused' : 'running',
        }}
      />
    ),
    /** What the pointer reads on it. Goes over the window. */
    label: (
      <div
        role="img"
        aria-label={`Placa da rua. ${shown === 'broken' ? broken : fix}`}
        className="group"
        style={{
          ...box(STREET.x + SIGN.x * 3, STREET.y + SIGN.y * 3, SIGN.width * 3, SIGN.height * 3),
          zIndex: 26,
        }}
      >
        {shown !== 'breaking' && (
          <span
            className="pointer-events-none absolute border-outline bg-[#1c150c] text-center text-[#f1e4c4] opacity-0 group-hover:opacity-100"
            style={{
              right: px(-60),
              // Over the blinds, so as not to hide the wreck on the ground.
              top: px(-148),
              width: px(400),
              padding: `${px(4)} ${px(8)}`,
              fontSize: px(24),
              lineHeight: px(24),
            }}
          >
            {shown === 'broken' ? broken : fix}
          </span>
        )}
      </div>
    ),
  }
}
