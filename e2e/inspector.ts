import { expect, type Locator, type Page } from '@playwright/test'
import caseTemplates from '../src/data/caseTemplates.json' with { type: 'json' }
import deskNotes from '../src/data/deskNotes.json' with { type: 'json' }
import fixedCases from '../src/data/fixedCases.json' with { type: 'json' }
import heroes from '../src/data/heroes.json' with { type: 'json' }
import type { ClaimCase, SuperTemplate } from '../src/types/game.ts'

export interface Ruling {
  stamp: 'APROVADO' | 'NEGADO' | 'FRAUDE' | 'ACORDO'
  /** Clause to cite when denying. */
  clause?: string
  /** Percentage to pick when offering a partial settlement. */
  rate?: '30%' | '40%' | '50%'
}

declare global {
  interface Window {
    /** Only on pages opened by `startGame`. */
    passSeconds: (seconds: number) => void
  }
}

/** The clock of the shift ticks once a second. Here, it only does when the test says so. */
async function holdClock(page: Page) {
  await page.addInitScript(() => {
    const ticks = new Map<number, () => void>()
    const { setInterval, clearInterval } = window
    window.setInterval = ((handler: () => void, delay?: number) => {
      const id = setInterval(delay === 1000 ? () => {} : handler, delay)
      if (delay === 1000) ticks.set(id, handler)
      return id
    }) as typeof window.setInterval
    window.clearInterval = (id) => {
      ticks.delete(Number(id))
      clearInterval(id)
    }
    window.passSeconds = (seconds) => {
      for (let i = 0; i < seconds; i++) for (const tick of [...ticks.values()]) tick()
    }
  })
}

/** Real seconds on the clock of the shift, without waiting for them. */
export const passSeconds = (page: Page, seconds: number) =>
  page.evaluate((count) => window.passSeconds(count), seconds)

/** Fixes the run seed, which the title screen draws with Math.random. */
export async function startGame(page: Page, random: number) {
  await page.addInitScript((value) => {
    Math.random = () => value
  }, random)
  await holdClock(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'NOVO JOGO' }).click()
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

export const getForm = (page: Page): Locator =>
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
    policyNumber: (await read('Apólice')).trim(),
    amount: Number((await read('Valor pedido')).replace(/\D/g, '')),
    when: await read('Data e hora'),
    place: await read('Local'),
    superName: await read('Causador do dano'),
    signature: (await form.locator('footer p').first().innerText()).trim(),
    activity: (await form.getByText('Atividade na hora', { exact: true }).count()) ? await read('Atividade na hora') : null,
    policeReport: (await form.getByText('B.O. Delegacia', { exact: true }).count()) ? await read('B.O. Delegacia') : null,
    absurdFlag: (await form.getByText('Obs. fila', { exact: true }).count()) ? await read('Obs. fila') : null,
    idCardName: (await form.getByRole('complementary', { name: 'Carteira de Identidade' }).count())
      ? (await form.getByRole('complementary', { name: 'Carteira de Identidade' }).locator('p').nth(2).innerText()).trim()
      : null,
    declared: await form.getByRole('complementary', { name: 'Apólice grampeada' }).getByRole('listitem').allInnerTexts(),
  }
}

/** Market price ceiling for a photographed subject caption (Seção 11-A). */
function getPriceLimit(caption: string): number | null {
  const subject = [...caseTemplates.subjects, ...caseTemplates.villains.subjects].find(
    (entry) => entry.caption === caption,
  )
  return subject?.maxAmount ?? null
}

/** Whether an activity is a crime: like the photo details, the meaning comes from the content files. */
function isCrime(activity: string): boolean {
  const known = [
    ...caseTemplates.villains.activities,
    ...(fixedCases as ClaimCase[]).flatMap(({ form }) =>
      form.villainPolicy ? [{ text: form.villainPolicy.activity, isCrime: form.villainPolicy.isCrime }] : [],
    ),
  ].find(({ text }) => text === activity)
  if (!known) throw new Error(`Unknown activity: ${activity}`)
  return known.isCrime
}

