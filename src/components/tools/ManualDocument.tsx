import { useState } from 'react'
import { bulletinsData, manualGuide } from '../../data'
import { getManualPages, type PageStatus } from '../../engine/bulletins'
import { selectCaseBulletin, useGameStore } from '../../store/gameStore'
import type { ManualEntry } from '../../types/game'
import officeLayout from '../../data/officeLayout.json'
import { box, getPiece, getSpriteUrl, px, type OfficePieceId } from '../office'
import { OfficeText, PieceArt } from '../OfficeSprite'

const INK = '#2e261c'
const LABEL = '#6a5a40'
const TAB_WIDTH = 63
const hasTab = (code: string) => `aba_manual_${code}` in officeLayout
/** Clauses without art borrow the 5-A tab, tinted per clause. */
const tabTint = (code: string) =>
  `hue-rotate(${code === '0-A' ? 60 : code === '6-A' ? 260 : code === '7-A' ? 200 : code === '8-A' ? 110 : code === '9-A' ? 40 : code === '10-A' ? 300 : code === '11-A' ? 180 : code === '12-A' ? 80 : code === '13-A' ? 15 : code === '14-A' ? 230 : code === '15-A' ? 330 : code === '3-B' ? 280 : 150}deg) saturate(1.6)`
/** Tabs overlap a little when there are too many for the side of the book. */
const getTabStep = (count: number) => Math.min(87, Math.floor(435 / count / 3) * 3)
/** Below this step the tabs cover each other, and only the top of each one shows. */
const COVERED_STEP = 63

/** Splits "... . Last sentence with the VERDICT." so the verdict can be printed large. */
function splitRuleText(text: string) {
  const body = text.match(/^(.*\.) (.*?) ([A-Z]{5,}\.)$/)
  return body ? { intro: body[1], order: body[2], verdict: body[3] } : null
}

export function ManualDocument() {
  const day = useGameStore((state) => state.day)
  const bulletin = useGameStore(selectCaseBulletin)
  const clauses = getManualPages(day, bulletin)
  const pages: { rule: ManualEntry; status: PageStatus }[] = [
    { rule: manualGuide, status: 'normal' },
    ...clauses,
  ]
  const [selectedId, setSelectedId] = useState(clauses[0].rule.id)
  const { rule: selected, status } = pages.find(({ rule }) => rule.id === selectedId) ?? pages[1]
  const book = getPiece('manual_livro')

  const text = splitRuleText(selected.text)
  const isLong = selected.text.length > 110
  const size = isLong ? 24 : 28
  const leading = isLong ? 25 : 29
  const showsSignature = selected.id === 'signature-required'

  return (
    <article
      className="relative text-page-ink"
      style={{ width: px(book.width), height: px(book.height) }}
    >
      <PieceArt file="papeis/manual_vazio.png" />
      <OfficeText x={48} y={36} size={24} color={status === 'updated' ? '#b8322a' : LABEL}>
        {status === 'updated' ? bulletinsData.updatedLabel : 'Manual de Cláusulas'}
      </OfficeText>
      {status === 'suspended' && (
        <p
          className="pointer-events-none absolute z-10 border-page-red text-center font-display text-page-red"
          style={{
            ...box(40, 200, 340, 0),
            height: 'auto',
            borderWidth: px(6),
            padding: px(6),
            fontSize: px(48),
            lineHeight: px(44),
            transform: 'rotate(-12deg)',
            backgroundColor: 'rgb(244 231 168 / 0.85)',
          }}
        >
          {bulletinsData.suspendedStamp}
        </p>
      )}
      <h2 className="font-display" style={box(48, 66, 270)}>
        <span className="block text-page-red" style={{ fontSize: px(66), lineHeight: px(62) }}>
          {selected.code}{' '}
        </span>
        <span className="block" style={{ fontSize: px(36), lineHeight: px(32) }}>
          {selected.title}
        </span>
      </h2>
      <div style={{ ...box(48, 208, isLong ? 306 : 260), fontSize: px(size), lineHeight: px(leading) }}>
        {text ? (
          <>
            <p>{text.intro}</p>
            <p style={{ marginTop: px(isLong ? 10 : 29) }}>{text.order}</p>
            <p
              className="font-display text-page-red"
              style={{ marginTop: px(isLong ? 4 : 10), fontSize: px(44), lineHeight: px(40) }}
            >
              {text.verdict}
            </p>
          </>
        ) : (
          <p>{selected.text}</p>
        )}
      </div>

      <OfficeText x={426} y={48} size={34} font="display" color={INK}>
        Como conferir
      </OfficeText>
      <OfficeText x={426} y={110} width={312} size={29} leading={31} color={INK}>
        {selected.howToCheck}
      </OfficeText>
      {showsSignature && (
        <>
          <img
            src={getSpriteUrl('papeis/manual_assinatura.png')}
            alt=""
            draggable={false}
            className="pointer-events-none max-w-none"
            style={box(462, 219, 240, 180)}
          />
          <OfficeText x={426} y={402} size={26} color={LABEL}>
            A assinatura fica aqui.
          </OfficeText>
        </>
      )}

      {/* The open clause, for the inspection. */}
      <div data-inspect={`rule:${selected.id}`} style={box(40, 64, 336, 400)} />

      <nav aria-label="Cláusulas">
        {pages.map(({ rule: { id, code }, status: pageStatus }, index) => {
          // A clause without art borrows the shape of the 5-A tab, tinted.
          const isNew = !hasTab(code)
          const tab = getPiece((isNew ? 'aba_manual_5-A' : `aba_manual_${code}`) as OfficePieceId)
          const isSelected = id === selected.id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isSelected}
              data-sound="page"
              onClick={() => setSelectedId(id)}
              className="overflow-clip hover:brightness-110"
              style={box(
                // The open clause sticks out of the book.
                tab.x - book.x + (isSelected ? 72 - tab.width : 0),
                getPiece('aba_manual_1-A').y - book.y + index * getTabStep(pages.length),
                isSelected ? tab.width : TAB_WIDTH,
                tab.height,
              )}
            >
              <img
                src={getSpriteUrl(tab.file)}
                alt=""
                draggable={false}
                className="pointer-events-none max-w-none"
                style={{
                  ...box(0, 0, tab.width, tab.height),
                  left: undefined,
                  right: 0,
                  filter: isNew ? tabTint(code) : pageStatus === 'suspended' ? 'grayscale(1)' : undefined,
                }}
              />
              <span
                className={getTabStep(pages.length) < COVERED_STEP ? 'absolute inset-x-0 top-0' : 'relative'}
                style={{
                  color: '#1c150c',
                  fontSize: px(25),
                  lineHeight: getTabStep(pages.length) < COVERED_STEP ? px(getTabStep(pages.length) + 2) : 1,
                }}
              >
                {code}
              </span>
            </button>
          )
        })}
      </nav>
    </article>
  )
}
