import { describe, expect, it } from 'vitest'
import story from '../../docs/HISTORIA.md?raw'
import storyMap from '../../docs/mapa-da-historia.html?raw'
import mechanics from '../../docs/MECANICAS.md?raw'
import { deskNotes, economy, endingsData, fixedCases, grudge, manualGuide, rules, shopItems } from '.'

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

  it('tells every note that asks for a choice', () => {
    const answers = deskNotes.flatMap(({ choice }) => (choice ? [choice.approved.label, choice.denied.label] : []))
    expect(missingFrom(story, answers)).toEqual([])
  })

  it('shows every story case, fork and ending in the visual map', () => {
    // Out of date? Run: python scripts/update_story_doc.py
    const json = /<script type="application\/json" id="data">(.*)<\/script>/.exec(storyMap)?.[1] ?? '{}'
    const { cases, threads, endings } = JSON.parse(json)
    expect(endings).toEqual(endingsData)
    for (const { id, form, dialogue, outcomes, requires, variants = [] } of fixedCases) {
      expect(cases[id]).toMatchObject({
        text: form.description,
        dialogue,
        headlines: Object.fromEntries(
          Object.entries(outcomes).map(([verdict, { newspaper }]) => [verdict, newspaper.headline]),
        ),
      })
      for (const { caseId } of [requires ?? [], ...variants.map((variant) => variant.requires)].flat()) {
        for (const visit of caseId === grudge.caseId ? grudge.visits : [caseId])
          expect(threads).toContainEqual(expect.objectContaining({ caseId: visit }))
      }
    }
  })
})
