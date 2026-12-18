import { describe, expect, it } from 'vitest'
import story from '../../docs/HISTORIA.md?raw'
import mechanics from '../../docs/MECANICAS.md?raw'
import { economy, endingsData, fixedCases, rules, shopItems } from '.'

const missingFrom = (doc: string, texts: string[]) => texts.filter((text) => !doc.includes(text))

/** The author asks for changes from these two documents, so they must follow the game. */
describe('documents', () => {
  it('lists every clause, shop item and main value in MECANICAS.md', () => {
    expect(missingFrom(mechanics, rules.map(({ code }) => `| ${code} |`))).toEqual([])
    expect(missingFrom(mechanics, shopItems.map(({ name, price }) => `${name} | $${price} |`))).toEqual([])
    expect(
      missingFrom(mechanics, [
        `Saldo inicial | $${economy.startingBalance}`,
        `Acerto até a cota | $${economy.payPerCorrectCase}`,
        `Acerto além da cota | $${economy.payPerExtraCase}`,
        `Bônus por cumprir a cota | $${economy.quotaBonus}`,
        `Multa por erro | $${economy.errorFine}`,
        `a partir da noite do dia ${economy.shopOpensOnDay}`,
      ]),
    ).toEqual([])
  })

  it('tells every ending, story case and headline in HISTORIA.md', () => {
    expect(missingFrom(story, Object.values(endingsData).map(({ title }) => title))).toEqual([])
    // Out of date? Run: python scripts/update_story_doc.py
    const told = fixedCases.flatMap(({ id, form, outcomes }) => [
      `\`${id}\``,
      form.description,
      ...Object.values(outcomes).map(({ newspaper }) => newspaper.headline),
    ])
    expect(missingFrom(story, told)).toEqual([])
  })
})
