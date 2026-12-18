import type { Claimant, ClientMood } from '../../types/game'
import { getClaimantPortraitUrl, pieceBox } from '../office'

interface ClaimantPortraitProps {
  claimant: Claimant
  mood?: ClientMood | null
}

/** Fills the height of its parent, which decides where it goes: the booth, or a newspaper photo. */
export function ClaimantPortrait({ claimant, mood = null }: ClaimantPortraitProps) {
  return (
    <img
      src={getClaimantPortraitUrl(claimant.portraitId, mood)}
      data-mood={mood ?? 'neutral'}
      alt={`Retrato de ${claimant.name}`}
      draggable={false}
      className="pointer-events-none h-full max-w-none"
    />
  )
}

/** The client behind the glass of the booth. Every portrait has the size of Dona Marlene's. */
export function BoothPortrait({ claimant, mood }: ClaimantPortraitProps) {
  return (
    <div data-inspect="face" style={pieceBox('dona_marlene')}>
      <ClaimantPortrait claimant={claimant} mood={mood} />
    </div>
  )
}
