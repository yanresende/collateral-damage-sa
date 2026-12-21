import { expect, test, type Page } from '@playwright/test'
import {
  callNext,
  closeDay,
  inspectClient,
  openBooth,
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

const DAYS = Array.from({ length: 30 }, (_, index) => index + 1)

/** "Decisões corretas" on the final evaluation: how many were right, of how many. */
async function readCorrect(page: Page): Promise<[number, number]> {
  const text = await page.getByText('Decisões corretas').locator('xpath=following-sibling::dd[1]').innerText()
  const [right, total] = text.split(' de ').map(Number)
  return [right, total]
}

for (const random of [0.1, 0.42, 0.87]) {
  test(`plays the 30 days by the manual without errors (random ${random})`, async ({ page }) => {
    test.setTimeout(1_800_000)
    const pageErrors: Error[] = []
    page.on('pageerror', (error) => pageErrors.push(error))

    await startGame(page, random)
    for (const day of DAYS) {
      // In one of the runs, the player gives Norma away.
      const callsPrecinct = random === 0.87
      // In another, the player apologizes to the boss.
      const apologizes = random === 0.1
      // And in the last one, turns away Dona Marlene and Severino for the second time.
      const isCold = random === 0.42
      const denies = isCold ? ['day24-marlene-offer', 'day26-severino-stairs'] : []
      expect(await playDay(page, { day, callsPrecinct, apologizes, denies })).toBe(0)
      if (day === 20) await expect(page.getByText('Conserto do balcão, após o Mecha-Doom')).toBeVisible()
      // The shutter was lowered in the dark.
      if (day === 29) await expect(page.getByText('Curativo: o soco do Mecha-Doom no escuro')).toHaveCount(0)
      if (day === 23) await expect(page.getByText('Gesso da Bia')).toBeVisible()
      if (day === 26) await expect(page.getByText('Comida: pastel da Dona Marlene')).toHaveCount(isCold ? 0 : 1)
      if (day === 30) await expect(page.getByText('Quatro pratos a mais')).toHaveCount(isCold ? 0 : 1)
      if (day === 6) await expect(page.getByText(apologizes ? 'Moldura do seu pedido' : 'Aluguel da sua cadeira')).toBeVisible()
      if (day === 13) await expect(page.getByText('Recompensa pela pista')).toHaveCount(callsPrecinct ? 1 : 0)
      if (day === 21) await expect(page.getByText('soldado com a palavra NORMA')).toHaveCount(callsPrecinct ? 1 : 0)
      if (day === 2) await expect(page.getByText('Vence amanhã')).toBeVisible()
      if (day === 5) await expect(page.getByText('soldado pelo Cobrador')).toBeVisible()
      await closeDay(page, day === 30 ? `Celeste Amaral ${isCold ? '' : 'Dona Marlene Severino Mota '}Valdir Trambique` : undefined)
      // Whoever gave Norma away and denies O Cobrador again loses the office that night.
      if (callsPrecinct && day === 29) {
        await expect(page.getByRole('heading', { name: 'SINISTRO NO GUICHÊ 1' })).toBeVisible()
        expect(pageErrors).toEqual([])
        return
      }
      if (day === 5) await expect(page.getByText('SEGURADORA NEGA PEDIDO DO PRÓPRIO DIRETOR')).toBeVisible()
      // Paying the robot is right by the manual, and the robot steps on Seu Zé.
      if (day === 6) await expect(page.getByText('SEGURADORA PAGA O ROBÔ DO MECHA-DOOM')).toBeVisible()
      if (day === 7) await expect(page.getByText('SEU ZÉ FECHA A BANCA PELA QUARTA VEZ')).toBeVisible()
      if (day === 8) await expect(page.getByText('FLORICULTURA DA RUA DAS ACÁCIAS REABRE')).toBeVisible()
      // The bulletin of day 9 erased the attack from the map: by the manual, a fraud.
      if (day === 9) await expect(page.getByText('TAXISTA É PRESO POR INVENTAR ATAQUE')).toBeVisible()
      if (day === 9) await expect(page.getByText('COBRADOR ARROMBA COFRE')).toBeVisible()
      if (day === 13) await expect(page.getByText('ENFERMEIRA É PRESA')).toHaveCount(callsPrecinct ? 1 : 0)
      if (day === 20) await expect(page.getByText('PÉ SOLDADO NA CALÇADA')).toHaveCount(callsPrecinct ? 0 : 1)
      if (day === 29) await expect(page.getByText('"ACEITA APRENDIZES"')).toBeVisible()
      if (day === 10) await expect(page.getByText('SEU ZÉ REABRE MEIA BANCA NA PRAÇA DA MATRIZ')).toBeVisible()
      if (day === 11) await expect(page.getByText('AUDITOR DA SEGURADORA É BARRADO NO PRÓPRIO TESTE')).toBeVisible()
      if (day === 12) await expect(page.getByText('DAMA ESPECTRAL SALVA RUA, MAS CLÁUSULA 8-A BARRA REEMBOLSO')).toBeVisible()
      if (day === 13) await expect(page.getByText('TELEFONE INTERNO FLAGRA "B.O. DA CANTINA" NO PRIMEIRO DIA')).toBeVisible()
      if (day === 14) await expect(page.getByText('VERA LINS PROMETE SÉRIE DE REPORTAGENS SOBRE A METRO COLLATERAL')).toBeVisible()
      if (day === 15) await expect(page.getByText('O MÍMICO É FLAGRADO NO GUICHÊ PELA NOVA CLÁUSULA DE RG')).toBeVisible()
      if (day === 16) await expect(page.getByText('FLORICULTURA DA RUA DAS ACÁCIAS RESISTE AO MÍMICO')).toBeVisible()
      if (day === 17) await expect(page.getByText('TABELA DE PREÇOS FLAGRA "ANÕES BELGAS" DE $11.500')).toBeVisible()
      if (day === 18) await expect(page.getByText('HERÓI SALVA ÔNIBUS ESCOLAR, MAS TESTEMUNHA FICA SEM MOTO')).toBeVisible()
      if (day === 19) await expect(page.getByText('ARQUIVO FLAGRA MOTORISTA TENTANDO RECEBER PELA MESMA FOTO')).toBeVisible()
      if (day === 20) await expect(page.getByText('PERITO BARRA MECHA-DOOM PELA 6-A DURANTE ATAQUE AO GUICHÊ')).toBeVisible()
      if (day === 21) await expect(page.getByText('ZONA PORTUÁRIA FICA SEM SEGURO E SEM PASTEL')).toBeVisible()
      if (day === 22) await expect(page.getByText('CARRO ZERO ENVELHECIDO EM 2 SEGUNDOS É CLASSIFICADO COMO "DESGASTE NATURAL"')).toBeVisible()
      if (day === 23) await expect(page.getByText('CAMPEÃO DE VELOCIDADE DO GUICHÊ 2 ESQUECE DE ASSINAR O PRÓPRIO FORMULÁRIO')).toBeVisible()
      if (day === 24) await expect(page.getByText('RADIAÇÃO DO DOUTOR ISÓTOPO É NEGADA COMO TERRORISMO')).toBeVisible()
      if (day === 17) await expect(page.getByText('ATELIÊ DA RUA DO RELÓGIO É VENDIDO')).toBeVisible()
      if (day === 24) await expect(page.getByText('TERRENO DO QUIOSQUE NO CAIS')).toHaveCount(isCold ? 1 : 0)
      if (day === 25) await expect(page.getByText('FILA DO TERREMOTO TERMINA EM CHUVA DE CARIMBOS 5-A')).toBeVisible()
      if (day === 26) await expect(page.getByText('FOTÓGRAFO PERDE SEGURO POR RESPIRAR ALTO NA FILA')).toBeVisible()
      if (day === 27) await expect(page.getByText('VERA LINS RECEBE UM DOCUMENTO')).toBeVisible()
      if (day === 28) await expect(page.getByText('PERITO NEGA PEDIDO DA PRÓPRIA SEGURADORA CITANDO A SEÇÃO 1-B')).toBeVisible()
      if (day === 29) await expect(page.getByText('PERITO BARRA MECHA-DOOM NO ESCURO E VANGUARDA PRENDE O VILÃO NA SAÍDA')).toBeVisible()
      await expectPhotoInFrame(page)
      // Denying Frankie is correct, and makes a villain.
      if (day === 3) {
        await expect(page.getByText('LUZES ESTRANHAS ASSUSTAM A VILA OPERÁRIA')).toBeVisible()
        await expect(page.getByText('VULTO COM FAROL NO ROSTO')).toBeVisible()
      }
    }

    const [right, total] = await readCorrect(page)
    expect(right).toBe(total)
    await expect(page.getByText(`${DAYS.length} de ${DAYS.length}`)).toBeVisible()
    // The manual alone never wins the city, nor loses it.
    await expect(page.getByText('Dividida')).toBeVisible()
    // Leaking the dossier on day 27 unlocks the Denunciante route at the end of day 30.
    await expect(page.getByRole('heading', { name: 'FINAL: DENUNCIANTE' })).toBeVisible()
    await expect(page.getByText('ESQUEMA IMOBILIÁRIO DA METRO COLLATERAL CAI APÓS VAZAMENTO INTERNO')).toBeVisible()
    await expect(page.getByText('Fim da campanha de 30 dias')).toBeVisible()
    expect(pageErrors).toEqual([])
  })
}

test('each act of mercy costs one error, and comes back', async ({ page }) => {
  test.setTimeout(1_800_000)
  await startGame(page, 0.42)
  // By day, since some of them also come as drawn clients.
  const spared: Record<number, string> = {
    3: 'Frankie Reyes',
    5: 'Sr. Vance',
    12: 'Helena Vasconcelos',
    18: 'Pedro Soares',
    21: 'Dona Marlene Prado',
    25: 'Severino Mota',
  }

  const errors: number[] = []
  for (const day of DAYS) {
    errors.push(await playDay(page, {
      day,
      override: (claimant, ruling) => (spared[day] === claimant ? { stamp: 'APROVADO' } : ruling),
      // Helena brings it back in one piece.
      denies: ['day14-reporter'],
    }))
    if (day === 20) await expect(page.getByText('Conserto do balcão: por conta da Helena')).toBeVisible()
    if (day === 23) await expect(page.getByText('Gesso da Bia')).toHaveCount(0)
    if (day === 26) await expect(page.getByText('Comida: pastel da Dona Marlene')).toBeVisible()
    if (day === 25) await expect(page.getByText('Transporte: por conta do Frankie')).toBeVisible()
    if (day % 3 === 0) await page.getByRole('checkbox', { name: 'Seu seguro residencial' }).uncheck()
    await closeDay(page, day === 30 ? 'Celeste Amaral Helena Vasconcelos Dona Marlene Severino Mota Pedro Soares Frankie Reyes Valdir Trambique' : undefined)
    if (day === 3) {
      await expect(page.getByText('MOTORISTA DA VILA OPERÁRIA VOLTA ÀS RUAS')).toBeVisible()
    }
    if (day === 4) {
      await expect(page.getByText('MOTORISTA FAZ CORRIDAS DE GRAÇA')).toBeVisible()
    }
    if (day === 29) await expect(page.getByText('SEDAN AMASSADO ILUMINA GUICHÊ')).toBeVisible()
    if (day === 5) await expect(page.getByText('DIRETOR RECEBE $38.000')).toBeVisible()
  }

  expect(errors).toEqual([
    0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0,
  ])
  const [right, total] = await readCorrect(page)
  expect(total - right).toBe(6)
  await expect(page.getByRole('heading', { name: 'FINAL: DENUNCIANTE' })).toBeVisible()
})

test('a day of wrong rulings ends in eviction, and the game can restart', async ({ page }) => {
  await startGame(page, 0.42)
  const alwaysWrong = (_claimant: string, ruling: Ruling): Ruling =>
    ruling.stamp === 'APROVADO' ? { stamp: 'NEGADO', clause: '1-A' } : { stamp: 'APROVADO' }

  expect(await playDay(page, { day: 1, override: alwaysWrong })).toBe(6)
  await expect(page.getByText('você será despejado')).toBeVisible()
  await closeDay(page)
  await expect(page.getByRole('heading', { name: 'ORDEM DE DESPEJO' })).toBeVisible()

  await page.getByRole('button', { name: 'RECOMEÇAR' }).click()
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 1' })).toBeVisible()
})

test('the stage keeps 16:9 without scrolling in any window', async ({ page }) => {
  await startGame(page, 0.42)
  await openBooth(page)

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
  await openBooth(page)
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
