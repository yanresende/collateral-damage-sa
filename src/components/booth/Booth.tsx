import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { selectAbsence, selectCurrentCase, selectShutOut, selectShutter, selectWaitingClients, useGameStore } from '../../store/gameStore'
import { box, getPiece, getSpriteUrl, pieceBox, px } from '../office'
import { OfficeSprite, OfficeText } from '../OfficeSprite'
import { VERDICT_MOODS } from '../verdicts'
import { BoothPortrait } from './ClaimantPortrait'
import { DialogueBox } from './DialogueBox'

export function Booth({ isPaused }: { isPaused: boolean }) {
  const claimCase = useGameStore(selectCurrentCase)
  const verdict = useGameStore((state) => state.results[state.caseIndex]?.decision.verdict ?? null)
  const hasArmoredGlass = useGameStore((state) => state.ownedItems.includes('armored-glass'))
  const waiting = useGameStore(selectWaitingClients)
  const shutOut = useGameStore(selectShutOut)
  const absence = useGameStore(selectAbsence)
  const shutter = useGameStore(selectShutter)

  return (
    <>
      <OfficeSprite id="guiche_moldura" />
      {/* One leaves before the next comes in, both behind the glass. Whoever was there stays put. */}
      <MotionConfig reducedMotion="user">
        <div className="pointer-events-none overflow-clip" style={{ ...pieceBox('guiche_vidro_e_bancada'), zIndex: getPiece('dona_marlene').z }}>
          <AnimatePresence mode="wait" initial={false}>
            {claimCase && (
              <BoothPortrait
                key={claimCase.id}
                claimant={claimCase.claimant}
                mood={verdict && VERDICT_MOODS[verdict]}
                face={verdict ? claimCase.faceAfter?.[verdict] : undefined}
              />
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
      <OfficeSprite id="guiche_vidro_e_bancada" />
      {hasArmoredGlass && (
        <img
          src={getSpriteUrl('cliente/vidro_blindado.png')}
          alt=""
          draggable={false}
          className="pointer-events-none max-w-none"
          style={pieceBox('guiche_vidro_e_bancada')}
        />
      )}
      {shutOut?.panic && (
        <div
          className="pointer-events-none overflow-clip"
          style={{ ...pieceBox('guiche_vidro_e_bancada'), zIndex: getPiece('guiche_vidro_e_bancada').z + 1 }}
        >
          <motion.div
            role="status"
            className="flex size-full items-center justify-center text-center font-display text-[#f3ead6]"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.35, ease: 'easeIn' }}
            style={{
              padding: px(30),
              fontSize: px(30),
              lineHeight: 1.1,
              background: `repeating-linear-gradient(#5d666b 0 ${px(6)}, #454d52 ${px(6)} ${px(24)}, #2c3236 ${px(24)} ${px(30)})`,
            }}
          >
            <span className="bg-[#1d2224]" style={{ padding: `${px(8)} ${px(12)}` }}>
              {shutOut.panic.text}
            </span>
          </motion.div>
        </div>
      )}
      {shutter && (
        <div
          className="pointer-events-none overflow-clip"
          style={{ ...pieceBox('guiche_vidro_e_bancada'), zIndex: getPiece('guiche_vidro_e_bancada').z + 1 }}
        >
          {/* Lowered over the face, but not to the counter: the papers still pass under it. */}
          <motion.div
            role="status"
            className="flex h-[62%] w-full items-end justify-start font-display text-[#f3ead6]"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.35, ease: 'easeIn' }}
            style={{
              padding: `0 0 ${px(14)} ${px(30)}`,
              fontSize: px(26),
              lineHeight: 1.1,
              background: `repeating-linear-gradient(#5d666b 0 ${px(6)}, #454d52 ${px(6)} ${px(24)}, #2c3236 ${px(24)} ${px(30)})`,
            }}
          >
            <span className="bg-[#1d2224]" style={{ padding: `${px(6)} ${px(10)}` }}>
              {shutter.text}
            </span>
          </motion.div>
        </div>
      )}
      {absence && (
        <div
          role="status"
          className="pointer-events-none flex items-center justify-center text-center font-display text-[#f3ead6]"
          style={{
            ...pieceBox('guiche_vidro_e_bancada'),
            zIndex: getPiece('guiche_vidro_e_bancada').z + 1,
            padding: px(40),
            fontSize: px(30),
            lineHeight: 1.2,
          }}
        >
          {absence}
        </div>
      )}
      {/* Above the window, since the speech bubble reaches over it. */}
      <div style={{ ...box(0, 0), zIndex: 25 }}>
        <OfficeText
          x={300}
          y={101}
          width={108}
          size={25}
          font="display"
          color="#ffb13a"
          className="text-center"
        >
          FILA: {waiting}
        </OfficeText>
        {claimCase && (
          <DialogueBox key={claimCase.id} claimCase={claimCase} verdict={verdict} isPaused={isPaused} />
        )}
      </div>
    </>
  )
}
