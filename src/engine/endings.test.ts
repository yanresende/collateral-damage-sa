import { describe, expect, it } from 'vitest'
import type { DayReport } from '../types/game'
import { getCampaignEnding, resolveEnding } from './endings'

describe('definitive GDD endings', () => {
  it('resolves Denunciante when the day 27 dossier is leaked', () => {
    expect(resolveEnding({ 'day27-dossier': 'approved', 'day8-bribe': 'approved' }, 50)).toBe(
      'whistleblower',
    )
    expect(getCampaignEnding({ 'day27-dossier': 'approved' }, 50).title).toBe('DENUNCIANTE')
  })

  it('resolves Corrupto when the day 8 bribe was kept and dossier was not leaked', () => {
    expect(resolveEnding({ 'day8-bribe': 'approved', 'day27-dossier': 'denied' }, 50)).toBe('corrupt')
    expect(resolveEnding({ 'day8-bribe': 'fraud' }, 80)).toBe('corrupt')
  })

  it('resolves Anjo da Guarda when the city loves the inspector', () => {
    expect(resolveEnding({ 'day8-bribe': 'denied', 'day27-dossier': 'denied' }, 75)).toBe('guardian')
  })

  it('resolves Funcionário do Mês when following the manual loyally', () => {
    expect(resolveEnding({ 'day8-bribe': 'denied', 'day27-dossier': 'denied' }, 50)).toBe('employee')
    expect(getCampaignEnding({}, 20).title).toBe('FUNCIONÁRIO DO MÊS')
  })

  it('refuses the promotion to who got too much wrong, whatever the city thinks, but keeps the other endings', () => {
    const reports = [{ correctCount: 3, errorCount: 3 } as DayReport]
    expect(resolveEnding({}, 50, reports)).toBe('expired')
    expect(resolveEnding({}, 20, reports)).toBe('expired')
    expect(resolveEnding({}, 80, reports)).toBe('guardian')
    expect(resolveEnding({ 'day8-bribe': 'approved' }, 50, reports)).toBe('corrupt')
    expect(resolveEnding({ 'day27-dossier': 'approved' }, 50, reports)).toBe('whistleblower')
  })
})
