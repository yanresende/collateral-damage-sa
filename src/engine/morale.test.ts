import { describe, expect, it } from 'vitest'
import { fixedCases, moraleConfig } from '../data'
import type { ClaimCase, PublicMood, Verdict } from '../types/game'
import { drawClient } from './caseGenerator'
import { applyMorale, getMoraleChange, getPublicMood } from './morale'
import { getDayEdition, getFinalEdition } from './newspaper'

const [ze, fakeWeb, frankie] = fixedCases
const VERDICTS: Verdict[] = ['approved', 'denied', 'fraud']

describe('public morale', () => {
  it('rewards sparing Frankie more than an approval the manual allows', () => {
    const [byTheBook, spared] = [ze, frankie].map((claim) => getMoraleChange(claim, 'approved'))
    expect(byTheBook).toBeGreaterThan(0)
    expect(spared).toBeGreaterThan(byTheBook)
  })

  it('drops when an honest client is denied, and more when accused of fraud', () => {
    const [, denied, accused] = VERDICTS.map((verdict) => getMoraleChange(frankie, verdict))
    expect(denied).toBeLessThan(0)
    expect(accused).toBeLessThan(denied)
  })

  it('is angrier when not even the manual backs the denial', () => {
    expect(getMoraleChange(ze, 'denied')).toBeLessThan(getMoraleChange(frankie, 'denied'))
  })

  it('cheers when the boss is turned down', () => {
    for (const vance of fixedCases.filter(({ claimant }) => claimant.name === 'Sr. Vance')) {
      expect(getMoraleChange(vance, 'denied')).toBeGreaterThan(0)
      expect(getMoraleChange(vance, 'approved')).toBeLessThan(0)
    }
  })

  it('does not care about swindlers', () => {
    expect(VERDICTS.map((verdict) => getMoraleChange(fakeWeb, verdict))).toEqual([0, 0, 0])
  })

  it('distinguishes stingy (30%), standard (40%), and generous (50%) partial settlements', () => {
    const lurdes = fixedCases.find(({ id }) => id === 'day10-dona-lurdes')!
    const at30 = getMoraleChange(lurdes, { verdict: 'settlement', rate: 30 })
    const at40 = getMoraleChange(lurdes, { verdict: 'settlement', rate: 40 })
    const at50 = getMoraleChange(lurdes, { verdict: 'settlement', rate: 50 })
    expect(at30).toBeLessThan(at40)
    expect(at40).toBeLessThan(at50)
  })

  it('stays between 0 and 100, and starts neutral', () => {
    expect(applyMorale(98, 10)).toBe(100)
    expect(applyMorale(5, -12)).toBe(0)
    expect(getPublicMood(0)).toBe('hated')
    expect(getPublicMood(moraleConfig.starting)).toBe('neutral')
    expect(getPublicMood(100)).toBe('loved')
  })
})

describe('reactions of the city', () => {
  it('has news about the inspector for every morning from day 2, never repeated', () => {
    expect(moraleConfig.stories.map(({ day }) => day)).toEqual(Array.from({ length: 29 }, (_, index) => index + 2))
    const headlines = moraleConfig.stories.flatMap(({ loved, hated }) => [loved.headline, hated.headline])
    expect(new Set(headlines).size).toBe(headlines.length)
    // Printed only when the page has room for it.
    expect(getDayEdition(7, [], 'hated').map(({ headline }) => headline)).toContain(moraleConfig.stories[5].hated.headline)
  })

  it('changes only what the drawn clients say, never the cases', () => {
    const draw = (mood?: PublicMood) => [0, 1, 2, 3].map((turn) => drawClient(2, 42, turn, { mood }))
    const strip = (cases: ClaimCase[]) => cases.map((claim) => ({ ...claim, dialogue: null }))
    for (const mood of ['loved', 'hated'] as const) {
      const line = draw(mood)
      expect(strip(line)).toEqual(strip(draw()))
      const greetings = line.map(({ dialogue }) => dialogue.greeting)
      expect(new Set(greetings).size).toBe(line.length)
      expect(moraleConfig.moods[mood].greetings).toEqual(expect.arrayContaining(greetings))
    }
  })

  it('prints a story about the inspector when the city has an opinion', () => {
    const count = (mood: PublicMood) => getDayEdition(2, [], mood).length
    expect(count('loved')).toBe(count('neutral') + 1)
    expect(count('hated')).toBe(count('neutral') + 1)
  })

  it('ends with a different newspaper for each mood', () => {
    const headlines = (['loved', 'neutral', 'hated'] as const).map(
      (mood) => getFinalEdition([], [], mood)[0].headline,
    )
    expect(new Set(headlines).size).toBe(3)
  })
})
