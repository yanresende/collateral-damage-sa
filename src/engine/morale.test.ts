import { describe, expect, it } from 'vitest'
import { fixedCases, moraleConfig } from '../data'
import type { PublicMood, Verdict } from '../types/game'
import { generateDayCases } from './caseGenerator'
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

  it('stays between 0 and 100, and starts neutral', () => {
    expect(applyMorale(98, 10)).toBe(100)
    expect(applyMorale(5, -12)).toBe(0)
    expect(getPublicMood(0)).toBe('hated')
    expect(getPublicMood(moraleConfig.starting)).toBe('neutral')
    expect(getPublicMood(100)).toBe('loved')
  })
})

describe('reactions of the city', () => {
  it('changes only what the drawn clients say, never the cases', () => {
    const neutral = generateDayCases(2, 42)
    for (const mood of ['loved', 'hated'] as const) {
      const queue = generateDayCases(2, 42, { mood })
      const strip = (cases: typeof queue) => cases.map((claim) => ({ ...claim, dialogue: null }))
      expect(strip(queue)).toEqual(strip(neutral))

      const drawn = queue.filter(({ id }) => id !== fakeWeb.id)
      const greetings = drawn.map(({ dialogue }) => dialogue.greeting)
      expect(new Set(greetings).size).toBe(drawn.length)
      expect(moraleConfig.moods[mood].greetings).toEqual(expect.arrayContaining(greetings))
      expect(queue.find(({ id }) => id === fakeWeb.id)).toEqual(fakeWeb)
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
