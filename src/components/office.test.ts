import { describe, expect, it } from 'vitest'
import { caseTemplates, days, fixedCases, streetSigns, supers } from '../data'
import { getClaimantPortraitUrl, getSpriteUrl, getSuperPortraitUrl } from './office'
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
    // Nobody shares a face, though the same person may have more than one.
    for (const url of urls)
      expect(new Set(claimants.filter((_, index) => urls[index] === url).map(({ name }) => name)).size, url).toBe(1)
  })

  it('has a sad and an angry face for every client', () => {
    const claimants = [
      ...caseTemplates.claimants,
      ...caseTemplates.villains.claimants,
      ...fixedCases.map(({ claimant }) => claimant),
      ...fixedCases.flatMap(({ variants = [] }) => variants.flatMap(({ portraitId }) => (portraitId ? [{ portraitId }] : []))),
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

describe('street sign', () => {
  it('breaks in a different way every day, each with its film', () => {
    expect(streetSigns.map(({ day }) => day)).toEqual(days.map(({ day }) => day))
    for (const { day } of streetSigns) {
      expect(getSpriteUrl(`rua/placa/dia_${String(day).padStart(2, '0')}.png`), `day ${day}`).toBeTruthy()
    }
    expect(new Set(streetSigns.flatMap(({ fix, broken }) => [fix, broken])).size).toBe(days.length * 2)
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
