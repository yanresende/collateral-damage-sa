import { useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { districts, supers } from '../../data'
import { getRecordsBeforeBulletin } from '../../engine/bulletins'
import { getIncidentLog } from '../../engine/incidents'
import { getCasesOnMap } from '../../engine/shift'
import { selectCurrentCase, useGameStore } from '../../store/gameStore'
import type { District } from '../../types/game'
import { formatDate } from '../format'
import { box, getPiece, getSpriteUrl, px } from '../office'
import { PieceArt } from '../OfficeSprite'

const PIN = { width: 33, height: 51 }
/** More lines than this in the list ask for smaller print. */
const MAX_LARGE_LINES = 14

/** The box around a district and, inside it, the outline that can be clicked. */
function getOutline(area: District['area']) {
  const left = Math.min(...area.map(([x]) => x))
  const top = Math.min(...area.map(([, y]) => y))
  const corners = area.map(([x, y]) => `${px(x - left)} ${px(y - top)}`)
  return {
    ...box(
      left,
      top,
      Math.max(...area.map(([x]) => x)) - left,
      Math.max(...area.map(([, y]) => y)) - top,
    ),
    clipPath: `polygon(${corners.join(', ')})`,
  }
}

export function MapDocument() {
  const current = useGameStore(selectCurrentCase)
  const line = useGameStore((state) => state.line)
  const visits = useGameStore((state) => state.visits)
  const [selectedName, setSelectedName] = useState(districts[0].name)
  const { width, height } = getPiece('mapa_ocorrencias')

  const erasable = useGameStore(
    useShallow((state) => getRecordsBeforeBulletin(state.bulletin, state.clock)),
  )
  const log = getIncidentLog(getCasesOnMap(current, line, visits), erasable)
  const inDistrict = (name: string) => log.filter(({ incident }) => incident.district === name)
  const selectedRecords = inDistrict(selectedName)
  const lineCount = selectedRecords.reduce((total, { note }) => total + (note ? 6 : 3), 0)
  const size = lineCount > MAX_LARGE_LINES ? 20 : 24

  return (
    <article className="relative text-page-ink" style={{ width: px(width), height: px(height) }}>
      {/* The folds of the sprite are see-through. */}
      <div className="bg-[#8a7a58]" style={box(6, 6, 780, 462)} />
      <PieceArt file="papeis/mapa_vazio.png" />
      <h2 className="sr-only">Mapa de Incidentes</h2>

      {districts.map(({ name, area, label, pins }) => {
        const count = inDistrict(name).length
        const isSelected = name === selectedName
        return (
          <div key={name}>
            <button
              type="button"
              aria-pressed={isSelected}
              data-sound="page"
              aria-label={`${name}, ${count} ${count === 1 ? 'ocorrência' : 'ocorrências'}`}
              onClick={() => setSelectedName(name)}
              className={isSelected ? 'bg-[#fff3b0]/45' : 'hover:bg-white/20 focus-visible:bg-white/30'}
              style={getOutline(area)}
            />
            {pins.slice(0, count).map(([x, y]) => (
              <img
                key={`${x}-${y}`}
                src={getSpriteUrl('papeis/mapa_alfinete.png')}
                alt=""
                draggable={false}
                className="pointer-events-none max-w-none"
                style={box(x - 16, y - PIN.height, PIN.width, PIN.height)}
              />
            ))}
            <span
              className={`pointer-events-none -translate-1/2 border-outline font-display whitespace-nowrap ${
                isSelected ? 'bg-page-red text-white' : 'bg-page text-outline'
              }`}
              style={{
                ...box(label.x, label.y),
                borderWidth: px(2),
                padding: `0 ${px(8)}`,
                fontSize: px(24),
                lineHeight: px(26),
              }}
            >
              {name}
            </span>
          </div>
        )
      })}

      <section aria-live="polite">
        <h3
          className="font-display whitespace-nowrap"
          style={{ ...box(528, 26), fontSize: px(32), lineHeight: 1 }}
        >
          {selectedName}
        </h3>
        <div
          data-inspect={`map:${selectedName}`}
          style={{ ...box(528, 70, 240), minHeight: px(120), fontSize: px(size), lineHeight: px(size) }}>
          {selectedRecords.length === 0 && <p>Nenhuma ocorrência registrada.</p>}
          <ul>
            {selectedRecords.map(({ incident, superId, note }, index) => (
              <li
                key={`${incident.date}-${incident.time}-${superId}`}
                className="border-[#b9ad8c]"
                style={
                  index > 0
                    ? { borderTopWidth: px(3), marginTop: px(5), paddingTop: px(4) }
                    : undefined
                }
              >
                <p>
                  {formatDate(incident.date)} {incident.time}
                </p>
                <p className="text-page-red">{supers.find(({ id }) => id === superId)?.name}</p>
                <p className="tracking-tight whitespace-nowrap">{incident.address}</p>
                {note && <p className="text-page-label">{note}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  )
}
