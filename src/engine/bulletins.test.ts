import { describe, expect, it } from 'vitest'
import { bulletinsData, fixedCases, rules } from '../data'
import type { GameDay } from '../types/game'
import { getAiredBulletin, getManualPages, scheduleBulletin } from './bulletins'
import { drawClient } from './caseGenerator'
import { findViolatedRules, getActiveRules, getExpectedVerdict, reviewCase } from './rules'
import { getMinutesAfterOpening } from './shift'

const DAYS: GameDay[] = [1, 2, 3, 4, 5]
const { bulletins } = bulletinsData

describe('TV bulletins', () => {
  it('airs one a day from day 3, between 11:00 and 14:00', () => {
    for (const day of DAYS) {
      for (let seed = 1; seed <= 40; seed++) {
        const scheduled = scheduleBulletin(day, seed)
        if (day < 3) {
          expect(scheduled).toBeNull()
          continue
        }
        expect(scheduled).not.toBeNull()
        const { id, at } = scheduled!
        expect(bulletins.find((bulletin) => bulletin.id === id)?.days).toContain(day)
        expect(at).toBeGreaterThanOrEqual(getMinutesAfterOpening('11:00'))
        expect(at).toBeLessThanOrEqual(getMinutesAfterOpening('14:00'))
        expect(getAiredBulletin(scheduled, at - 1)).toBeNull()
        expect(getAiredBulletin(scheduled, at)?.id).toBe(id)
      }
    }
  })

  it('never changes what the story asks of the player', () => {
    for (const bulletin of bulletins) {
      for (const claimCase of fixedCases.filter(({ day }) => bulletin.days.includes(day))) {
        const reviewed = reviewCase(claimCase, bulletin)
        expect(reviewed.expectedVerdict, `${bulletin.id} / ${claimCase.id}`).toBe(
          claimCase.expectedVerdict,
        )
        expect(reviewed.violatedRuleIds).toEqual(claimCase.violatedRuleIds)
      }
    }
  })

  it('sends right after it a client it affects', () => {
    for (const bulletin of bulletins.filter(({ affected }) => affected)) {
      for (const day of bulletin.days) {
        for (let seed = 1; seed <= 20; seed++) {
          const client = drawClient(day, seed, 9, {}, { bulletin, clock: 200 })
          const label = `${bulletin.id}, day ${day}, seed ${seed}`
          expect(client.form.claimedSuperId, label).toBe(bulletin.affected!.superId)
          if (bulletin.effect.type === 'add_incident') {
            expect(client.mapRecord?.note, label).toBe(bulletinsData.mapNote)
            expect(client.form.incident.time, label).toBe('12:20')
            expect(client.expectedVerdict, label).toBe('approved')
          } else {
            // By the manual of the morning, the client would get another stamp.
            const morning = getExpectedVerdict(findViolatedRules(client, day))
            expect(client.expectedVerdict, label).not.toBe(morning)
          }
        }
      }
    }
  })

  it('puts a suspended clause in the manual, marked, and the new ones at the end', () => {
    const suspended = bulletins.find(({ effect }) => effect.type === 'suspend_rule')!
    const pages = getManualPages(4, suspended)
    expect(pages.filter(({ status }) => status === 'suspended')).toHaveLength(1)
    expect(getActiveRules(4, suspended)).toHaveLength(pages.length - 1)

    const added = bulletins.find(({ effect }) => effect.type === 'add_rule')!
    expect(getManualPages(4, added).at(-1)?.status).toBe('updated')
    expect(getActiveRules(4, added).length).toBe(rules.filter((rule) => rule.activeFromDay <= 4).length + 1)
  })
})
