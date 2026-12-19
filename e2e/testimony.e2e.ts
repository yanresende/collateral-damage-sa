import { expect, test, type Page } from '@playwright/test'
import type { ClaimCase } from '../src/types/game.ts'
import {
  callNext,
  contestSlips,
  inspectClient,
  openBooth,
  openStamps,
  pointAt,
  stampForm,
  startGame,
} from './inspector.ts'

/** The client at the booth, from the saved game. */
const readCase = (page: Page): Promise<ClaimCase> =>
  page.evaluate(() => JSON.parse(localStorage.getItem('collateral-damage-save') ?? '').game.cases.at(-1))

test('the client talks alone, and paying a slip without contesting it is an error', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  // For an instant, the bubble that leaves and the new one are both there.
  const bubble = page.getByRole('region', { name: 'Diálogo' }).locator('button:enabled').last()
  const greeting = await bubble.innerText()
  await expect(bubble).not.toHaveText(greeting, { timeout: 10_000 })

  let claim = await readCase(page)
  const isSlip = () =>
    claim.expectedVerdict === 'approved' && claim.dialogue.testimony?.some(({ isWrong }) => isWrong)
  while (!isSlip()) {
    await stampForm(page, await inspectClient(page, 1))
    await callNext(page)
    claim = await readCase(page)
  }
  await stampForm(page, await inspectClient(page, 1))
  // The doubt lasts until the next client: no slip, and the top bar does not move.
  const efficiency = page.getByText('EFICIÊNCIA').locator('xpath=following-sibling::dd[1]')
  const before = await efficiency.innerText()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await callNext(page)
  const notice = page.getByRole('alert')
  await expect(notice).toContainText('Você pagou sem contestar')
  await expect(notice).toContainText(claim.claimant.name)
  await expect(efficiency).not.toHaveText(before)
  await notice.getByRole('button', { name: 'Guardar o aviso de erro' }).click()
  await expect(notice).toHaveCount(0)
})

test('the inspector asks about what does not match, and the client corrects it', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  let claim = await readCase(page)
  const findWrong = () => claim.dialogue.testimony?.find(({ isWrong }) => isWrong)
  while (!findWrong()) {
    await stampForm(page, await inspectClient(page, 1))
    await callNext(page)
    claim = await readCase(page)
  }
  const slip = findWrong()!
  await page.getByRole('button', { name: 'Formulário do cliente', exact: true }).click()
  await page.getByRole('button', { name: 'Falas', exact: true }).click()
  const transcript = page.getByRole('article', { name: 'Transcrição das falas' })
  await expect(transcript).toHaveAttribute('aria-busy', 'false', { timeout: 25_000 })
  const line = transcript.locator('[data-inspect]').filter({ hasText: slip.text })

  // Two things with nothing wrong between them.
  await pointAt(page, line, 'form:signature')
  await expect(page.getByText('NADA DE ERRADO ENTRE OS DOIS')).toBeVisible()
  // Escape leaves the inspection, not the game.
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'INSPECIONAR' })).toBeVisible()
  await expect(page.getByText('APONTE DUAS COISAS')).toHaveCount(0)

  await page.getByRole('button', { name: 'Falas', exact: true }).click()
  await contestSlips(page)
  const booth = page.getByRole('region', { name: 'Diálogo' })
  await expect(booth).toContainText(slip.reply, { timeout: 10_000 })
  await page.getByRole('button', { name: 'Falas', exact: true }).click()
  await expect(transcript).toContainText(`Você: ${slip.challenge}`)
  await expect(transcript).toContainText(slip.reply)
})

test('the stamp in hand shows where its mark will land', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  await inspectClient(page, 1)
  await openStamps(page)
  const preview = page.locator('[data-preview]')
  await page.getByRole('button', { name: 'APROVADO', exact: true }).click()
  await expect(preview).toHaveCount(0)
  const target = page.getByRole('button', { name: 'Carimbar o formulário' })
  await target.hover()
  await expect(preview).toContainText('APROVADO')
  const ghost = await preview.boundingBox()
  await target.click()
  await expect(preview).toHaveCount(0)
  await page.waitForTimeout(300)
  const mark = await page.getByRole('paragraph').filter({ hasText: 'APROVADO' }).last().boundingBox()
  expect(Math.abs(mark!.x + mark!.width / 2 - ghost!.x - ghost!.width / 2)).toBeLessThan(6)
  expect(Math.abs(mark!.y + mark!.height / 2 - ghost!.y - ghost!.height / 2)).toBeLessThan(6)
})