/** The caption of the photo, and what the lens says about each detail. */
async function readPhoto(page: Page, day: number): Promise<{ caption: string; details: string[] }> {
  await ensureOpen(page, 'Lupa')
  if (day >= 12) {
    const uv = page.getByRole('button', { name: 'Luz UV' })
    if ((await uv.getAttribute('aria-pressed')) === 'false') await uv.click()
  }
  await ensureOpen(page, 'Foto do cliente')
  const photo = page.getByRole('article').filter({ hasText: 'Polaroid' })
  const caption = (await photo.locator('p').innerText()).trim()
  const details: string[] = []
  for (const spot of await photo.getByRole('button', { name: 'Examinar detalhe' }).all()) {
    await spot.focus()
    details.push(await photo.locator('p').innerText())
  }
  expect(details.length).toBeGreaterThan(0)
  await ensureClosed(page, 'Foto do cliente')
  return { caption, details }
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
    .filter({ hasText: address })
  const isRecorded = (await record.count()) > 0
  await ensureClosed(page, 'Mapa')
  return isRecorded
}

async function isPoliceReportValid(page: Page): Promise<boolean> {
  await ensureOpen(page, 'Telefone')
  const phone = page.getByRole('article', { name: 'Telefone Interno' })
  await phone.getByRole('button', { name: 'LIGAR PARA A DELEGACIA' }).click()
  const status = phone.getByRole('status')
  await expect(status).toBeVisible({ timeout: 5_000 })
  const isConfirmed = (await status.innerText()).includes('B.O. CONFIRMADO')
  await ensureClosed(page, 'Telefone')
  return isConfirmed
}

async function isInArchive(page: Page, policyNumber: string): Promise<boolean> {
  await ensureOpen(page, 'Arquivo')
  const archive = page.getByRole('article', { name: 'Arquivo de Sinistros' })
  const isDuplicate = (await archive.getByRole('listitem').filter({ hasText: policyNumber }).count()) > 0
  await ensureClosed(page, 'Arquivo')
  return isDuplicate
}

/** What the TV bulletin of the day changed, read from the boss's note. */
export interface BulletinChange {
  suspendedSuper?: string
  isLaserCovered?: boolean
  limit?: number
  warzoneDistrict?: string
}

