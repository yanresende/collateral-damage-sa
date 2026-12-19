import { expect, test, type Page } from '@playwright/test'
import { inspectClient, playDay, stampForm, startGame, openBooth } from './inspector.ts'

/** Length in seconds of each sound file, to tell them apart when they play. */
const LENGTHS = {
  theme: 42.71,
  'closing-theme': 168.84,
  ambience: 18.5,
  stamp: 0.29,
  intercom: 0.31,
  click: 0.21,
}

declare global {
  interface Window {
    playedLengths: number[]
  }
}

async function recordSounds(page: Page) {
  await page.addInitScript(() => {
    window.playedLengths = []
    const { start } = AudioBufferSourceNode.prototype
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer && this.buffer.length > 1) window.playedLengths.push(this.buffer.duration)
      return start.apply(this, args)
    }
  })
}

const expectPlayed = (page: Page, sound: keyof typeof LENGTHS) =>
  expect
    .poll(() =>
      page.evaluate(
        (length) => window.playedLengths.some((played) => Math.abs(played - length) < 0.01),
        LENGTHS[sound],
      ),
    )
    .toBe(true)

test('plays the theme, the office ambience and the stamp', async ({ page }) => {
  await recordSounds(page)
  await startGame(page, 0.42)
  await expectPlayed(page, 'click')
  await expectPlayed(page, 'theme')

  await openBooth(page)
  await expectPlayed(page, 'intercom')
  await expectPlayed(page, 'ambience')

  await stampForm(page, await inspectClient(page, 1))
  await expectPlayed(page, 'stamp')
})

test('changes the song when the day closes', async ({ page }) => {
  await recordSounds(page)
  await startGame(page, 0.42)
  await playDay(page, { day: 1 })
  await expectPlayed(page, 'closing-theme')
})

test('sets the volumes by keyboard and by mouse, and remembers them', async ({ page }) => {
  await page.goto('/')
  const music = page.getByRole('slider', { name: 'Música' })
  const effects = page.getByRole('slider', { name: 'Efeitos' })
  const muteTag = page.getByText('SOM DESLIGADO')

  // 12 segments: the arrows walk one at a time, and stop at the ends.
  await expect(music).toHaveAttribute('aria-valuenow', '50')
  await music.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(music).toHaveAttribute('aria-valuenow', '42')
  for (let press = 0; press < 12; press++) await page.keyboard.press('ArrowRight')
  await expect(music).toHaveAttribute('aria-valuenow', '100')

  await music.locator('[data-segment="3"]').click()
  await expect(music).toHaveAttribute('aria-valuenow', '25')
  const first = effects.locator('[data-segment="1"]')
  await first.click()
  await expect(effects).toHaveAttribute('aria-valuenow', '8')
  await first.click()
  await expect(effects).toHaveAttribute('aria-valuenow', '0')

  await expect(muteTag).toBeHidden()
  await page.getByRole('button', { name: '[M] desligar o som' }).click()
  await expect(muteTag).toBeVisible()
  await page.reload()
  await expect(muteTag).toBeVisible()
  await expect(music).toHaveAttribute('aria-valuenow', '25')
  await expect(effects).toHaveAttribute('aria-valuenow', '0')
  await page.keyboard.press('m')
  await expect(page.getByRole('button', { name: '[M] desligar o som' })).toBeVisible()
  await expect(muteTag).toBeHidden()
})
