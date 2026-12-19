import { expect, test } from '@playwright/test'
import { callNext, closeDay, inspectClient, playDay, stampForm, startGame, openBooth } from './inspector.ts'

test('the line never ends, and the sign is broken once a day', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  const queue = page.locator('[data-street="queue"]')
  const sign = page.locator('[data-street="sign"]')
  await expect(queue).toHaveCount(4)
  await expect(sign).toHaveAttribute('data-state', 'standing')
  await expect(page.getByRole('img', { name: 'Agora ninguém quebra.' })).toBeVisible()

  await stampForm(page, await inspectClient(page, 1))
  await callNext(page)
  await expect(queue).toHaveCount(4)
  await expect(sign).toHaveAttribute('data-state', 'breaking')
  // The film waits for who pauses the game.
  await page.keyboard.press('Escape')
  await page.waitForTimeout(4500)
  await expect(sign).toHaveAttribute('data-state', 'breaking')
  await page.getByRole('button', { name: 'CONTINUAR', exact: true }).click()
  await expect(sign).toHaveAttribute('data-state', 'broken')
  await expect(page.getByRole('img', { name: 'O Aracno-Vigia fez a curva.' })).toBeVisible()
})

test('the police take a caught swindler away when the next client is called', async ({ page }) => {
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
    await callNext(page)
    if (ruling.stamp === 'FRAUDE') {
      await expect(arrest).toHaveCount(1)
      arrests++
    } else {
      await expect(arrest).toHaveCount(0)
    }
  }
  expect(arrests).toBeGreaterThan(0)
})
