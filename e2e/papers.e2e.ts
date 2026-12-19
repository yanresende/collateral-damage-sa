import { expect, test, type Locator, type Page } from '@playwright/test'
import { closeDay, inspectClient, playDay, stampForm, startGame, openBooth } from './inspector.ts'

const paper = (page: Page, text: string) => page.getByRole('article').filter({ hasText: text })

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox()
  if (!box) throw new Error('Not on screen')
  return box
}

/** Drags from a spot of the element, in fractions of its size, to a window position. */
async function drag(page: Page, from: Locator, to: { x: number; y: number }, at = 0.5) {
  const { x, y, width, height } = await boxOf(from)
  await page.mouse.move(x + width * at, y + height * at)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 10 })
}

test('a paper carries its text, and never leaves the desk', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  await page.getByRole('button', { name: 'Formulário do cliente' }).click()
  const form = paper(page, 'FORMULÁRIO DE SINISTRO')
  const title = form.getByRole('heading')
  await form.click({ trial: true })
  const formBefore = await boxOf(form)
  const titleBefore = await boxOf(title)

  await drag(page, form, { x: 800, y: 600 })
  await page.mouse.up()
  const formAfter = await boxOf(form)
  const titleAfter = await boxOf(title)
  expect(formAfter.x - formBefore.x).toBeGreaterThan(200)
  expect(titleAfter.x - formAfter.x).toBeCloseTo(titleBefore.x - formBefore.x, 0)
  expect(titleAfter.y - formAfter.y).toBeCloseTo(titleBefore.y - formBefore.y, 0)

  // Out of the way of the note from home, which has no place on the counter.
  await page.getByRole('button', { name: 'Formulário do cliente' }).click()
  const note = paper(page, 'BILHETE DE CASA')
  await drag(page, note, { x: 5, y: 5 }, 0.3)
  await page.mouse.up()
  // 408 and 447 of the 1920x1080 design; the note is askew, so its corners stick out a little.
  const corner = await boxOf(note)
  expect(Math.abs(corner.x - 272)).toBeLessThan(5)
  expect(Math.abs(corner.y - 298)).toBeLessThan(5)
})

test('the manual tells to check what the client says against the form', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  const manual = paper(page, 'Manual de Cláusulas')
  await manual.getByRole('button', { name: '0-A', exact: true }).click()
  await expect(manual).toContainText('Conferência da fala')
  await expect(manual).toContainText('INSPECIONAR')
})

test('the manual is dropped back in its place, and pulled out again', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  const place = page.getByRole('button', { name: 'Manual', exact: true })
  const manual = paper(page, 'Manual de Cláusulas')
  await expect(place).toHaveAttribute('aria-pressed', 'true')

  // Waits for it to land on the desk.
  await manual.click({ trial: true })
  await drag(page, manual, { x: 225, y: 560 }, 0.2)
  await page.mouse.up()
  await expect(manual).toBeHidden()
  await expect(place).toHaveAttribute('aria-pressed', 'false')

  await drag(page, place, { x: 800, y: 480 })
  await expect(manual).toBeVisible()
  await page.mouse.up()
  await expect(place).toHaveAttribute('aria-pressed', 'true')

  // A click on the empty place puts it away too.
  await place.click()
  await expect(manual).toBeHidden()
})

test('the photo is pulled from the tray and put back', async ({ page }) => {
  await startGame(page, 0.42)
  await playDay(page, { day: 1 })
  await closeDay(page)
  await openBooth(page)
  const tray = page.getByRole('button', { name: 'Foto do cliente' })
  const photo = paper(page, 'Polaroid')
  await expect(photo).toBeHidden()

  // Waits for the papers to slide into the tray.
  await tray.click({ trial: true })
  // One gesture: the photo follows the pointer as soon as it leaves the tray.
  await drag(page, tray, { x: 800, y: 480 })
  await expect(photo).toBeVisible()
  const held = await boxOf(photo)
  expect(Math.abs(held.x + held.width / 2 - 800)).toBeLessThan(10)
  await page.mouse.up()
  await expect(tray).toHaveAttribute('aria-pressed', 'true')

  // Dropped near the edge, it slides off the tools.
  await drag(page, photo, { x: 300, y: 480 }, 0.6)
  await page.mouse.up()
  await expect.poll(async () => Math.round((await boxOf(photo)).x)).toBe(272)

  await drag(page, photo, { x: 130, y: 400 })
  await page.mouse.up()
  await expect(photo).toBeHidden()
  await expect(tray).toHaveAttribute('aria-pressed', 'false')
})

