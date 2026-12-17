import { expect, test } from '@playwright/test'
import { inspectClient, payBills, playDay, startGame } from './inspector.ts'

test('buys coffee with the first money, and drinks it once a day', async ({ page }) => {
  await startGame(page, 0.42)
  await playDay(page, { day: 1 })
  await payBills(page)

  await expect(page.getByText('Faltam $85')).toBeVisible()
  await page.getByRole('button', { name: 'Comprar Quadro organizado' }).click()
  await expect(page.getByText('COMPRADO')).toBeVisible()
  await expect(page.getByRole('status')).toContainText('não cobre as contas de amanhã')

  // The purchase survives a reload, still at the shop.
  await page.reload()
  await page.getByRole('button', { name: 'CONTINUAR DIA 1' }).click()
  await expect(page.getByText('COMPRADO')).toBeVisible()
  await page.getByRole('button', { name: 'PRÓXIMO DIA' }).click()
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  const notes = page.getByRole('list', { name: 'Lembretes das cláusulas' }).getByRole('listitem')
  await expect(notes).toHaveCount(3)
  await expect(page.getByRole('button', { name: 'Café' })).toBeDisabled()
})

test('the coffee and the terminal help with the client at the booth', async ({ page }) => {
  await startGame(page, 0.42)
  await playDay(page, { day: 1 })
  await payBills(page)
  // Enough money for everything, through the saved game.
  await page.evaluate(() => {
    const key = 'collateral-damage-save'
    const saved = JSON.parse(localStorage.getItem(key) ?? '')
    saved.game.balance = 500
    localStorage.setItem(key, JSON.stringify(saved))
  })
  await page.reload()
  await page.getByRole('button', { name: 'CONTINUAR DIA 1' }).click()
  for (const item of ['Café da firma', 'Vidro blindado', 'Terminal de busca']) {
    await page.getByRole('button', { name: `Comprar ${item}` }).click()
  }
  await page.getByRole('button', { name: 'PRÓXIMO DIA' }).click()
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()

  await page.getByRole('button', { name: 'Café' }).click()
  const hint = await page.getByRole('status').innerText()
  await expect(page.getByRole('button', { name: 'Acabou' })).toBeDisabled()
  const { stamp } = await inspectClient(page, 2)
  expect(hint.includes('em ordem')).toBe(stamp === 'APROVADO')

  await page.getByRole('button', { name: 'Terminal' }).click()
  const query = page.getByRole('textbox', { name: 'Palavra para buscar' })
  const results = page.getByRole('list', { name: 'Resultados' })
  await query.fill('TEIA')
  await expect(results).toContainText('Aracno-Vigia')
  await query.fill('zzz')
  await expect(page.getByText('Nada encontrado.')).toBeVisible()
})
