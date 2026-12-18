import { expect, it } from 'vitest'
import { getDaylight, getWindowLights } from './daylight'

it('gets darker from the afternoon on, and lights the windows at dusk', () => {
  const brightness = Array.from({ length: 481 }, (_, clock) =>
    getDaylight(clock).reduce((sum, value) => sum + value),
  )
  expect(brightness[0]).toBe(765)
  expect(brightness[240]).toBe(765)
  for (let clock = 241; clock <= 480; clock++) {
    expect(brightness[clock]).toBeLessThanOrEqual(brightness[clock - 1])
  }
  expect(brightness[480]).toBeLessThan(250)
  expect([0, 400, 480].map(getWindowLights)).toEqual([0, 0, 1])
})