test('a denial can be cancelled, and a stamp dropped off the form does nothing', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)
  const tab = page.getByRole('button', { name: 'CARIMBOS' })
  const stamps = page.getByRole('group', { name: 'Carimbos' })
  const denied = page.getByRole('button', { name: 'NEGADO', exact: true })
  const target = page.getByRole('button', { name: 'Carimbar o formulário' })

  await tab.click()
  await expect(denied).toBeDisabled()
  await page.getByRole('button', { name: 'Formulário do cliente' }).click()
  await drag(page, denied, { x: 1000, y: 650 })
  await expect(target).toBeVisible()
  await page.mouse.up()
  await expect(target).toBeHidden()
  await expect(page.getByRole('dialog')).toBeHidden()

  await denied.click()
  await target.click()
  await expect(stamps).toBeHidden()
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click()
  await expect(denied).toBeEnabled()

  // The drawer closes by its own frame.
  await tab.click({ position: { x: 5, y: 60 } })
  await expect(stamps).toBeHidden()
})

test('the catalog turns its pages, and the map lists the pins of each district', async ({ page }) => {
  await startGame(page, 0.42)
  for (const day of [1, 2]) {
    await playDay(page, { day })
    await closeDay(page)
  }
  await openBooth(page)

  await page.getByRole('button', { name: 'Catálogo', exact: true }).click()
  const catalog = paper(page, 'CATÁLOGO DE SUPERS')
  await expect(catalog).toContainText('Capitão Cometa')
  await catalog.getByRole('button', { name: 'Próxima página' }).click()
  await expect(catalog).toContainText('Mecha-Doom')
  await expect(catalog).not.toContainText('Capitão Cometa')
  await page.getByRole('button', { name: 'Catálogo', exact: true }).click()

  await page.getByRole('button', { name: 'Mapa', exact: true }).click()
  const map = paper(page, 'Mapa de Incidentes')
  const districts = map.getByRole('button')
  await expect(districts).toHaveCount(4)
  for (const district of await districts.all()) {
    await district.click()
    const label = (await district.getAttribute('aria-label')) ?? ''
    await expect(map.getByRole('listitem')).toHaveCount(Number(label.match(/\d+/)?.[0]))
  }
})

test('the magnifier follows the pointer over the photo, and only there', async ({ page }) => {
  await startGame(page, 0.42)
  await playDay(page, { day: 1 })
  await closeDay(page)
  await openBooth(page)
  await page.getByRole('button', { name: 'Foto do cliente' }).click()
  const photo = paper(page, 'Polaroid')
  await photo.click({ trial: true })
  const { x, y, width } = await boxOf(photo)
  const lens = page.locator('#lens-layer img')

  await page.mouse.move(x + width * 0.4, y + width * 0.4)
  await expect(lens).toBeHidden()
  await page.getByRole('button', { name: 'Lupa', exact: true }).click()
  await page.mouse.move(x + width * 0.4, y + width * 0.4)
  await expect(lens).toBeVisible()
  const before = await boxOf(lens)
  await page.mouse.move(x + width * 0.4 + 40, y + width * 0.4 + 20)
  const after = await boxOf(lens)
  expect(after.x - before.x).toBeCloseTo(40, 0)
  expect(after.y - before.y).toBeCloseTo(20, 0)

  await page.mouse.move(x + width + 200, y + 300)
  await expect(lens).toBeHidden()
})

test('the form is pulled from the tray, stamped, and given back before the next client', async ({
  page,
}) => {
  await startGame(page, 0.42)
  await openBooth(page)
  const tray = page.getByRole('button', { name: 'Formulário do cliente' })
  const form = paper(page, 'FORMULÁRIO DE SINISTRO')
  const name = page.getByRole('region', { name: 'Diálogo' }).getByRole('heading')
  const firstName = await name.innerText()
  await expect(form).toBeHidden()

  await tray.click({ trial: true })
  await drag(page, tray, { x: 600, y: 480 })
  await page.mouse.up()
  await expect(form).toContainText(firstName)

  // Giving it back with no stamp sends nobody away.
  await drag(page, form, { x: 130, y: 400 }, 0.8)
  await page.mouse.up()
  await expect(form).toBeHidden()
  await expect(page.getByRole('button', { name: 'Interfone' })).toBeDisabled()

  await stampForm(page, await inspectClient(page, 1))
  await expect(page.getByText('DEVOLVA')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Interfone' })).toBeDisabled()
  await drag(page, form, { x: 130, y: 400 }, 0.8)
  await page.mouse.up()
  await expect(form).toBeHidden()

  await page.getByRole('button', { name: 'Próximo' }).click()
  await expect(name).not.toHaveText(firstName)
  await expect(tray).toHaveAttribute('aria-pressed', 'false')
})