/** Reads the note of a bulletin that just aired, and puts it away. Null if none. */
export async function readBulletin(page: Page): Promise<BulletinChange | null> {
  const note = page.getByRole('article', { name: 'PLANTÃO NA TV' })
  if (!(await note.isVisible())) return null
  const text = await note.innerText()
  await note.getByRole('button', { name: 'Guardar o bilhete' }).click()
  const suspended = text.match(/pedido contra o (.+?) é NEGADO pela cláusula P-1/)
  const limit = text.match(/a 1-B cobre só até \$([\d.]+)/)
  const warzone = text.match(/a Seção 13-A vale para a (.+?) \(/)
  return {
    suspendedSuper: suspended?.[1],
    isLaserCovered: text.includes('a 4-B não vale'),
    limit: limit ? Number(limit[1].replace('.', '')) : undefined,
    warzoneDistrict: warzone?.[1],
  }
}

/** Rules on the current client using only the papers on the desk, like a player would. */
export async function inspectClient(
  page: Page,
  day: number,
  bulletin: BulletinChange | null = null,
): Promise<Ruling> {
  await ensureOpen(page, 'Formulário do cliente')
  const form = await readForm(page)

  let caption = ''
  let isOtherSuper = false
  if (day >= 2) {
    const genuine = getGenuineDetails(form.superName)
    const photo = await readPhoto(page, day)
    caption = photo.caption
    const others = heroes.flatMap(({ name }) => getGenuineDetails(name))
    if (photo.details.some((detail) => !others.includes(detail))) return { stamp: 'FRAUDE' }
    isOtherSuper = photo.details.some((detail) => !genuine.includes(detail))
  }
  // The Voltagem acts without a record: his real damage off the map is denied, not fraud.
  const isUnrecorded = day >= 3 && !(await isOnMap(page, form))
  const isVoltageOffRecord = isUnrecorded && day >= 11 && form.superName === 'Voltagem' && !isOtherSuper
  if (isUnrecorded && !isVoltageOffRecord) return { stamp: 'FRAUDE' }
  if (day >= 13 && form.policeReport && !(await isPoliceReportValid(page))) return { stamp: 'FRAUDE' }
  if (day >= 15 && form.idCardName && form.idCardName !== form.claimant) return { stamp: 'FRAUDE' }
  if (day >= 17 && form.amount <= 20_000) {
    const maxPrice = getPriceLimit(caption)
    if (maxPrice !== null && form.amount > maxPrice) return { stamp: 'FRAUDE' }
  }
  if (day >= 19 && (await isInArchive(page, form.policyNumber))) return { stamp: 'FRAUDE' }
  if (isVoltageOffRecord) return { stamp: 'NEGADO', clause: '3-B' }
  if (isOtherSuper) return { stamp: 'NEGADO', clause: '2-A' }
  if (form.signature === '') return { stamp: 'NEGADO', clause: '1-A' }
  if (form.amount > (bulletin?.limit ?? 20_000)) return { stamp: 'NEGADO', clause: '1-B' }
  const isLaserExcluded = day >= 3 && !bulletin?.isLaserCovered
  if (isLaserExcluded && form.superName === 'Capitão Cometa' && form.amount < 15_000) {
    return { stamp: 'NEGADO', clause: '4-B' }
  }
  // The team comes from the content files, like the meaning of the photo details.
  const isSyndicate = heroes.some(
    ({ name, affiliation }) => name === form.superName && affiliation === 'syndicate',
  )
  if (day >= 4 && isSyndicate) return { stamp: 'NEGADO', clause: '5-A' }
  if (form.superName === bulletin?.suspendedSuper) return { stamp: 'NEGADO', clause: 'P-1' }
  if (day >= 7 && form.activity !== null) {
    const isDeclared = form.declared.some((item) => item.replace(/^•\s*/, '') === caption)
    if (isCrime(form.activity) || !isDeclared) return { stamp: 'NEGADO', clause: '6-A' }
  }
  if (day >= 12 && form.superName === 'Dama Espectral') return { stamp: 'NEGADO', clause: '8-A' }
  if (day >= 21) {
    const warzone = bulletin?.warzoneDistrict ?? 'Zona Portuária'
    if (form.place.startsWith(`${warzone}, `)) return { stamp: 'NEGADO', clause: '13-A' }
  }
  if (day >= 22 && form.superName === 'Cronos' && form.amount < 10_000) {
    return { stamp: 'NEGADO', clause: '14-A' }
  }
  if (day === 26 && form.absurdFlag) return { stamp: 'NEGADO', clause: '15-A' }
  if (day >= 10 && form.amount > 12_000) return { stamp: 'ACORDO', rate: '40%' }
  return { stamp: 'APROVADO' }
}

/** The field of the form a line of the client disagrees with, if any. */
export function findSlip(text: string, form: Awaited<ReturnType<typeof readForm>>): string | null {
  const money = text.match(/\$([\d.]+\d)/)
  if (money) return Number(money[1].replace(/\D/g, '')) === form.amount ? null : 'form:amount'
  const when = text.match(/\d\d[:/]\d\d/)
  if (when) return form.when.includes(when[0]) ? null : 'form:when'
  const named = (names: string[]) => names.find((name) => text.includes(name.replace(/^O /, '')))
  const place =
    named(caseTemplates.locations.map(({ address }) => address)) ??
    named(caseTemplates.locations.map(({ district }) => district))
  if (place) return form.place.includes(place) ? null : 'form:place'
  const superName = named(heroes.map(({ name }) => name))
  if (!superName) throw new Error(`Unknown statement: ${text}`)
  return superName === form.superName ? null : 'form:super'
}

/** Points at two things with the inspection. They may be under other papers. */
export async function pointAt(page: Page, first: Locator, second: string) {
  await page.getByRole('button', { name: 'INSPECIONAR' }).click()
  await first.dispatchEvent('pointerdown')
  await page.locator(`[data-inspect="${second}"]`).first().dispatchEvent('pointerdown')
}

/** Listens to the client to the end, and points out what does not match the form. */
export async function contestSlips(page: Page) {
  const form = await readForm(page)
  await ensureOpen(page, 'Falas')
  const transcript = page.getByRole('article', { name: 'Transcrição das falas' })
  const bubble = page.getByRole('region', { name: 'Diálogo' }).locator('button:enabled')
  while ((await transcript.getAttribute('aria-busy')) === 'true') {
    await bubble.last().dispatchEvent('click')
  }
  for (const line of await transcript.locator('[data-inspect]').all()) {
    const field = findSlip(await line.innerText(), form)
    if (!field) continue
    await pointAt(page, line, field)
    await expect(page.getByText('DISCREPÂNCIA!')).toBeVisible()
    await expect(page.getByRole('button', { name: 'INSPECIONAR' })).toBeVisible()
    break
  }
  await ensureClosed(page, 'Falas')
}

export async function openStamps(page: Page) {
  const tab = page.getByRole('button', { name: 'CARIMBOS' })
  if ((await tab.getAttribute('aria-expanded')) === 'false') await tab.click()
}

/** Drags the stamp onto the form, as a player would with the mouse. */
export async function stampForm(page: Page, { stamp, clause, rate }: Ruling) {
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
      .getByRole('button', { name: new RegExp(`^${clause}\\b`) })
      .click()
  }
  if (stamp === 'ACORDO') {
    await page
      .getByRole('dialog', { name: 'Escolher porcentagem do acordo' })
      .getByRole('button', { name: rate ?? '40%' })
      .click()
  }
  const detail = clause ?? rate
  const imprint = detail ? `${stamp} ${detail}` : stamp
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

/** Opens the booth and calls the first client. */
export async function openBooth(page: Page) {
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  await page.getByRole('button', { name: 'Próximo' }).click()
}

/** At one client every 80 seconds, the shift of 8 minutes has 6. */
const SECONDS_PER_CLIENT = 80
export const CLIENTS_PER_DAY = 6

interface DayOptions {
  day: number
  /** Replaces the inspector's ruling for some clients. */
  override?: (claimant: string, ruling: Ruling) => Ruling
  /** What to do with an envelope on the desk. By default, it goes back. */
  keepsEnvelope?: boolean
  /** Whether to give Norma Reyes away on day 13. */
  callsPrecinct?: boolean
  /** Whether to sign the apology to the boss on day 6. */
  apologizes?: boolean
  /** Other notes to answer with the second button. */
  denies?: string[]
}

/** Answers the papers that landed on the desk, and puts them away. */
async function answerNotes(page: Page, today: number, denied: string[]) {
  // Some titles come back on another day.
  for (const { title, closeLabel, choice, caseId } of deskNotes.filter(({ day }) => day === today)) {
    const note = page.getByRole('article', { name: title, exact: true })
    if (!(await note.isVisible())) continue
    if (choice) {
      const answer = denied.includes(caseId) ? choice.denied : choice.approved
      await note.getByRole('button', { name: answer.label, exact: true }).click()
      await expect(note.getByText(answer.result)).toBeVisible()
    }
    await note.getByRole('button', { name: closeLabel }).click()
  }
}

/** Plays from the newspaper to the closing screen. Returns how many technical errors were made. */
export async function playDay(page: Page, { day, override, keepsEnvelope = false, callsPrecinct = false, apologizes = false, denies = [] }: DayOptions): Promise<number> {
  /** The notes answered with the second button. */
  const deniedNotes = [...(callsPrecinct ? ['day13-norma-note'] : []), ...(apologizes ? [] : ['day6-vance-apology']), ...denies]
  await openBooth(page)
  const envelope = page.getByRole('article', { name: 'ENVELOPE PARDO' })
  if (await envelope.isVisible()) {
    await envelope.getByRole('button', { name: keepsEnvelope ? 'GUARDAR NO BOLSO' : 'DEVOLVER' }).click()
    await envelope.getByRole('button', { name: 'Guardar o envelope' }).click()
  }

  let errors = 0
  // A bulletin counts from the client after the one at the booth when it aired.
  let bulletin: BulletinChange | null = null
  let aired: BulletinChange | null = null
  // The last visit of day 29 comes near the end, after the others.
  const clients = day === 29 ? CLIENTS_PER_DAY + 1 : CLIENTS_PER_DAY
  for (let client = 1; client <= clients; client++) {
    bulletin = aired
    await answerNotes(page, day, deniedNotes)
    const claimant = await page.getByRole('region', { name: 'Diálogo' }).getByRole('heading').innerText()
    const panicButton = page.getByRole('button', { name: 'BOTÃO DE PÂNICO — BAIXAR PERSIANA' })
    // On O Cobrador, the shutter would end the visit. On day 20 the glass is left open, to break.
    if (day === 29 && claimant !== 'Frankie Reyes' && (await panicButton.isVisible())) {
      await panicButton.click()
      await expect(page.getByRole('button', { name: 'PERSIANA DE AÇO BAIXADA' })).toBeVisible()
    }
    await ensureOpen(page, 'Formulário do cliente')
    await expect(getForm(page)).toContainText(claimant)

    const ruling = await inspectClient(page, day, bulletin)
    await contestSlips(page)
    await stampForm(page, override?.(claimant, ruling) ?? ruling)
    // Nothing tells the error while the client is still there.
    await expect(page.getByRole('alert')).toHaveCount(0)
    await passSeconds(page, SECONDS_PER_CLIENT)
    aired = (await readBulletin(page)) ?? aired
    await callNext(page)
    const notice = page.getByRole('alert')
    if (await notice.isVisible()) {
      errors++
      await notice.getByRole('button', { name: 'Guardar o aviso de erro' }).click()
    }
    // The shutter costs an hour: the shift may end before the usual count.
    if (await page.getByRole('heading', { name: `FECHAMENTO DO DIA ${day}` }).isVisible()) break
  }

  await expect(page.getByRole('heading', { name: `FECHAMENTO DO DIA ${day}` })).toBeVisible()
  return errors
}

/** Pays the bills. Stops at the shop, or at the ending. */
export async function payBills(page: Page) {
  await page.getByRole('button', { name: 'FECHAR O DIA' }).click()
}

/**
 * Pays the bills and goes on to the next newspaper, buying nothing. After the last day, the
 * window shows `street`, the names of who was helped, until the light is turned off.
 */
export async function closeDay(page: Page, street?: string) {
  await payBills(page)
  if (street !== undefined) {
    await expect(page.getByRole('img', { name: `A rua, à noite, pela janela. ${street}`.trim(), exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'APAGAR A LUZ' }).click()
  }
  const shop = page.getByRole('heading', { name: 'MATERIAL DE ESCRITÓRIO' })
  const ending = page.getByRole('heading', { name: /FINAL:|ORDEM DE DESPEJO|SINISTRO NO GUICHÊ/ })
  // The first days have no shop.
  const newspaper = page.getByRole('button', { name: 'ABRIR GUICHÊ' })
  await expect(shop.or(ending).or(newspaper).first()).toBeVisible()
  if (await shop.isVisible()) await page.getByRole('button', { name: 'PRÓXIMO DIA' }).click()
}
