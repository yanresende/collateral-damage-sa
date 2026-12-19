import { motion } from 'framer-motion'
import type { Claimant, ClientMood } from '../../types/game'
import { box, getClaimantPortraitUrl, getPiece, px } from '../office'
import { ENTER_SECONDS, LEAVE_SECONDS } from './walk'

/** Past the right edge of the glass, on the side of the office door. */
const OUTSIDE = px(getPiece('guiche_vidro_e_bancada').width)
/** Steps only go down, so that the bottom of the portrait never shows. */
const STEPS = [px(0), px(9), px(0), px(9), px(0)]

interface ClaimantPortraitProps {
  claimant: Claimant
  mood?: ClientMood | null
  /** Another portrait for the whole face, instead of a mood. */
  face?: string
}

/** Fills the height of its parent, which decides where it goes: the booth, or a newspaper photo. */
export function ClaimantPortrait({ claimant, mood = null, face }: ClaimantPortraitProps) {
  return (
    <img
      src={face ? getClaimantPortraitUrl(face) : getClaimantPortraitUrl(claimant.portraitId, mood)}
      data-mood={mood ?? 'neutral'}
      alt={`Retrato de ${claimant.name}`}
      draggable={false}
      className="pointer-events-none h-full max-w-none"
    />
  )
}

/** The client behind the glass, walking in from the door and back to it. Every portrait has the size of Dona Marlene's. */
export function BoothPortrait({ claimant, mood, face }: ClaimantPortraitProps) {
  return (
    <motion.div
      data-inspect="face"
      className="pointer-events-auto"
      initial={{ x: OUTSIDE }}
      animate={{ x: px(0), y: STEPS, transition: { duration: ENTER_SECONDS, ease: 'linear' } }}
      exit={{ x: OUTSIDE, y: STEPS, transition: { duration: LEAVE_SECONDS, ease: 'linear' } }}
      style={box(0, 0, getPiece('dona_marlene').width, getPiece('dona_marlene').height)}
    >
      <ClaimantPortrait claimant={claimant} mood={mood} face={face} />
    </motion.div>
  )
}
