import { useRef, useState } from 'react'
import { playSound } from '../../audio/sounds'
import { getActiveRules } from '../../engine/rules'
import { selectCurrentCase, useGameStore } from '../../store/gameStore'
import type { Verdict } from '../../types/game'
import { box, getPiece, pieceBox, px, type OfficePieceId } from '../office'
import { PieceArt } from '../OfficeSprite'
import { CatalogDocument } from '../tools/CatalogDocument'
import { ManualDocument } from '../tools/ManualDocument'
import { MapDocument } from '../tools/MapDocument'
import { PolaroidDocument } from '../tools/PolaroidDocument'
import { ClaimFormDocument } from './ClaimFormDocument'
import { ClausePicker } from './ClausePicker'
import { DraggableDocument } from './DraggableDocument'
import { ErrorNotice } from './ErrorNotice'
import { StampDock, type Point } from './StampDock'
import { StampImprint } from './StampImprint'
import { ToolShelf, type ToggleToolId } from './ToolShelf'

type DocumentId = 'form' | 'polaroid' | 'manual' | 'catalog' | 'map' | 'notice'

/** Where the current form was stamped. A denial waits here until a clause is cited. */
interface StampMark {
  caseId: string
  x: number
  y: number
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function Desk() {
  const claimCase = useGameStore(selectCurrentCase)
  const result = useGameStore((state) => state.results[state.caseIndex] ?? null)
  const errorCount = useGameStore(
    (state) => state.results.filter(({ isCorrect }) => !isCorrect).length,
  )
  const day = useGameStore((state) => state.day)
  const decide = useGameStore((state) => state.decide)

  const boundsRef = useRef<HTMLDivElement>(null)
  const photoBoundsRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLDivElement>(null)
  /** Back to front. Papers add themselves when they land on the desk. */
  const [stack, setStack] = useState<DocumentId[]>([])
  const [openTools, setOpenTools] = useState<ToggleToolId[]>(['manual'])
  const [armed, setArmed] = useState<Verdict | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  /** The photo starts in the tray, and goes back there with each client. */
  const [openPhotoId, setOpenPhotoId] = useState<string | null>(null)
  const [photoPull, setPhotoPull] = useState<PointerEvent | null>(null)
  const [isTrayLit, setIsTrayLit] = useState(false)
  /** The stamp being dragged. */
  const [held, setHeld] = useState<Verdict | null>(null)
  const [lastMark, setLastMark] = useState<StampMark | null>(null)

  const isPhotoOpen = claimCase !== null && openPhotoId === claimCase.id
  const mark = lastMark?.caseId === claimCase?.id ? lastMark : null
  const activeStamp = held ?? armed
  const isCitingClause = mark !== null && result === null
  const activeRules = getActiveRules(day)
  const citedRuleId = result?.decision.verdict === 'denied' ? result.decision.citedRuleId : null

  /** Places a paper where the design puts `piece`. */
  const documentProps = (id: DocumentId, piece: OfficePieceId) => ({
    x: getPiece(piece).x,
    y: getPiece(piece).y,
    boundsRef,
    zIndex: stack.indexOf(id) + 1,
    onGrab: () => setStack((current) => [...current.filter((other) => other !== id), id]),
  })

  const toggleTool = (tool: ToggleToolId) =>
    setOpenTools((current) =>
      current.includes(tool) ? current.filter((other) => other !== tool) : [...current, tool],
    )

  const setPhoto = (isOpen: boolean, pull: PointerEvent | null = null) => {
    setPhotoPull(pull)
    setIsTrayLit(false)
    setOpenPhotoId(isOpen && claimCase ? claimCase.id : null)
  }

  /** Left edge of the desk in window pixels; the tray and the tools are before it. */
  const getDeskLeft = () => boundsRef.current?.getBoundingClientRect().left ?? 0

  /** Stamps the form if `point` (window coordinates) is over it; null means its center. */
  const stampAt = (verdict: Verdict, point: Point | null) => {
    setArmed(null)
    setHeld(null)
    const form = formRef.current?.getBoundingClientRect()
    if (!form || !claimCase || mark) return

    const x = point ? ((point.x - form.left) / form.width) * 100 : 50
    const y = point ? ((point.y - form.top) / form.height) * 100 : 50
    if (x < 0 || x > 100 || y < 0 || y > 100) return

    setLastMark({ caseId: claimCase.id, x: clamp(x, 32, 68), y: clamp(y, 12, 88) })
    setIsDrawerOpen(false)
    if (verdict === 'denied') playSound('stamp-grab')
    else decide({ verdict })
  }

  return (
    <>
      <ToolShelf
        openTools={openTools}
        onToggle={toggleTool}
        isPhotoOpen={isPhotoOpen}
        isTrayLit={isTrayLit}
        onTogglePhoto={() => setPhoto(!isPhotoOpen)}
        onPullPhoto={(event) => setPhoto(true, event)}
      />

      {/* The papers pile up among themselves, below the stamps. */}
      <div
        className="pointer-events-none absolute inset-0 isolate z-40"
        // Papers land from above without crossing the wall.
        style={{ clipPath: `inset(${px(432)} 0 0 0)` }}
      >
        {/* Papers may hang off the desk edges, but never far enough to get lost. */}
        <div ref={boundsRef} style={box(408, 447, 1800, 1020)} />
        {/* The photo may also go back to the tray. */}
        <div ref={photoBoundsRef} style={box(-210, 447, 2418, 1020)} />

        {claimCase && (
          <DraggableDocument
            key={claimCase.id}
            ref={formRef}
            {...documentProps('form', 'formulario')}
          >
            <ClaimFormDocument claimCase={claimCase} />
            {mark && result && (
              <StampImprint
                verdict={result.decision.verdict}
                citedCode={activeRules.find(({ id }) => id === citedRuleId)?.code ?? null}
                x={mark.x}
                y={mark.y}
              />
            )}
            {activeStamp && !mark && (
              <button
                type="button"
                aria-label="Carimbar o formulário"
                data-sound="none"
                onClick={(event) =>
                  // Keyboard clicks have no position (detail is 0): stamp the center.
                  stampAt(activeStamp, event.detail > 0 ? { x: event.clientX, y: event.clientY } : null)
                }
                className="bg-[#2f8a4c]/10 hover:bg-[#2f8a4c]/20"
                // The paper without its shadow.
                style={{ ...box(0, 0, 600, 600), border: `${px(5)} dashed #2f8a4c` }}
              />
            )}
            {isCitingClause && (
              <ClausePicker
                rules={activeRules}
                onPick={(citedRuleId) => decide({ verdict: 'denied', citedRuleId })}
                onCancel={() => {
                  setLastMark(null)
                  setIsDrawerOpen(true)
                }}
              />
            )}
          </DraggableDocument>
        )}

        {openTools.includes('manual') && (
          <DraggableDocument {...documentProps('manual', 'manual_livro')}>
            <ManualDocument />
          </DraggableDocument>
        )}
        {openTools.includes('catalog') && (
          <DraggableDocument {...documentProps('catalog', 'catalogo_supers')}>
            <CatalogDocument />
          </DraggableDocument>
        )}
        {openTools.includes('map') && (
          <DraggableDocument {...documentProps('map', 'mapa_ocorrencias')}>
            <MapDocument />
          </DraggableDocument>
        )}
        {claimCase?.polaroid && isPhotoOpen && (
          <DraggableDocument
            key={`polaroid-${claimCase.id}`}
            {...documentProps('polaroid', 'polaroid')}
            boundsRef={photoBoundsRef}
            grabbedBy={photoPull}
            isSmall={isTrayLit}
            onMove={(pointerX) => setIsTrayLit(pointerX < getDeskLeft())}
            onRelease={(pointerX, paper) => {
              if (pointerX >= getDeskLeft()) return Math.max(0, getDeskLeft() - paper.left)
              setPhoto(false)
              playSound('paper')
              return 0
            }}
          >
            <PolaroidDocument
              polaroid={claimCase.polaroid}
              claimedSuperId={claimCase.form.claimedSuperId}
              isMagnifierOn={openTools.includes('magnifier')}
            />
          </DraggableDocument>
        )}

        {claimCase && result && !result.isCorrect && (
          <DraggableDocument
            key={`notice-${claimCase.id}`}
            {...documentProps('notice', 'polaroid')}
            x={1080}
            y={640}
          >
            <ErrorNotice claimCase={claimCase} errorCount={errorCount} />
          </DraggableDocument>
        )}
      </div>

      {/* Open, the drawer itself is what closes it. */}
      <button
        type="button"
        aria-label="CARIMBOS"
        aria-expanded={isDrawerOpen}
        onClick={() => {
          setArmed(null)
          setIsDrawerOpen(!isDrawerOpen)
        }}
        className="text-[#f1e4c4] hover:text-[#ffb13a]"
        style={pieceBox(isDrawerOpen ? 'gaveta_aberta' : 'aba_carimbos')}
      >
        <PieceArt file={getPiece(isDrawerOpen ? 'gaveta_aberta' : 'aba_carimbos').file} />
        {!isDrawerOpen && (
          <span className="relative font-display" style={{ fontSize: px(24), lineHeight: 1 }}>
            CARIMBOS ▾
          </span>
        )}
      </button>
      {isDrawerOpen && (
        <StampDock
          active={activeStamp}
          isDisabled={!claimCase || mark !== null}
          onArm={setArmed}
          onHold={setHeld}
          onDrop={stampAt}
        />
      )}
    </>
  )
}
