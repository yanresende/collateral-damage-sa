import { describe, expect, it } from 'vitest'
import story from '../../docs/HISTORIA.md?raw'
import storyMap from '../../docs/mapa-da-historia.html?raw'
import mechanics from '../../docs/MECANICAS.md?raw'
import { economy, endingsData, fixedCases, manualGuide, rules, shopItems } from '.'

const missingFrom = (doc: string, texts: string[]) => texts.filter((text) => !doc.includes(text))

/** The author asks for changes from these two documents, so they must follow the game. */
describe('documents', () => {
  it('lists every clause, shop item and main value in MECANICAS.md', () => {
    expect(missingFrom(mechanics, [manualGuide, ...rules].map(({ code }) => `| ${code} |`))).toEqual([])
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

  it('shows every story case, fork and ending in the visual map', () => {
    // Out of date? Run: python scripts/update_story_doc.py
    const json = /<script type="application\/json" id="data">(.*)<\/script>/.exec(storyMap)?.[1] ?? '{}'
    const { cases, threads, endings } = JSON.parse(json)
    expect(endings).toEqual(endingsData)
    for (const { id, form, outcomes, requires, variants = [] } of fixedCases) {
      expect(cases[id]).toMatchObject({
        text: form.description,
        headlines: Object.fromEntries(
          Object.entries(outcomes).map(([verdict, { newspaper }]) => [verdict, newspaper.headline]),
        ),
      })
      for (const asked of [requires, ...variants.map((variant) => variant.requires)]) {
        if (asked) expect(threads).toContainEqual(expect.objectContaining({ caseId: asked.caseId }))
      }
    }
  })
})
