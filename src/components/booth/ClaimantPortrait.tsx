import type { Claimant } from '../../types/game'
import { getClaimantPortraitUrl, pieceBox } from '../office'

/** Fills the height of its parent, which decides where it goes: the booth, or a newspaper photo. */
export function ClaimantPortrait({ claimant }: { claimant: Claimant }) {
  return (
    <img
      src={getClaimantPortraitUrl(claimant.portraitId)}
      alt={`Retrato de ${claimant.name}`}
      draggable={false}
      className="pointer-events-none h-full max-w-none"
    />
  )
}

/** The client behind the glass of the booth. Every portrait has the size of Dona Marlene's. */
export function BoothPortrait({ claimant }: { claimant: Claimant }) {
  return (
    <div style={pieceBox('dona_marlene')}>
      <ClaimantPortrait claimant={claimant} />
    </div>
  )
}
