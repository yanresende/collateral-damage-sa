import { motion } from 'framer-motion'
import type { Verdict } from '../../types/game'
import { px } from '../office'
import { VERDICT_STYLES } from '../verdicts'

interface StampImprintProps {
  verdict: Verdict
  citedCode: string | null
  /** Center of the mark, as a percentage of the form. */
  x: number
  y: number
  /** Where the stamp being held would land. */
  isPreview?: boolean
}

export function StampImprint({ verdict, citedCode, x, y, isPreview = false }: StampImprintProps) {
  const { label, ink } = VERDICT_STYLES[verdict]

  return (
    <div
      aria-hidden={isPreview}
      data-preview={isPreview || undefined}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 mix-blend-multiply"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <motion.p
        initial={isPreview ? false : { scale: 1.8, opacity: 0, rotate: -8 }}
        animate={{ scale: 1, opacity: isPreview ? 0.6 : 0.85, rotate: -8 }}
        transition={{ duration: 0.12, ease: 'easeIn' }}
        className="font-display whitespace-nowrap"
        style={{
          color: ink,
          border: `${px(6)} solid ${ink}`,
          outline: `${px(3)} solid ${ink}`,
          outlineOffset: px(5),
          padding: `${px(6)} ${px(20)}`,
          fontSize: px(76),
          lineHeight: 1,
        }}
      >
        {label}
        {citedCode && ` ${citedCode}`}
      </motion.p>
    </div>
  )
}
