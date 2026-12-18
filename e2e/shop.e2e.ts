import { expect, test, type Page } from '@playwright/test'
import { payBills, playDay, startGame, openBooth, passSeconds } from './inspector.ts'

test('has no shop in the first days', async ({ page }) => {
  await startGame(page, 0.42)
  await playDay(page, { day: 1 })
  await payBills(page)
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 2' })).toBeVisible()
})

/** Through the saved game, to the evening the shop opens. */
async function openShop(page: Page, balance: number) {
  await startGame(page, 0.42)
  await page.evaluate((money) => {
    const key = 'collateral-damage-save'
    const saved = JSON.parse(localStorage.getItem(key) ?? '')
    // What the next days ask about.
    const storyVerdicts = {
      'day1-ze-da-banca': 'approved',
      'day2-fake-web': 'fraud',
      'day3-frankie-reyes': 'denied',
    }
    Object.assign(saved.game, { phase: 'shop', day: 4, balance: money, storyVerdicts })
    localStorage.setItem(key, JSON.stringify(saved))
  }, balance)
  await page.reload()
  await page.getByRole('button', { name: 'CONTINUAR DIA 4' }).click()
}

test('buys coffee with the first money, and drinks it once a day', async ({ page }) => {
  await openShop(page, 115)
  await expect(page.getByText('Faltam $85')).toBeVisible()
  await page.getByRole('button', { name: 'Comprar Quadro organizado' }).click()
  await expect(page.getByText('COMPRADO')).toBeVisible()
  await expect(page.getByRole('status')).toContainText('não cobre as contas de amanhã')

  // The purchase survives a reload, still at the shop.
  await page.reload()
  await page.getByRole('button', { name: 'CONTINUAR DIA 4' }).click()
  await expect(page.getByText('COMPRADO')).toBeVisible()
  await page.getByRole('button', { name: 'PRÓXIMO DIA' }).click()
  await openBooth(page)
  const notes = page.getByRole('list', { name: 'Lembretes das cláusulas' }).getByRole('listitem')
  await expect(notes).toHaveCount(7)
  await expect(page.getByRole('button', { name: 'Café' })).toBeDisabled()
})

test('the coffee slows the clock, and the terminal searches the manual', async ({ page }) => {
  await openShop(page, 600)
  for (const item of ['Café da firma', 'Vidro blindado', 'Terminal de busca']) {
    await page.getByRole('button', { name: `Comprar ${item}` }).click()
  }
  await page.getByRole('button', { name: 'PRÓXIMO DIA' }).click()
  await openBooth(page)

  const clock = page.getByRole('img', { name: /^Relógio/ })
  await page.getByRole('button', { name: 'Café' }).click()
  await expect(page.getByRole('button', { name: 'Devagar' })).toBeDisabled()
  await passSeconds(page, 60)
  await expect(clock).toHaveAttribute('aria-label', 'Relógio: 09:30')
  await passSeconds(page, 120)
  await expect(clock).toHaveAttribute('aria-label', 'Relógio: 11:00')
  await expect(page.getByRole('button', { name: 'Acabou' })).toBeDisabled()

  await page.getByRole('button', { name: 'Terminal' }).click()
  const query = page.getByRole('textbox', { name: 'Palavra para buscar' })
  const results = page.getByRole('list', { name: 'Resultados' })
  await query.fill('TEIA')
  await expect(results).toContainText('Aracno-Vigia')
  await query.fill('zzz')
  await expect(page.getByText('Nada encontrado.')).toBeVisible()
})
