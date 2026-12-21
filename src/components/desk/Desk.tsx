import { useRef, useState } from 'react'
import { playSound } from '../../audio/sounds'
import { getLandedNotes } from '../../engine/deskNotes'
import { getDayConfig } from '../../engine/economy'
import { getActiveRules } from '../../engine/rules'
import { useConversation } from '../../store/conversation'
import { useBulletinSlip } from '../../store/bulletinSlip'
import {
  selectAiredBulletin,
  selectCaseBulletin,
  selectIsBribePending,
  selectCurrentCase,
  selectLastDismissedIndex,
  useGameStore,
} from '../../store/gameStore'
import type { Verdict } from '../../types/game'
import { box, getPiece, pieceBox, px, type OfficePieceId } from '../office'
import { PieceArt } from '../OfficeSprite'
import { ArchiveDocument } from '../tools/ArchiveDocument'
import { CatalogDocument } from '../tools/CatalogDocument'
import { ManualDocument } from '../tools/ManualDocument'
import { MapDocument } from '../tools/MapDocument'
import { PhoneDocument } from '../tools/PhoneDocument'
import { PolaroidDocument } from '../tools/PolaroidDocument'
import { PriceTableDocument } from '../tools/PriceTableDocument'
import { TerminalDocument } from '../tools/TerminalDocument'
import { ClaimFormDocument } from './ClaimFormDocument'
import { ClausePicker } from './ClausePicker'
import { DeskNotePaper } from './DeskNotePaper'
import { DocumentTray, type ClientPaperId } from './DocumentTray'
import { DraggableDocument } from './DraggableDocument'
import { getHomeNotes } from '../../engine/family'
import { HomeNote } from '../screens/HomeNote'
import { BribeEnvelope } from './BribeEnvelope'
import { BulletinNote } from './BulletinNote'
import { ErrorNotice } from './ErrorNotice'
import { SettlementPicker } from './SettlementPicker'
import { StampDock, type Point } from './StampDock'
import { StampImprint } from './StampImprint'
import { TranscriptDocument } from './TranscriptDocument'
import { BACK_PLACES } from './counterPlaces'
import { ToolShelf, type BackPaperId, type StoredId, type ToggleToolId } from './ToolShelf'

type DocumentId =
  | ClientPaperId
  | 'manual'
  | 'catalog'
  | 'map'
  | 'phone'
  | 'price_table'
  | 'archive'
  | 'terminal'
  | 'notice'
  | 'bulletin'
  | 'home'
  | 'envelope'
  | `note:${string}`
  | 'transcript'

/** Where the current form was stamped. A denial or settlement waits here until picked. */
interface StampMark {
  caseId: string
  x: number
  y: number
  pending?: 'denied' | 'settlement'
}

/** Papers kept on the counter, which can be dropped back there. */
type CounterPaperId = ClientPaperId | StoredId | BackPaperId

/** Size of each paper on the counter, over its size on the desk. */
const COUNTER_SCALES: Record<CounterPaperId, number> = {
  form: 0.235,
  polaroid: 1 / 3,
  map: 0.13,
  manual: 0.12,
  catalog: 0.15,
  transcript: 0.2,
  archive: 0.2,
  price_table: 0.15,
}

