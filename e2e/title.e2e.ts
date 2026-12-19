import { expect, test } from '@playwright/test'

test('the title menu works by keyboard and by mouse, with and without a saved game', async ({ page }) => {
  await page.goto('/')
  const continueButton = page.getByRole('button', { name: 'CONTINUAR' })
  const newGame = page.getByRole('button', { name: 'NOVO JOGO' })
  const calendarButton = page.getByRole('button', { name: 'CALENDÁRIO' })
  const calendar = page.getByRole('dialog', { name: 'Calendário' })

  // Nothing saved: CONTINUAR is off, and the arrows skip it.
  await expect(continueButton).toBeDisabled()
  await expect(continueButton).toContainText('sem save')
  await expect(newGame).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(calendarButton).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('slider', { name: 'Música' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('slider', { name: 'Efeitos' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(newGame).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(calendarButton).toBeFocused()

  // The calendar gives the focus back to its button.
  await page.keyboard.press('Enter')
  await expect(calendar).toBeVisible()
  await calendar.getByRole('button', { name: 'FECHAR' }).click()
  await expect(calendarButton).toBeFocused()

  // A click on the scenery does not lose the choice.
  await page.keyboard.press('ArrowUp')
  await page.mouse.click(900, 60)
  await expect(newGame).not.toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 1' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('button', { name: 'CONTINUAR DIA 1' })).toBeFocused()
  await newGame.hover()
  await expect(newGame).toBeFocused()

  // Pressed, it goes down 6 px of the 1920 design: 4 px in this window.
  const top = (await newGame.boundingBox())!.y
  await page.mouse.down()
  expect((await newGame.boundingBox())!.y - top).toBeCloseTo(4, 1)
  await page.mouse.up()

  // Erasing asks first, and the safe answer has the focus.
  await expect(page.getByText('apaga a partida do dia 1')).toBeVisible()
  await expect(page.getByRole('button', { name: 'VOLTAR' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(newGame).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 1' })).toBeVisible()
})

test('the title art moves, and stands still for who asks for less motion', async ({ page }) => {
  // Only the art and the sign: the menu has no animation of its own.
  const countMoving = () =>
    page.evaluate(() => document.getAnimations().filter(({ playState }) => playState === 'running').length)
  const rain = page.locator('[data-rain]')
  const stillRain = page.locator('[data-layer="chuva"]')

  await page.goto('/')
  await expect(rain).toBeVisible()
  await expect(stillRain).toBeHidden()
  // Ten layers, two of them doubled, the two ways of the rain and the sign.
  expect(await countMoving()).toBe(15)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(rain).toBeHidden()
  await expect(stillRain).toBeVisible()
  await expect(page.locator('[data-layer="heroi"]')).toBeInViewport({ ratio: 1 })
  expect(await countMoving()).toBe(0)
})
