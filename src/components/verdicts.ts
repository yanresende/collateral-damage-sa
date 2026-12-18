import type { Verdict } from '../types/game'
import type { OfficePieceId } from './office'

export const VERDICT_STYLES: Record<
  Verdict,
  { label: string; ink: string; stamp: OfficePieceId }
> = {
  approved: { label: 'APROVADO', ink: '#2f8a4c', stamp: 'carimbo_aprovado' },
  denied: { label: 'NEGADO', ink: '#b0261e', stamp: 'carimbo_negado' },
  fraud: { label: 'FRAUDE', ink: '#7a35a8', stamp: 'carimbo_fraude' },
  settlement: { label: 'ACORDO', ink: '#b56a0a', stamp: 'carimbo_acordo' },
}
