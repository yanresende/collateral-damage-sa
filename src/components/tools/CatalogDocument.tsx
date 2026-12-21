import { useState } from 'react'
import { getKnownSupers } from '../../engine/story'
import { useGameStore } from '../../store/gameStore'
import type { Affiliation, Super } from '../../types/game'
import { box, getPiece, getSuperPortraitUrl, px } from '../office'
import { OfficeText, PieceArt } from '../OfficeSprite'
import { PixelSprite } from '../PixelSprite'
import { CATALOG_MARKS, DAMAGE_MARKS } from './damageMarks'

const AFFILIATION_LABELS: Record<Affiliation, string> = {
  vanguard: 'A Vanguarda',
  syndicate: 'Sindicato da Fissura',
  independent: 'Independente',
}

const ENTRIES_PER_PAGE = 2
/** Names longer than this get a smaller font, beside the team. */
const LONG_NAME = 16
const ENTRY_TOP = 72
const ENTRY_HEIGHT = 188

function CatalogEntry({ entry, y }: { entry: Super; y: number }) {
  return (
    <section aria-label={entry.name}>
      <div data-inspect={`catalog:${entry.id}`} style={box(30, y - 6, 588, 182)} />
      <img
        src={getSuperPortraitUrl(entry.portraitId)}
        alt={`Retrato de ${entry.name}`}
        draggable={false}
        className="max-w-none"
        style={box(36, y, 108, 114)}
      />
      <div
        className="flex items-center justify-center border-outline bg-[#5f7a72]"
        style={{ ...box(36, y + 111, 108, 60), borderWidth: px(3), gap: px(5) }}
      >
        {CATALOG_MARKS[entry.damageType].map((mark) => (
          <PixelSprite
            key={mark}
            {...DAMAGE_MARKS[mark]}
            className="h-[86%] max-w-[45%]"
            label="Marca típica de dano"
          />
        ))}
      </div>
      <div style={{ ...box(156, y - 4, 456), fontSize: px(22), lineHeight: px(22) }}>
        <div className="flex items-baseline justify-between whitespace-nowrap">
          {/* A long name shrinks, so it never runs into the team. */}
          <h3
            className="font-display"
            style={{ fontSize: px(entry.name.length > LONG_NAME ? 26 : 32), lineHeight: px(32) }}
          >
            {entry.name}
          </h3>
          <p className={entry.alignment === 'hero' ? 'text-[#2f6b8a]' : 'text-page-red'}>
            {entry.alignment === 'hero' ? 'Herói' : 'Vilão'} · {AFFILIATION_LABELS[entry.affiliation]}
          </p>
        </div>
        <p className="text-page-label">{entry.tagline}</p>
        <ul style={{ marginTop: px(4) }}>
          {entry.visualSignatures.map(({ id, description }) => (
            <li key={id} className="tracking-tight whitespace-nowrap">
              <span className="text-page-red">▪</span> {description}
            </li>
          ))}
        </ul>
        <p className="text-page-red" style={{ marginTop: px(4) }}>
          {entry.catalogNote}
        </p>
      </div>
    </section>
  )
}

export function CatalogDocument() {
  const day = useGameStore((state) => state.day)
  const verdicts = useGameStore((state) => state.storyVerdicts)
  const entries = getKnownSupers(day, verdicts)
  const [page, setPage] = useState(0)
  const { width, height } = getPiece('catalogo_supers')

  const pageCount = Math.ceil(entries.length / ENTRIES_PER_PAGE)
  const firstEntry = page * ENTRIES_PER_PAGE

  return (
    <article className="relative text-page-ink" style={{ width: px(width), height: px(height) }}>
      <PieceArt file="papeis/catalogo_vazio.png" />
      <h2
        className="font-display whitespace-nowrap"
        style={{ ...box(36, 24), fontSize: px(34), lineHeight: 1 }}
      >
        CATÁLOGO DE SUPERS
      </h2>

      <nav
        aria-label="Páginas do catálogo"
        className="flex items-center justify-end"
        style={{ ...box(412, 22, 200, 34), gap: px(10), fontSize: px(26), lineHeight: 1 }}
      >
        {[
          { label: 'Página anterior', sign: '◂', target: page - 1 },
          { label: 'Próxima página', sign: '▸', target: page + 1 },
        ].map(({ label, sign, target }, index) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            disabled={target < 0 || target >= pageCount}
            data-sound="page"
            onClick={() => setPage(target)}
            className="border-outline bg-[#6b2d3c] text-white hover:bg-page-red disabled:opacity-30"
            style={{ order: index * 2, width: px(40), height: px(32), borderWidth: px(2) }}
          >
            {sign}
          </button>
        ))}
        <span style={{ order: 1 }}>
          {page + 1}/{pageCount}
        </span>
      </nav>

      <div aria-live="polite">
        {entries.slice(firstEntry, firstEntry + ENTRIES_PER_PAGE).map((entry, index) => (
          <CatalogEntry key={entry.id} entry={entry} y={ENTRY_TOP + index * ENTRY_HEIGHT} />
        ))}
      </div>
      <div className="bg-[#b9ad8c]" style={box(36, ENTRY_TOP + ENTRY_HEIGHT - 12, 576, 3)} />
      {entries.length === 0 && (
        <OfficeText x={36} y={ENTRY_TOP} size={26} color="#6a5a40">
          Nenhum super catalogado.
        </OfficeText>
      )}
    </article>
  )
}
