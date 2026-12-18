import { expect, test } from '@playwright/test'
import { callNext, inspectClient, openBooth, passSeconds, stampForm, startGame } from './inspector.ts'

test('the clock runs from the first call, and stops when the game is paused', async ({ page }) => {
  // Not `startGame`, which holds the clock.
  await page.goto('/')
  await page.getByRole('button', { name: 'COMEÇAR' }).click()
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  const clock = page.getByRole('img', { name: /^Relógio/ })
  await page.waitForTimeout(1500)
  await expect(clock).toHaveAttribute('aria-label', 'Relógio: 09:00')

  await page.getByRole('button', { name: 'Próximo' }).click()
  await expect(clock).toHaveAttribute('aria-label', 'Relógio: 09:02')
  await page.keyboard.press('Escape')
  const paused = (await clock.getAttribute('aria-label'))!
  await page.waitForTimeout(1500)
  await expect(clock).toHaveAttribute('aria-label', paused)
  await page.getByRole('button', { name: 'CONTINUAR', exact: true }).click()
  await expect(clock).not.toHaveAttribute('aria-label', paused)
})

test('after 17:00, serves who is at the booth and the visits that are left', async ({ page }) => {
  await startGame(page, 0.42)
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  // Nobody reads the memo against the clock.
  await passSeconds(page, 60)
  await expect(page.getByRole('img', { name: 'Relógio: 09:00' })).toBeVisible()
  await page.getByRole('button', { name: 'Próximo' }).click()
  await passSeconds(page, 600)
  await expect(page.getByRole('img', { name: 'Relógio: 17:00' })).toBeVisible()
  await expect(page.getByText('FILA: 0')).toBeVisible()
  await expect(page.locator('[data-street="queue"]')).toHaveCount(0)

  await stampForm(page, await inspectClient(page, 1))
  await callNext(page)
  await expect(page.getByRole('heading', { name: 'FECHAMENTO DO DIA 1' })).toBeVisible()
  // One client does not pay the rent.
  await page.evaluate(() => {
    const key = 'collateral-damage-save'
    const saved = JSON.parse(localStorage.getItem(key) ?? '')
    localStorage.setItem(key, JSON.stringify({ ...saved, game: { ...saved.game, balance: 200 } }))
  })
  await page.reload()
  await page.getByRole('button', { name: 'CONTINUAR DIA 1' }).click()
  await page.getByRole('button', { name: 'FECHAR O DIA' }).click()

  // Day 2: the fixed client comes at 11:00, so someone else is first.
  await openBooth(page)
  await passSeconds(page, 600)
  await expect(page.getByText('FILA: 1')).toBeVisible()
  await stampForm(page, await inspectClient(page, 2))
  await callNext(page)
  await stampForm(page, await inspectClient(page, 2))
  await expect(page.getByRole('button', { name: 'Interfone' })).toBeDisabled()
  await callNext(page)
  await expect(page.getByRole('heading', { name: 'FECHAMENTO DO DIA 2' })).toBeVisible()
})
