import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

/** Drops a paper onto the table when the screen opens. */
export function PaperDrop({
  delay = 0,
  className,
  children,
}: {
  delay?: number
  className?: string
  children: ReactNode
}) {
  return (
    <motion.div
      initial={{ y: '-120%' }}
      animate={{ y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut', delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
