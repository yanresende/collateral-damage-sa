import { expect, test, type Page } from '@playwright/test'
import { inspectClient, stampForm, startGame } from './inspector.ts'

/** Length in seconds of each sound file, to tell them apart when they play. */
const LENGTHS = { theme: 21.82, ambience: 12, stamp: 0.36, intercom: 0.62, click: 0.05 }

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

  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  await expectPlayed(page, 'intercom')
  await expectPlayed(page, 'ambience')

  await stampForm(page, await inspectClient(page, 1))
  await expectPlayed(page, 'stamp')
})

test('remembers the sound settings', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Música').fill('20')
  await page.getByRole('button', { name: 'Desligar o som (M)' }).click()
  await page.reload()
  await expect(page.getByLabel('Música')).toHaveValue('20')
  await expect(page.getByRole('button', { name: 'Ligar o som (M)', exact: true })).toBeVisible()
  await page.keyboard.press('m')
  await expect(page.getByRole('button', { name: 'Desligar o som (M)' })).toBeVisible()
})