/** Where papers can be dragged, in design pixels. */
const DESK_BOX = { x: 408, y: 447, width: 1800, height: 1020 }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function Desk() {
  const claimCase = useGameStore(selectCurrentCase)
  const result = useGameStore((state) => state.results[state.caseIndex] ?? null)
  // The boss's slip about an error arrives with the next client, and stays until put away.
  const lastDismissed = useGameStore(selectLastDismissedIndex)
  const wasWrong = useGameStore((state) => state.results[lastDismissed]?.isCorrect === false)
  const [putAwayNotice, setPutAwayNotice] = useState(-1)
  const day = useGameStore((state) => state.day)
  const caseBulletin = useGameStore(selectCaseBulletin)
  const airedBulletin = useGameStore(selectAiredBulletin)
  const scheduled = useGameStore((state) => state.bulletin)
  const putAwayFrom = useBulletinSlip((state) => state.putAwayFrom)
  const putAway = useBulletinSlip((state) => state.putAway)
  // The note lands on the desk when the bulletin airs, and stays until put away.
  const isNoteOpen = airedBulletin !== null && putAwayFrom !== scheduled
  // The note from home waits on the desk, under the papers, until put away.
  const familyChoices = useGameStore((state) => state.familyChoices)
  const homeNotes = getHomeNotes(day, familyChoices)
  const [isHomeNoteOpen, setIsHomeNoteOpen] = useState(true)
  // The envelope waits on the desk until answered, then says what happened until put away.
  const isBribePending = useGameStore(selectIsBribePending)
  const answerBribe = useGameStore((state) => state.answerBribe)
  const [bribeAnswer, setBribeAnswer] = useState<boolean | null>(null)
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(true)
  // Other papers land during the day, and wait for an answer or to be put away.
  const verdicts = useGameStore((state) => state.storyVerdicts)
  const clock = useGameStore((state) => state.clock)
  const [putAwayNotes, setPutAwayNotes] = useState<string[]>([])
  const [answeredBefore] = useState(verdicts)
  const called = useGameStore((state) => state.cases)
  const notes = getLandedNotes(day, verdicts, clock, called).filter(
    ({ caseId }) => !putAwayNotes.includes(caseId) && !answeredBefore[caseId],
  )
  const decide = useGameStore((state) => state.decide)
  const isShutterDown = useGameStore((state) => state.isShutterDown)
  const triggerPanicShutter = useGameStore((state) => state.triggerPanicShutter)

  const boundsRef = useRef<HTMLDivElement>(null)
  const counterBoundsRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLDivElement>(null)
  /** Back to front. Papers add themselves when they land on the desk. */
  const [stack, setStack] = useState<DocumentId[]>([])
  const [openTools, setOpenTools] = useState<ToggleToolId[]>(['manual'])
  const [armed, setArmed] = useState<Verdict | null>(null)
  const hasRotaryStamp = useGameStore((state) => state.ownedItems.includes('rotary-stamp'))
  const hasUvMagnifier = useGameStore((state) => state.ownedItems.includes('uv-magnifier'))
  // With the rotary stamp, the stamps stay out all day.
  const [isDrawerOpen, setIsDrawerOpen] = useState(hasRotaryStamp)
  /** Papers taken from the tray. Each client's own start there. */
  const [taken, setTaken] = useState<{ caseId: string; papers: ClientPaperId[] } | null>(null)
  const [pull, setPull] = useState<{ paper: CounterPaperId; event: PointerEvent } | null>(null)
  /** The paper held over the counter. */
  const [overCounter, setOverCounter] = useState<CounterPaperId | null>(null)
  /** The stamp being dragged. */
  const [held, setHeld] = useState<Verdict | null>(null)
  /** Where the mark of the stamp in hand would land. */
  const [preview, setPreview] = useState<Point | null>(null)
  const isTranscriptOpen = useConversation((state) => state.isTranscriptOpen)
  const toggleTranscript = useConversation((state) => state.toggleTranscript)
  const [lastMark, setLastMark] = useState<StampMark | null>(null)

  const onDesk = claimCase && taken?.caseId === claimCase.id ? taken.papers : []
  const isFormOnDesk = onDesk.includes('form')
  const isReturned = result !== null && onDesk.length === 0
  const mark = lastMark?.caseId === claimCase?.id ? lastMark : null
  const activeStamp = held ?? armed
  const isCitingClause = mark !== null && mark.pending === 'denied' && result === null
  const isPickingSettlement = mark !== null && mark.pending === 'settlement' && result === null
  const activeRules = getActiveRules(day, caseBulletin)
  const citedRuleId = result?.decision.verdict === 'denied' ? result.decision.citedRuleId : null
  const stampDetail =
    result?.decision.verdict === 'denied'
      ? (activeRules.find(({ id }) => id === citedRuleId)?.code ?? null)
      : result?.decision.verdict === 'settlement'
        ? `${result.decision.rate}%`
        : null
  const drawerPiece: OfficePieceId =
    getDayConfig(day).stamps.length > 3 ? 'gaveta_aberta_4' : 'gaveta_aberta'

  /** Places a paper where the design puts `piece`. */
  const documentProps = (id: DocumentId, piece: OfficePieceId) => ({
    x: getPiece(piece).x,
    y: getPiece(piece).y,
    boundsRef,
    zIndex: stack.indexOf(id) + 1,
    onGrab: () => setStack((current) => [...current.filter((other) => other !== id), id]),
  })

  /** With `event`, the paper of the tool appears already in the hand. */
  const toggleTool = (tool: ToggleToolId | 'transcript', event: PointerEvent | null = null) => {
    setPull(event && { paper: tool as CounterPaperId, event })
    if (tool === 'transcript') toggleTranscript()
    else
      setOpenTools((current) =>
        current.includes(tool) ? current.filter((other) => other !== tool) : [...current, tool],
      )
  }

  const takePaper = (paper: ClientPaperId, event: PointerEvent | null = null) => {
    if (!claimCase) return
    setPull(event && { paper, event })
    setTaken({ caseId: claimCase.id, papers: [...onDesk.filter((other) => other !== paper), paper] })
  }

  const putBack = (paper: ClientPaperId) => {
    if (!claimCase) return
    setTaken({ caseId: claimCase.id, papers: onDesk.filter((other) => other !== paper) })
    playSound('paper')
  }

  /** Left edge of the desk in window pixels; the counter is before it. */
  const getDeskLeft = () => boundsRef.current?.getBoundingClientRect().left ?? 0

  /** A paper that can also be dropped back on the counter. */
  const counterPaperProps = (id: CounterPaperId, piece: OfficePieceId, onPutBack: () => void) => ({
    ...documentProps(id, piece),
    boundsRef: counterBoundsRef,
    grabbedBy: pull?.paper === id ? pull.event : null,
    scale: overCounter === id ? COUNTER_SCALES[id] : 1,
    onMove: (pointerX: number) => setOverCounter(pointerX < getDeskLeft() ? id : null),
    onRelease: (pointerX: number, paper: DOMRect) => {
      if (pointerX >= getDeskLeft()) return Math.max(0, getDeskLeft() - paper.left)
      setOverCounter(null)
      onPutBack()
      return 0
    },
  })

  const clientPaperProps = (id: ClientPaperId, piece: OfficePieceId) =>
    counterPaperProps(id, piece, () => putBack(id))

  const storedProps = (id: StoredId, piece: OfficePieceId) =>
    counterPaperProps(id, piece, () => toggleTool(id))

  /** Whether a point of the window is over the place of a paper at the back of the desk. */
  const isOverBack = (id: BackPaperId, pointerX: number, pointerY: number) => {
    const desk = boundsRef.current?.getBoundingClientRect()
    if (!desk) return false
    const pixel = desk.width / DESK_BOX.width
    const x = DESK_BOX.x + (pointerX - desk.left) / pixel
    const y = DESK_BOX.y + (pointerY - desk.top) / pixel
    const place = BACK_PLACES[id]
    return x >= place.x && x <= place.x + place.width && y >= place.y && y <= place.y + place.height
  }

  /** A paper that can also be dropped back on its object, at the back of the desk. */
  const backPaperProps = (id: BackPaperId) => ({
    ...documentProps(id, 'polaroid'),
    grabbedBy: pull?.paper === id ? pull.event : null,
    scale: overCounter === id ? COUNTER_SCALES[id] : 1,
    onMove: (pointerX: number, pointerY: number) => setOverCounter(isOverBack(id, pointerX, pointerY) ? id : null),
    onRelease: (pointerX: number, _paper: DOMRect, pointerY: number) => {
      setOverCounter(null)
      if (isOverBack(id, pointerX, pointerY)) toggleTool(id)
      return 0
    },
  })

  /** The mark for a stamp at `point` (window coordinates), or null off the form. */
  const getMarkPlace = (point: Point): Point | null => {
    const form = formRef.current?.getBoundingClientRect()
    if (!form) return null
    const x = ((point.x - form.left) / form.width) * 100
    const y = ((point.y - form.top) / form.height) * 100
    if (x < 0 || x > 100 || y < 0 || y > 100) return null
    return { x: clamp(x, 32, 68), y: clamp(y, 12, 88) }
  }

  /** Stamps the form if `point` (window coordinates) is over it; null means its center. */
  const stampAt = (verdict: Verdict, point: Point | null) => {
    setArmed(null)
    setHeld(null)
    setPreview(null)
    const place = point ? getMarkPlace(point) : { x: 50, y: 50 }
    if (!place || !isFormOnDesk || !claimCase || mark) return

    setLastMark({
      caseId: claimCase.id,
      ...place,
      pending: verdict === 'denied' || verdict === 'settlement' ? verdict : undefined,
    })
    setIsDrawerOpen(hasRotaryStamp)
    if (verdict === 'denied' || verdict === 'settlement') playSound('stamp-grab')
    else decide({ verdict })
  }

  return (
    <>
      <ToolShelf
        openTools={openTools}
        isTranscriptOpen={isTranscriptOpen}
        onToggle={(tool) => toggleTool(tool)}
        onPull={toggleTool}
        isListening={claimCase !== null && result === null}
        awaited={overCounter}
        canCallNext={claimCase === null || isReturned}
      />
      <DocumentTray
        claimCase={claimCase}
        verdict={result?.decision.verdict ?? null}
        onDesk={onDesk}
        isReturned={isReturned}
        isLit={overCounter === 'form' || overCounter === 'polaroid'}
        onToggle={(paper) => (onDesk.includes(paper) ? putBack(paper) : takePaper(paper))}
        onPull={takePaper}
      />

      {/* The papers pile up among themselves, below the stamps. */}
      <div
        className="pointer-events-none absolute inset-0 isolate z-40"
        // Papers land from above without crossing the wall.
        style={{ clipPath: `inset(${px(432)} 0 0 0)` }}
      >
        {/* Papers may hang off the desk edges, but never far enough to get lost. */}
        <div ref={boundsRef} style={box(DESK_BOX.x, DESK_BOX.y, DESK_BOX.width, DESK_BOX.height)} />
        {/* What is kept on the counter also reaches it, held by any corner. */}
        <div ref={counterBoundsRef} style={box(-600, 447, 2808, 1020)} />

        {claimCase && isFormOnDesk && (
          <DraggableDocument
            key={claimCase.id}
            ref={formRef}
            {...clientPaperProps('form', 'formulario')}
          >
            <ClaimFormDocument claimCase={claimCase} />
            {mark && result && (
              <StampImprint
                verdict={result.decision.verdict}
                citedCode={stampDetail}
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
                onPointerMove={(event) => setPreview(getMarkPlace({ x: event.clientX, y: event.clientY }))}
                onPointerLeave={() => setPreview(null)}
                className="bg-[#2f8a4c]/10 hover:bg-[#2f8a4c]/20"
                // The paper without its shadow.
                style={{ ...box(0, 0, 600, 600), border: `${px(5)} dashed #2f8a4c` }}
              />
            )}
            {activeStamp && !mark && preview && (
              <StampImprint verdict={activeStamp} citedCode={null} {...preview} isPreview />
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
            {isPickingSettlement && (
              <SettlementPicker
                claimedAmount={claimCase.form.claimedAmount}
                onPick={(rate) => decide({ verdict: 'settlement', rate })}
                onCancel={() => {
                  setLastMark(null)
                  setIsDrawerOpen(true)
                }}
              />
            )}
          </DraggableDocument>
        )}

        {openTools.includes('manual') && (
          <DraggableDocument {...storedProps('manual', 'manual_livro')}>
            <ManualDocument />
          </DraggableDocument>
        )}
        {openTools.includes('catalog') && (
          <DraggableDocument {...storedProps('catalog', 'catalogo_supers')}>
            <CatalogDocument />
          </DraggableDocument>
        )}
        {openTools.includes('map') && (
          <DraggableDocument {...storedProps('map', 'mapa_ocorrencias')}>
            <MapDocument />
          </DraggableDocument>
        )}
        {openTools.includes('phone') && (
          <DraggableDocument {...documentProps('phone', 'polaroid')} x={1060} y={520}>
            <PhoneDocument claimCase={claimCase} />
          </DraggableDocument>
        )}
        {openTools.includes('price_table') && (
          <DraggableDocument {...backPaperProps('price_table')} x={880} y={490}>
            <PriceTableDocument />
          </DraggableDocument>
        )}
        {openTools.includes('archive') && (
          <DraggableDocument {...backPaperProps('archive')} x={860} y={510}>
            <ArchiveDocument />
          </DraggableDocument>
        )}
        {isTranscriptOpen && (
          <DraggableDocument {...storedProps('transcript', 'polaroid')} x={1060} y={500}>
            <TranscriptDocument claimCase={claimCase} verdict={result?.decision.verdict ?? null} />
          </DraggableDocument>
        )}
        {openTools.includes('terminal') && (
          <DraggableDocument {...documentProps('terminal', 'catalogo_supers')} x={1110} y={560}>
            <TerminalDocument />
          </DraggableDocument>
        )}
        {claimCase?.polaroid && onDesk.includes('polaroid') && (
          <DraggableDocument
            key={`polaroid-${claimCase.id}`}
            {...clientPaperProps('polaroid', 'polaroid')}
          >
            <PolaroidDocument
              polaroid={claimCase.polaroid}
              isMagnifierOn={openTools.includes('magnifier')}
              isUvOn={openTools.includes('uv') || (hasUvMagnifier && openTools.includes('magnifier'))}
            />
          </DraggableDocument>
        )}

        {isHomeNoteOpen && homeNotes.length > 0 && (
          <DraggableDocument {...documentProps('home', 'polaroid')} x={520} y={500}>
            <div style={{ width: px(560) }}>
              <HomeNote notes={homeNotes} onClose={() => setIsHomeNoteOpen(false)} />
            </div>
          </DraggableDocument>
        )}
        {isEnvelopeOpen && (isBribePending || bribeAnswer !== null) && (
          <DraggableDocument {...documentProps('envelope', 'polaroid')} x={740} y={540}>
            <BribeEnvelope
              answer={bribeAnswer}
              onAnswer={(isKept) => {
                answerBribe(isKept)
                setBribeAnswer(isKept)
              }}
              onClose={() => setIsEnvelopeOpen(false)}
            />
          </DraggableDocument>
        )}
        {notes.map((note) => (
          <DraggableDocument key={note.caseId} {...documentProps(`note:${note.caseId}`, 'polaroid')} x={720} y={520}>
            <DeskNotePaper note={note} onClose={() => setPutAwayNotes((current) => [...current, note.caseId])} />
          </DraggableDocument>
        ))}
        {airedBulletin && isNoteOpen && (
          <DraggableDocument
            key={`bulletin-${airedBulletin.id}`}
            {...documentProps('bulletin', 'polaroid')}
            x={1060}
            y={470}
            // On top of the papers until grabbed.
            zIndex={stack.includes('bulletin') ? stack.indexOf('bulletin') + 1 : stack.length + 1}
          >
            <BulletinNote bulletin={airedBulletin} onClose={() => scheduled && putAway(scheduled)} />
          </DraggableDocument>
        )}
        {wasWrong && putAwayNotice !== lastDismissed && (
          <DraggableDocument
            key={`notice-${lastDismissed}`}
            {...documentProps('notice', 'polaroid')}
            x={1080}
            y={640}
          >
            <ErrorNotice onClose={() => setPutAwayNotice(lastDismissed)} />
          </DraggableDocument>
        )}
      </div>

      {((claimCase?.shutter && (!result || isShutterDown)) || (claimCase?.panic && !result)) && (
        <button
          type="button"
          onClick={() => {
            if (!isShutterDown) {
              playSound('alarm')
              triggerPanicShutter()
            }
          }}
          className={`flex items-center justify-center border-outline font-display text-[#fff5e6] ${
            isShutterDown ? 'bg-[#3c4a3e]' : 'office-blink bg-[#b8201a] hover:brightness-110'
          }`}
          style={{
            ...box(18, 376, 408, 48),
            zIndex: 49,
            borderWidth: px(4),
            fontSize: px(28),
            lineHeight: 1,
          }}
        >
          {isShutterDown ? 'PERSIANA DE AÇO BAIXADA' : 'BOTÃO DE PÂNICO — BAIXAR PERSIANA'}
        </button>
      )}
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
        style={pieceBox(isDrawerOpen ? drawerPiece : 'aba_carimbos')}
      >
        <PieceArt file={getPiece(isDrawerOpen ? drawerPiece : 'aba_carimbos').file} />
        {!isDrawerOpen && (
          <span className="relative font-display" style={{ fontSize: px(24), lineHeight: 1 }}>
            CARIMBOS ▾
          </span>
        )}
      </button>
      {isDrawerOpen && (
        <StampDock
          active={activeStamp}
          isDisabled={!isFormOnDesk || mark !== null}
          onArm={setArmed}
          onHold={setHeld}
          onMove={(point) => setPreview(getMarkPlace(point))}
          overForm={preview && held}
          onDrop={stampAt}
        />
      )}
    </>
  )
}
