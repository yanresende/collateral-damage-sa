import { describe, expect, it } from 'vitest'
import { caseTemplates, fixedCases, supers } from '../data'
import { getClaimantPortraitUrl, getSuperPortraitUrl } from './office'

describe('portraits', () => {
  it('has art for every client', () => {
    const claimants = [...caseTemplates.claimants, ...fixedCases.map(({ claimant }) => claimant)]
    const urls = claimants.map(({ portraitId }) => getClaimantPortraitUrl(portraitId))
    expect(urls.every(Boolean)).toBe(true)
    expect(new Set(urls).size).toBe(new Set(claimants.map(({ name }) => name)).size)
  })

  it('has art for every super', () => {
    for (const { portraitId } of supers) expect(getSuperPortraitUrl(portraitId), portraitId).toBeTruthy()
  })
})
