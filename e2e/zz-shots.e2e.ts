import { expect, test } from '@playwright/test'
import { callNext, inspectClient, openBooth, passSeconds, stampForm, startGame } from './inspector.ts'

test('shots', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  const wrong = async () => {
    const r = await inspectClient(page, 1)
    await stampForm(page, r.stamp === 'APROVADO' ? { stamp: 'NEGADO', clause: '1-A' } : { stamp: 'APROVADO' })
  }
  await wrong()
  await page.screenshot({ path: 'test-results-shots/1.png' })
  await callNext(page)
  await expect(page.getByRole('alert')).toBeVisible()
  await page.waitForTimeout(1500)
  await page.screenshot({ path: 'test-results-shots/2.png' })
  await page.getByRole('button', { name: 'Guardar o aviso de erro' }).click()
  await passSeconds(page, 600)
  while (!(await page.getByRole('heading', { name: 'FECHAMENTO DO DIA 1' }).isVisible())) {
    await wrong()
    await callNext(page)
    const x = page.getByRole('button', { name: 'Guardar o aviso de erro' })
    if (!(await page.getByRole('heading', { name: 'FECHAMENTO DO DIA 1' }).isVisible()) && (await x.isVisible())) await x.click()
  }
  await page.waitForTimeout(1500)
  await page.screenshot({ path: 'test-results-shots/3.png' })
  await page.getByRole('button', { name: 'Guardar o aviso de erro' }).click()
  await expect(page.getByRole('alert')).toHaveCount(0)
})
