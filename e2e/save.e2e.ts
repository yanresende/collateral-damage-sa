import { expect, test } from '@playwright/test'
import { callNext, inspectClient, playDay, closeDay, stampForm, startGame } from './inspector.ts'

test('resumes the shift after the page is reloaded', async ({ page }) => {
  await startGame(page, 0.42)
  await playDay(page, { day: 1 })
  await closeDay(page)
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  await stampForm(page, await inspectClient(page, 2))
  await callNext(page)
  const claimant = page.getByRole('region', { name: 'Diálogo' }).getByRole('heading')
  await stampForm(page, await inspectClient(page, 2))
  const name = await claimant.innerText()

  // The stamp counts even if the papers were still on the desk.
  await page.reload()
  await page.getByRole('button', { name: 'CONTINUAR DIA 2' }).click()
  await expect(claimant).toHaveText(name)
  await page.getByRole('button', { name: 'Próximo' }).click()
  await expect(claimant).not.toHaveText(name)
  await stampForm(page, await inspectClient(page, 2))
})

test('quits to the title and asks before erasing the game', async ({ page }) => {
  await startGame(page, 0.42)
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'SAIR PARA O MENU' }).click()

  await page.getByRole('button', { name: 'NOVO JOGO' }).click()
  await expect(page.getByText('apaga a partida do dia 1')).toBeVisible()
  await page.getByRole('button', { name: 'VOLTAR' }).click()
  await expect(page.getByRole('button', { name: 'CONTINUAR DIA 1' })).toBeVisible()

  await page.getByRole('button', { name: 'NOVO JOGO' }).click()
  await page.getByRole('button', { name: 'APAGAR E COMEÇAR' }).click()
  await expect(page.getByRole('button', { name: 'ABRIR GUICHÊ' })).toBeVisible()
})
