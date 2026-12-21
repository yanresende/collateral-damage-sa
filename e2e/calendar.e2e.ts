import { expect, test } from '@playwright/test'
import { closeDay, playDay, startGame, type Ruling } from './inspector.ts'

test('replays day 3 from the calendar, and keeps both ways of the story', async ({ page }) => {
  await startGame(page, 0.42)
  for (const day of [1, 2, 3]) {
    await playDay(page, { day })
    await closeDay(page)
  }
  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'SAIR PARA O MENU' }).click()

  await page.getByRole('button', { name: 'CALENDÁRIO' }).click()
  const calendar = page.getByRole('dialog', { name: 'Calendário' })
  await expect(calendar.getByRole('row', { name: /Partida 1/ }).getByRole('button')).toHaveCount(4)
  await calendar.getByRole('button', { name: 'Dia 3' }).click()
  await calendar.getByRole('button', { name: 'RECOMEÇAR AQUI' }).click()
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 3' })).toBeVisible()

  const spare = (claimant: string, ruling: Ruling): Ruling =>
    claimant === 'Frankie Reyes' ? { stamp: 'APROVADO' } : ruling
  expect(await playDay(page, { day: 3, override: spare })).toBe(1)
  await closeDay(page)
  await expect(page.getByText('MOTORISTA DA VILA OPERÁRIA VOLTA ÀS RUAS')).toBeVisible()

  await page.getByRole('button', { name: 'ABRIR GUICHÊ' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'SAIR PARA O MENU' }).click()
  await page.getByRole('button', { name: 'CALENDÁRIO' }).click()
  await expect(calendar.getByRole('row', { name: /Frankie negado/ }).getByRole('button')).toHaveCount(4)
  await expect(calendar.getByRole('row', { name: /Frankie aprovado \(atual\)/ })).toBeVisible()
  await expect(calendar.getByText('???')).toHaveCount(8)
})

test('opens the calendar after an eviction, with the ending marked', async ({ page }) => {
  await startGame(page, 0.42)
  const alwaysWrong = (_claimant: string, ruling: Ruling): Ruling =>
    ruling.stamp === 'APROVADO' ? { stamp: 'NEGADO', clause: '1-A' } : { stamp: 'APROVADO' }
  await playDay(page, { day: 1, override: alwaysWrong })
  await closeDay(page)

  await page.getByRole('button', { name: 'CALENDÁRIO' }).click()
  const calendar = page.getByRole('dialog', { name: 'Calendário' })
  await expect(calendar.getByText('Despejo, dia 1')).toBeVisible()
  await expect(calendar.getByRole('listitem').filter({ hasText: 'Despejo' })).toBeVisible()
  await calendar.getByRole('button', { name: 'Dia 1' }).click()
  await calendar.getByRole('button', { name: 'RECOMEÇAR AQUI' }).click()
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 1' })).toBeVisible()
})

test('fits the 30 days and 6 branches, each morning within reach', async ({ page }) => {
  await startGame(page, 0.42)
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 1' })).toBeVisible()
  // Six branches played to the end, with the longest labels: each one differs from the others.
  await page.evaluate(() => {
    const key = 'collateral-damage-calendar'
    const saved = JSON.parse(localStorage.getItem(key)!)
    const morning = saved.calendar.branches[0].mornings[1]
    const mornings = Object.fromEntries(
      Array.from({ length: 30 }, (_, index) => [index + 1, { ...morning, day: index + 1 }]),
    )
    const base = {
      'day1-ze-da-banca': 'approved',
      'day2-fake-web': 'approved',
      'day6-mecha-doom': 'approved',
      'day8-bribe': 'approved',
      'day10-ze-da-banca': 'approved',
    }
    const changes = ['', ...Object.keys(base)]
    saved.calendar.branches = changes.map((changed, index) => ({
      id: index + 1,
      mornings,
      verdicts: changed ? { ...base, [changed]: 'denied' } : base,
      ending: { id: 'expired', day: 30 },
    }))
    saved.calendar.currentId = 1
    saved.calendar.nextId = 7
    saved.calendar.endingsSeen = ['evicted', 'fired', 'attacked', 'whistleblower', 'corrupt', 'guardian', 'employee', 'expired']
    localStorage.setItem(key, JSON.stringify(saved))
  })
  await page.reload()
  await page.getByRole('button', { name: 'CALENDÁRIO' }).click()
  const calendar = page.getByRole('dialog', { name: 'Calendário' })

  // It opens on the act of the current branch.
  await expect(calendar.getByRole('button', { name: 'ATO 3' })).toHaveAttribute('aria-pressed', 'true')
  for (const act of [1, 2, 3]) {
    await calendar.getByRole('button', { name: `ATO ${act}` }).click()
    await expect(calendar.getByRole('button', { name: /^Dia \d+$/ })).toHaveCount(60)
    await expect(calendar.getByRole('button', { name: `Dia ${act * 10}`, exact: true })).toHaveCount(6)
    // The sheet is at its tallest while it asks to confirm.
    await calendar.getByRole('button', { name: `Dia ${act * 10}`, exact: true }).first().click()
    await expect(calendar.getByRole('button', { name: 'RECOMEÇAR AQUI' })).toBeVisible()
    const outOfReach = await calendar.evaluate((dialog) => {
      const sheet = dialog.querySelector('article')!.getBoundingClientRect()
      const isInside = (inner: DOMRect, outer: { left: number; right: number; top: number; bottom: number }) =>
        inner.left >= outer.left && inner.right <= outer.right && inner.top >= outer.top && inner.bottom <= outer.bottom
      const problems = [...dialog.querySelectorAll('button, th, td, li')].filter((element) => {
        const box = element.getBoundingClientRect()
        const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
        return !isInside(box, sheet) || (element.matches('button') && top !== element)
      })
      const isSheetOnScreen = isInside(sheet, { left: 0, top: 0, right: innerWidth, bottom: innerHeight })
      return [...problems.map(({ textContent }) => textContent), ...(isSheetOnScreen ? [] : ['sheet'])]
    })
    expect(outOfReach).toEqual([])
  }

  await calendar.getByRole('button', { name: 'RECOMEÇAR AQUI' }).click()
  await expect(page.getByRole('heading', { name: 'MEMORANDO: DIA 30' })).toBeVisible()
})
