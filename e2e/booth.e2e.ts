import { expect, test } from '@playwright/test'
import { callNext, inspectClient, openBooth, stampForm, startGame } from './inspector.ts'

test('the client stops talking while the game is paused, and goes on from there', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  const bubble = page.getByRole('region', { name: 'Diálogo' }).locator('button:enabled').last()
  const greeting = await bubble.innerText()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Jogo pausado' })).toBeVisible()
  // Longer than any line lasts.
  await page.waitForTimeout(6000)
  await page.getByRole('button', { name: 'CONTINUAR', exact: true }).click()
  expect(await bubble.innerText()).toBe(greeting)
  await expect(bubble).not.toHaveText(greeting, { timeout: 10_000 })
})

test('one client walks out before the next walks in, and only then talks', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  await stampForm(page, await inspectClient(page, 1))
  const face = page.getByRole('img', { name: /^Retrato de/ }).and(page.locator('[data-mood]'))
  const resting = (await face.boundingBox())!.x

  // Samples every frame: who is behind the glass, how far from their place, and if they talk.
  await page.evaluate(() => {
    const frames: { faces: string[]; x: number; isTalking: boolean }[] = []
    Object.assign(window, { frames })
    const sample = () => {
      const faces = [...document.querySelectorAll<HTMLImageElement>('img[data-mood]')]
      frames.push({
        faces: faces.map(({ alt }) => alt),
        x: faces[0]?.getBoundingClientRect().x ?? -1,
        isTalking: document.querySelector('section[aria-label="Diálogo"] button') !== null,
      })
      requestAnimationFrame(sample)
    }
    sample()
  })
  const first = await face.getAttribute('alt')
  await callNext(page)
  await expect(face).not.toHaveAttribute('alt', first!)
  await expect(page.getByRole('region', { name: 'Diálogo' }).locator('button:enabled')).toBeVisible()

  const frames = await page.evaluate(
    () => (window as unknown as { frames: { faces: string[]; x: number; isTalking: boolean }[] }).frames,
  )
  expect(Math.max(...frames.map(({ faces }) => faces.length))).toBe(1)
  for (const isFirst of [true, false]) {
    const own = frames.filter(({ faces }) => faces.length > 0 && (faces[0] === first) === isFirst)
    expect(Math.max(...own.map(({ x }) => x))).toBeGreaterThan(resting + 150)
  }
  const talking = frames.filter(({ faces, isTalking }) => isTalking && faces[0] !== first)
  expect(talking.length).toBeGreaterThan(0)
  for (const { x } of talking) expect(Math.abs(x - resting)).toBeLessThan(15)
})
