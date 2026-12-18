import { describe, expect, it } from 'vitest'
import { caseTemplates, fixedCases, supers } from '../data'
import { getClaimantPortraitUrl, getSuperPortraitUrl } from './office'
import { hasScene } from './tools/photoScenes'

describe('portraits', () => {
  it('has art for every client', () => {
    const claimants = [
      ...caseTemplates.claimants,
      ...caseTemplates.villains.claimants,
      ...fixedCases.map(({ claimant }) => claimant),
    ]
    const urls = claimants.map(({ portraitId }) => getClaimantPortraitUrl(portraitId))
    expect(urls.every(Boolean)).toBe(true)
    expect(new Set(urls).size).toBe(new Set(claimants.map(({ name }) => name)).size)
  })

  it('has a sad and an angry face for every client', () => {
    const claimants = [
      ...caseTemplates.claimants,
      ...caseTemplates.villains.claimants,
      ...fixedCases.map(({ claimant }) => claimant),
    ]
    for (const { portraitId } of claimants) {
      const faces = [null, 'sad', 'angry'] as const
      const urls = faces.map((mood) => getClaimantPortraitUrl(portraitId, mood))
      expect(urls.every(Boolean), portraitId).toBe(true)
      expect(new Set(urls).size, portraitId).toBe(3)
    }
  })

  it('has art for every super', () => {
    for (const { portraitId } of supers) expect(getSuperPortraitUrl(portraitId), portraitId).toBeTruthy()
  })
})

describe('photos', () => {
  it('has a scene for every photographed object, and accounts that name the super', () => {
    for (const { id, accounts = [] } of [...caseTemplates.subjects, ...caseTemplates.villains.subjects]) {
      expect(hasScene(id), id).toBe(true)
      for (const account of accounts) expect(account, id).toContain('{super}')
    }
  })
})
