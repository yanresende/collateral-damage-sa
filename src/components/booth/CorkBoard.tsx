import { useState } from 'react'
import { familyData, shiftConfig } from '../../data'
import { getDrawing } from '../../engine/family'
import { getDayConfig } from '../../engine/economy'
import { getActiveRules } from '../../engine/rules'
import { selectCaseBulletin, useGameStore } from '../../store/gameStore'
import { formatDate } from '../format'
import { box, getDrawingUrl, getSpriteUrl, pieceBox, px } from '../office'
import { OfficeSprite, OfficeText } from '../OfficeSprite'
import { VERDICT_STYLES } from '../verdicts'

/** The same colors as the tabs of the manual. */
const NOTE_COLORS = ['#f1ead2', '#f0c24e', '#ee9257', '#7cc596', '#86b4e4', '#c3a0ea', '#f2b8ae']
/** The most notes the board holds. With more clauses, the last place turns the page. */
const MAX_NOTES = 7

/** One reminder for each clause in force. */
function ClauseNotes() {
  const day = useGameStore((state) => state.day)
  const bulletin = useGameStore(selectCaseBulletin)
  const rules = getActiveRules(day, bulletin)
  const [turned, setTurned] = useState(0)
  const hasPages = rules.length > MAX_NOTES
  const perPage = hasPages ? MAX_NOTES - 1 : MAX_NOTES
  const pageCount = Math.ceil(rules.length / perPage)
  const page = turned % pageCount
  const notes = rules.slice(page * perPage, (page + 1) * perPage)
  const step = rules.length >= MAX_NOTES ? 45 : 50
  return (
    <>
    <ul aria-label="Lembretes das cláusulas">
      {notes.map(({ id, code, summary, verdictOnViolation }, index) => (
        <li
          key={id}
          className="whitespace-nowrap text-[#2a2018]"
          style={{
            ...box(1507, 105 + index * step, 224, 45),
            backgroundColor: NOTE_COLORS[index],
            boxShadow: `${px(3)} ${px(3)} 0 #00000059`,
            padding: `${px(2)} ${px(8)}`,
          }}
        >
          <p
            className="flex justify-between font-display"
            style={{ fontSize: px(23), lineHeight: px(20) }}
          >
            <span>{code}</span>
            <span style={{ color: VERDICT_STYLES[verdictOnViolation].ink }}>
              {VERDICT_STYLES[verdictOnViolation].label}
            </span>
          </p>
          <p style={{ fontSize: px(23), lineHeight: px(20) }}>{summary}</p>
        </li>
      ))}
    </ul>
    {hasPages && (
      <button
        type="button"
        data-sound="page"
        onClick={() => setTurned(page + 1)}
        className="border-outline bg-[#6b4226] font-display text-[#f3ead6] hover:brightness-125"
        style={{ ...box(1507, 381, 224, 36), borderWidth: px(3), fontSize: px(24), lineHeight: 1 }}
      >
        Mais cláusulas {page + 1}/{pageCount} ▸
      </button>
    )}
    </>
  )
}

/** Bia's drawing, pinned over the corner note: it changes with what home got. */
function BiaDrawing() {
  const drawing = useGameStore((state) => getDrawing(state.familyChoices))
  return (
    <div className="absolute z-20 -rotate-3" style={box(1328, 296, 125, 94)}>
      <img
        src={getDrawingUrl(drawing)}
        alt={familyData.drawingAlt[drawing]}
        draggable={false}
        className="size-full max-w-none"
        style={{ imageRendering: 'pixelated', filter: `drop-shadow(${px(3)} ${px(3)} 0 #00000059)` }}
      />
      <span
        className="absolute rounded-full bg-[#c8322b]"
        style={{ ...box(56, -4, 12, 12), boxShadow: `inset ${px(-2)} ${px(-2)} 0 #7a1a16` }}
      />
    </div>
  )
}

export function CorkBoard() {
  const day = useGameStore((state) => state.day)
  const isTidy = useGameStore((state) => state.ownedItems.includes('cork-notes'))
  const { date, quota } = getDayConfig(day)

  return (
    <>
      {isTidy ? (
        <img
          src={getSpriteUrl('cenario/mural_organizado.png')}
          alt=""
          draggable={false}
          className="pointer-events-none max-w-none"
          style={pieceBox('mural')}
        />
      ) : (
        <OfficeSprite id="mural" />
      )}
      <div className="absolute z-20 text-center">
        <OfficeText x={1332} y={137} width={150} size={23} font="display" color="#fff">
          HOJE
        </OfficeText>
        <OfficeText x={1323} y={172} width={168} size={70} font="display" color="#2a2018">
          {date.slice(-2)}
        </OfficeText>
        <OfficeText x={1323} y={245} width={168} size={24} color="#3a2e20">
          {formatDate(date)}
        </OfficeText>
      </div>
      {isTidy ? (
        <div className="absolute z-20">
          <ClauseNotes />
        </div>
      ) : (
        <div className="absolute z-20">
          <OfficeText x={1524} y={160} width={180} size={28} leading={34} color="#3a3010">
            Fecha às {shiftConfig.closesAt}.
            <br />
            Cota: {quota} acertos.
          </OfficeText>
          <OfficeText x={1524} y={304} size={28} color="#3a3010">
            — Sr. Vance
          </OfficeText>
        </div>
      )}
      <BiaDrawing />
    </>
  )
}
