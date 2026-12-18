import { expect, test } from '@playwright/test'
import { closeDay, playDay, startGame, type Ruling } from './inspector.ts'

test('replays day 3 from the calendar, and keeps both ways of the story', async ({ page }) => {
  await startGame(page, 0.42)
  for (const day of [1, 2, 3]) {
    await playDay(page, { day })
    await closeDay(page)
  }
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'SAIR PARA O MENU' }).click()

  await page.getByRole('button', { name: 'CALENDÁRIO' }).click()
  const calendar = page.getByRole('dialog', { name: 'Calendário' })
  await expect(calendar.getByRole('row', { name: /Partida 1/ }).getByRole('button')).toHaveCount(4)
  await calendar.getByRole('button', { name: 'Dia 3' }).click()
  await calendar.getByRole('button', { name: 'RECOMEÇAR AQUI' }).click()
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 3' })).toBeVisible()

  const spare = (claimant: string, ruling: Ruling): Ruling =>
    claimant === 'Frankie Reyes' ? { stamp: 'APROVADO' } : ruling
  expect(await playDay(page, { day: 3, override: spare })).toBe(1)
  await closeDay(page)
  await expect(page.getByText('MOTORISTA DA VILA OPERÁRIA VOLTA ÀS RUAS')).toBeVisible()

  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'SAIR PARA O MENU' }).click()
  await page.getByRole('button', { name: 'CALENDÁRIO' }).click()
  await expect(calendar.getByRole('row', { name: /Frankie negado/ }).getByRole('button')).toHaveCount(4)
  await expect(calendar.getByRole('row', { name: /Frankie aprovado \(atual\)/ })).toBeVisible()
  await expect(calendar.getByText('???')).toHaveCount(4)
})

test('opens the calendar after an eviction, with the ending marked', async ({ page }) => {
  await startGame(page, 0.42)
  const alwaysWrong = (_claimant: string, ruling: Ruling): Ruling =>
    ruling.stamp === 'APROVADO' ? { stamp: 'NEGADO', clause: '1-A' } : { stamp: 'APROVADO' }
  await playDay(page, { day: 1, override: alwaysWrong })
  await closeDay(page)

  await page.getByRole('button', { name: 'CALENDÁRIO' }).click()
  const calendar = page.getByRole('dialog', { name: 'Calendário' })
  await expect(calendar.getByText('Despejo, dia 1')).toBeVisible()
  await expect(calendar.getByRole('listitem').filter({ hasText: 'Despejo' })).toBeVisible()
  await calendar.getByRole('button', { name: 'Dia 1' }).click()
  await calendar.getByRole('button', { name: 'RECOMEÇAR AQUI' }).click()
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 1' })).toBeVisible()
})
