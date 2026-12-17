import { expect, test, type Page } from '@playwright/test'
import {
  callNext,
  closeDay,
  inspectClient,
  openStamps,
  playDay,
  stampForm,
  startGame,
  type Ruling,
} from './inspector.ts'

/** The face on the front page stays inside its photo. */
async function expectPhotoInFrame(page: Page) {
  const frame = page.locator('figure > div')
  await expect(frame).toBeVisible()
  const { photo, face } = await frame.evaluate((element) => {
    const toSides = ({ left, top, right, bottom }: DOMRect) => ({ left, top, right, bottom })
    return {
      photo: toSides(element.getBoundingClientRect()),
      face: toSides(element.firstElementChild!.getBoundingClientRect()),
    }
  })
  expect(face.left).toBeGreaterThanOrEqual(photo.left - 1)
  expect(face.top).toBeGreaterThanOrEqual(photo.top - 1)
  expect(face.right).toBeLessThanOrEqual(photo.right + 1)
  expect(face.bottom).toBeLessThanOrEqual(photo.bottom + 1)
}

for (const random of [0.1, 0.42, 0.87]) {
  test(`plays the 5 days by the manual without errors (random ${random})`, async ({ page }) => {
    test.setTimeout(120_000)
    const pageErrors: Error[] = []
    page.on('pageerror', (error) => pageErrors.push(error))

    await startGame(page, random)
    for (const day of [1, 2, 3, 4, 5]) {
      expect(await playDay(page, { day })).toBe(0)
      if (day === 2) await expect(page.getByText('Vence amanhã')).toBeVisible()
      if (day === 5) await expect(page.getByText('soldada pelo Cobrador')).toBeVisible()
      await closeDay(page)
      await expectPhotoInFrame(page)
      // Denying Frankie is correct, and makes a villain.
      if (day === 3) {
        await expect(page.getByText('LUZES ESTRANHAS ASSUSTAM A VILA OPERÁRIA')).toBeVisible()
        await expect(page.getByText('VULTO COM FAROL NO ROSTO')).toBeVisible()
      }
    }

    await expect(page.getByText('26 de 26')).toBeVisible()
    await expect(page.getByText('5 de 5')).toBeVisible()
    // The manual alone never wins the city, nor loses it.
    await expect(page.getByText('Dividida')).toBeVisible()
    await expect(page.getByText('SEGURADORA NEGA PEDIDO DO PRÓPRIO DIRETOR')).toBeVisible()
    expect(pageErrors).toEqual([])
  })
}

test('sparing Frankie costs one error, and he comes back with a tip', async ({ page }) => {
  test.setTimeout(120_000)
  await startGame(page, 0.42)
  // And pay the boss, who is far above the limit.
  const spare = (claimant: string, ruling: Ruling): Ruling =>
    ['Frankie Reyes', 'Sr. Vance'].includes(claimant) ? { stamp: 'APROVADO' } : ruling

  const errors: number[] = []
  for (const day of [1, 2, 3, 4, 5]) {
    errors.push(await playDay(page, { day, override: spare }))
    if (day === 3) await page.getByRole('checkbox', { name: 'Seu seguro residencial' }).uncheck()
    await closeDay(page)
    if (day === 3) {
      await expect(page.getByText('MOTORISTA DA VILA OPERÁRIA VOLTA ÀS RUAS')).toBeVisible()
    }
    if (day === 4) {
      await expect(page.getByText('MOTORISTA FAZ CORRIDAS DE GRAÇA')).toBeVisible()
    }
  }

  expect(errors).toEqual([0, 0, 1, 0, 1])
  await expect(page.getByText('24 de 26')).toBeVisible()
  await expect(page.getByText('DIRETOR RECEBE $38.000')).toBeVisible()
  await expect(page.getByText('dormiu de casaco')).toBeVisible()
})

test('a day of wrong rulings ends in eviction, and the game can restart', async ({ page }) => {
  await startGame(page, 0.42)
  const alwaysWrong = (_claimant: string, ruling: Ruling): Ruling =>
    ruling.stamp === 'APROVADO' ? { stamp: 'NEGADO', clause: '1-A' } : { stamp: 'APROVADO' }

  expect(await playDay(page, { day: 1, override: alwaysWrong })).toBe(4)
  await expect(page.getByText('você será despejado')).toBeVisible()
  await closeDay(page)
  await expect(page.getByRole('heading', { name: 'ORDEM DE DESPEJO' })).toBeVisible()

  await page.getByRole('button', { name: 'RECOMEÇAR' }).click()
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 1' })).toBeVisible()
})

test('the stage keeps 16:9 without scrolling in any window', async ({ page }) => {
  await startGame(page, 0.42)
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()

  for (const viewport of [
    { width: 1920, height: 1080 },
    { width: 1280, height: 720 },
    { width: 1024, height: 768 },
    { width: 1600, height: 600 },
  ]) {
    await page.setViewportSize(viewport)
    const { stage, scroll } = await page.evaluate(() => {
      const box = document.querySelector('#root > div > div')!.getBoundingClientRect()
      const { scrollWidth, scrollHeight } = document.documentElement
      return {
        stage: { width: box.width, height: box.height },
        scroll: { width: scrollWidth, height: scrollHeight },
      }
    })
    expect(stage.width / stage.height).toBeCloseTo(16 / 9, 2)
    expect(stage.width).toBeLessThanOrEqual(viewport.width + 1)
    expect(stage.height).toBeLessThanOrEqual(viewport.height + 1)
    expect(scroll).toEqual(viewport)
  }
})

test('the desk stays still while papers and stamps are used', async ({ page }) => {
  await startGame(page, 0.42)
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  await openStamps(page)
  const dock = page.getByRole('group', { name: 'Carimbos' })
  const before = await dock.getByRole('button').first().boundingBox()

  for (let client = 0; client < 3; client++) {
    await stampForm(page, await inspectClient(page, 1))
    await openStamps(page)
    expect(await dock.getByRole('button').first().boundingBox()).toEqual(before)
    await callNext(page)
  }
})
