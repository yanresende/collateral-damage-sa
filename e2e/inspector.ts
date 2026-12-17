import { expect, type Locator, type Page } from '@playwright/test'
import days from '../src/data/days.json' with { type: 'json' }
import caseTemplates from '../src/data/caseTemplates.json' with { type: 'json' }
import fixedCases from '../src/data/fixedCases.json' with { type: 'json' }
import heroes from '../src/data/heroes.json' with { type: 'json' }
import type { ClaimCase, SuperTemplate } from '../src/types/game.ts'

export interface Ruling {
  stamp: 'APROVADO' | 'NEGADO' | 'FRAUDE'
  /** Clause to cite when denying. */
  clause?: string
}

/** Fixes the run seed, which the title screen draws with Math.random. */
export async function startGame(page: Page, random: number) {
  await page.addInitScript((value) => {
    Math.random = () => value
  }, random)
  await page.goto('/')
  await page.getByRole('button', { name: 'COMEÇAR' }).click()
}

/**
 * Photo details a careful player would accept as this super's work. Reading prose is the one
 * thing the inspector cannot do, so it looks the meaning up in the content files.
 */
function getGenuineDetails(superName: string): string[] {
  const claimed = heroes.find(({ name }) => name === superName)
  if (!claimed) throw new Error(`Unknown super: ${superName}`)
  const signatureIds = claimed.visualSignatures.map(({ id }) => id)
  const templates = caseTemplates.superTemplates as Record<string, SuperTemplate>

  return [
    ...Object.values(templates[claimed.id].signatureEvidence).map(({ description }) => description),
    ...(fixedCases as ClaimCase[])
      .flatMap(({ polaroid }) => polaroid?.hotspots ?? [])
      .filter(({ matchesSignatureId }) => signatureIds.includes(matchesSignatureId ?? ''))
      .map(({ description }) => description),
  ]
}

async function ensureOpen(page: Page, tool: string) {
  const button = page.getByRole('button', { name: tool, exact: true })
  if ((await button.getAttribute('aria-pressed')) === 'false') await button.click()
}

/** Puts a tool or the photo away, so it does not cover the form. */
async function ensureClosed(page: Page, tool: string) {
  const button = page.getByRole('button', { name: tool, exact: true })
  if ((await button.getAttribute('aria-pressed')) === 'true') await button.click()
}

const getForm = (page: Page): Locator =>
  page.getByRole('article').filter({ hasText: 'FORMULÁRIO DE SINISTRO' })

async function readForm(page: Page) {
  const form = getForm(page)
  const read = (label: string) =>
    form
      .locator('dl > div, dl > div > div')
      .filter({ has: page.getByText(label, { exact: true }) })
      .last()
      .locator('dd')
      .innerText()

  return {
    claimant: await read('Segurado'),
    amount: Number((await read('Valor pedido')).replace(/\D/g, '')),
    when: await read('Data e hora'),
    place: await read('Local'),
    superName: await read('Causador do dano'),
    signature: (await form.locator('footer p').first().innerText()).trim(),
  }
}

async function readPhotoDetails(page: Page): Promise<string[]> {
  await ensureOpen(page, 'Lupa')
  await ensureOpen(page, 'Foto do cliente')
  const photo = page.getByRole('article').filter({ hasText: 'Polaroid' })
  const details: string[] = []
  for (const spot of await photo.getByRole('button', { name: 'Examinar detalhe' }).all()) {
    await spot.focus()
    details.push(await photo.locator('p').innerText())
  }
  expect(details.length).toBeGreaterThan(0)
  await ensureClosed(page, 'Foto do cliente')
  return details
}

async function isOnMap(page: Page, form: Awaited<ReturnType<typeof readForm>>) {
  await ensureOpen(page, 'Mapa')
  const separator = form.place.indexOf(', ')
  const district = form.place.slice(0, separator)
  const address = form.place.slice(separator + 2)
  // Through the keyboard, since other papers may cover the map.
  const map = page.getByRole('article').filter({ hasText: 'Mapa de Incidentes' })
  await map.getByRole('button', { name: district }).press('Enter')
  const record = map
    .getByRole('listitem')
    .filter({ hasText: form.when })
    .filter({ hasText: form.superName })
    .filter({ hasText: address })
  const isRecorded = (await record.count()) > 0
  await ensureClosed(page, 'Mapa')
  return isRecorded
}

