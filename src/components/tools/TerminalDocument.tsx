import { useState } from 'react'
import { MIN_QUERY_LENGTH, search, type SearchResult } from '../../engine/search'
import { selectCaseBulletin, useGameStore } from '../../store/gameStore'
import { box, px } from '../office'

const WIDTH = 660
const HEIGHT = 480
const RESULTS_PER_PAGE = 2
const PHOSPHOR = '#6ee893'
const DIM = '#3f9a5c'

function Result({ result }: { result: SearchResult }) {
  const [title, kind, lines] =
    result.kind === 'super'
      ? [
          result.entry.name,
          'SUPER',
          [...result.entry.visualSignatures.map(({ description }) => description), result.entry.catalogNote],
        ]
      : [`${result.rule.code} ${result.rule.title}`, 'CLÁUSULA', [result.rule.text]]
  return (
    <li>
      <h3 className="flex justify-between" style={{ fontSize: px(30), lineHeight: px(32) }}>
        <span className="text-white">{title}</span>
        <span style={{ color: DIM }}>{kind}</span>
      </h3>
      {lines.map((line) => (
        <p key={line} style={{ fontSize: px(24), lineHeight: px(25) }}>
          {line}
        </p>
      ))}
    </li>
  )
}

/** The screen of the search terminal: one box for the whole manual and catalog. */
export function TerminalDocument() {
  const day = useGameStore((state) => state.day)
  const verdicts = useGameStore((state) => state.storyVerdicts)
  const bulletin = useGameStore(selectCaseBulletin)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)

  const results = search(query, day, verdicts, bulletin)
  const pageCount = Math.ceil(results.length / RESULTS_PER_PAGE)
  const firstResult = page * RESULTS_PER_PAGE
  const isReady = query.trim().length >= MIN_QUERY_LENGTH

  return (
    <article
      className="relative border-outline bg-[#c9bd9e] font-terminal"
      style={{ width: px(WIDTH), height: px(HEIGHT), borderWidth: px(4), color: PHOSPHOR }}
    >
      <div
        className="border-outline bg-[#0c2016]"
        style={{ ...box(18, 18, WIDTH - 44, HEIGHT - 74), borderWidth: px(4) }}
      >
        <h2 style={{ ...box(18, 12), fontSize: px(24), lineHeight: 1, color: DIM }}>
          METRO COLLATERAL · BUSCA
        </h2>
        <label
          className="flex items-center"
          style={{ ...box(18, 42, WIDTH - 88), fontSize: px(34), lineHeight: 1, gap: px(10) }}
        >
          <span aria-hidden>&gt;</span>
          <input
            type="text"
            aria-label="Palavra para buscar"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            maxLength={30}
            placeholder="digite uma palavra"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(0)
            }}
            className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-[#3f9a5c]"
          />
        </label>
        <div style={{ ...box(18, 84, WIDTH - 88, 3), backgroundColor: DIM }} />
        <ul
          aria-label="Resultados"
          aria-live="polite"
          className="flex flex-col"
          style={{ ...box(18, 96, WIDTH - 88), gap: px(14) }}
        >
          {results.slice(firstResult, firstResult + RESULTS_PER_PAGE).map((result) => (
            <Result
              key={result.kind === 'super' ? result.entry.id : result.rule.id}
              result={result}
            />
          ))}
        </ul>
        {results.length === 0 && (
          <p style={{ ...box(18, 96), fontSize: px(26), lineHeight: 1, color: DIM }}>
            {isReady ? 'Nada encontrado.' : 'Exemplos: teia, laser, sindicato.'}
          </p>
        )}
      </div>
      <nav
        aria-label="Páginas da busca"
        className="flex items-center justify-between text-page-ink"
        style={{ ...box(22, HEIGHT - 50, WIDTH - 52, 36), fontSize: px(26), lineHeight: 1 }}
      >
        <span>
          {results.length === 1 ? '1 resultado' : `${results.length} resultados`}
        </span>
        {pageCount > 1 && (
          <span className="flex items-center" style={{ gap: px(10) }}>
            {[
              { label: 'Resultados anteriores', sign: '◂', target: page - 1 },
              { label: 'Mais resultados', sign: '▸', target: page + 1 },
            ].map(({ label, sign, target }, index) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                disabled={target < 0 || target >= pageCount}
                data-sound="page"
                onClick={() => setPage(target)}
                className="border-outline bg-[#6f6650] text-white hover:bg-[#8d8268] disabled:opacity-30"
                style={{ order: index * 2, width: px(44), height: px(34), borderWidth: px(2) }}
              >
                {sign}
              </button>
            ))}
            <span style={{ order: 1 }}>
              {page + 1}/{pageCount}
            </span>
          </span>
        )}
      </nav>
    </article>
  )
}
