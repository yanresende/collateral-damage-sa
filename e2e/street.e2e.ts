import { expect, test } from '@playwright/test'
import { callNext, closeDay, inspectClient, playDay, stampForm, startGame, openBooth } from './inspector.ts'

test('the line never ends, and the hero tears the sign off once a day', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  const queue = page.locator('[data-street="queue"]')
  const sign = page.locator('[data-street="sign"]')
  await expect(queue).toHaveCount(4)
  await expect(sign).toHaveAttribute('data-torn', 'false')

  await stampForm(page, await inspectClient(page, 1))
  await callNext(page)
  await expect(queue).toHaveCount(4)
  await expect(page.locator('[data-street="hero"]')).toBeVisible()
  await expect(page.locator('[data-street="hero"]')).toHaveCount(0)
  await expect(sign).toHaveAttribute('data-torn', 'true')
})

test('the police come only when a swindler is caught', async ({ page }) => {
  await startGame(page, 0.42)
  await playDay(page, { day: 1 })
  await closeDay(page)
  await openBooth(page)
  const arrest = page.locator('[data-street="arrest"]')
  const face = page.getByRole('img', { name: /^Retrato de/ }).and(page.locator('[data-mood]'))

  let arrests = 0
  for (let client = 0; client < 5; client++) {
    const ruling = await inspectClient(page, 2)
    await expect(face).toHaveAttribute('data-mood', 'neutral')
    await stampForm(page, ruling)
    const mood = ruling.stamp === 'FRAUDE' ? 'angry' : ruling.stamp === 'NEGADO' ? 'sad' : 'neutral'
    await expect(face).toHaveAttribute('data-mood', mood)
    if (ruling.stamp === 'FRAUDE') {
      await expect(arrest).toHaveCount(1)
      arrests++
    } else {
      await expect(arrest).toHaveCount(0)
    }
    await callNext(page)
    await expect(arrest).toHaveCount(0)
  }
  expect(arrests).toBeGreaterThan(0)
})