/** Rules on the current client using only the papers on the desk, like a player would. */
export async function inspectClient(page: Page, day: number): Promise<Ruling> {
  await ensureOpen(page, 'Formulário do cliente')
  const form = await readForm(page)

  if (day >= 2) {
    const genuine = getGenuineDetails(form.superName)
    const details = await readPhotoDetails(page)
    if (details.some((detail) => !genuine.includes(detail))) return { stamp: 'FRAUDE' }
  }
  if (day >= 3 && !(await isOnMap(page, form))) return { stamp: 'FRAUDE' }
  if (form.signature === '') return { stamp: 'NEGADO', clause: '1-A' }
  if (form.amount > 20_000) return { stamp: 'NEGADO', clause: '1-B' }
  if (day >= 3 && form.superName === 'Capitão Cometa' && form.amount < 15_000) {
    return { stamp: 'NEGADO', clause: '4-B' }
  }
  // The team comes from the content files, like the meaning of the photo details.
  const isSyndicate = heroes.some(
    ({ name, affiliation }) => name === form.superName && affiliation === 'syndicate',
  )
  if (day >= 4 && isSyndicate) return { stamp: 'NEGADO', clause: '5-A' }
  return { stamp: 'APROVADO' }
}

export async function openStamps(page: Page) {
  const tab = page.getByRole('button', { name: 'CARIMBOS' })
  if ((await tab.getAttribute('aria-expanded')) === 'false') await tab.click()
}

/** Drags the stamp onto the form, as a player would with the mouse. */
export async function stampForm(page: Page, { stamp, clause }: Ruling) {
  const form = getForm(page)
  await openStamps(page)
  const stampButton = page.getByRole('button', { name: stamp, exact: true })
  // A trial click waits for both to stop moving: the form slides in, the stamp springs back.
  await form.click({ trial: true })
  await stampButton.click({ trial: true })
  const source = await stampButton.boundingBox()
  const target = await form.boundingBox()
  if (!source || !target) throw new Error('Stamp or form is not on screen')

  await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2)
  await page.mouse.down()
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 8 })
  await page.mouse.up()

  if (stamp === 'NEGADO') {
    await page
      .getByRole('dialog', { name: 'Escolher cláusula violada' })
      .getByRole('button', { name: clause })
      .click()
  }
  const imprint = clause ? `${stamp} ${clause}` : stamp
  await expect(page.getByRole('paragraph').filter({ hasText: imprint }).last()).toBeVisible()
}

/** Gives the papers back, which is what lets the next client in. */
export async function callNext(page: Page) {
  await expect(page.getByRole('button', { name: 'Interfone' })).toBeDisabled()
  if (await page.getByRole('button', { name: 'Foto do cliente' }).count()) {
    await ensureClosed(page, 'Foto do cliente')
  }
  await ensureClosed(page, 'Formulário do cliente')
  await page.getByRole('button', { name: /^(Próximo|Encerrar)$/ }).click()
}

interface DayOptions {
  day: number
  /** Replaces the inspector's ruling for some clients. */
  override?: (claimant: string, ruling: Ruling) => Ruling
}

/** Plays from the newspaper to the closing screen. Returns how many technical errors were made. */
export async function playDay(page: Page, { day, override }: DayOptions): Promise<number> {
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()

  let errors = 0
  const { fixedCasePositions, proceduralSlots } = days[day - 1]
  const clientCount = fixedCasePositions.length + proceduralSlots.length
  for (let client = 1; client <= clientCount; client++) {
    const claimant = await page.getByRole('region', { name: 'Diálogo' }).getByRole('heading').innerText()
    await ensureOpen(page, 'Formulário do cliente')
    await expect(getForm(page)).toContainText(claimant)

    const ruling = await inspectClient(page, day)
    await stampForm(page, override?.(claimant, ruling) ?? ruling)
    if (await page.getByRole('alert').isVisible()) errors++
    await callNext(page)
  }

  await expect(page.getByRole('heading', { name: `FECHAMENTO DO DIA ${day}` })).toBeVisible()
  return errors
}

/** Pays the bills. Stops at the shop, or at the ending. */
export async function payBills(page: Page) {
  await page.getByRole('button', { name: 'FECHAR O DIA' }).click()
}

/** Pays the bills and goes on to the next newspaper, buying nothing. */
export async function closeDay(page: Page) {
  await payBills(page)
  const shop = page.getByRole('heading', { name: 'MATERIAL DE ESCRITÓRIO' })
  const ending = page.getByRole('heading', { name: /AVALIAÇÃO DE EXPERIÊNCIA|ORDEM DE DESPEJO/ })
  await expect(shop.or(ending)).toBeVisible()
  if (await shop.isVisible()) await page.getByRole('button', { name: 'PRÓXIMO DIA' }).click()
}
