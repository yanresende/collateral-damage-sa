import { familyData } from '../../data'
import type { ReactNode } from 'react'
import type { HomeNote as Note } from '../../types/game'

/** School paper: blue lines and a red margin, like the drawings. */
const SCHOOL_PAPER = {
  backgroundColor: '#fbf8ee',
  backgroundImage:
    'linear-gradient(90deg, transparent 1.4rem, #efb3b3 1.4rem, #efb3b3 1.55rem, transparent 1.55rem), repeating-linear-gradient(transparent 0 1.5rem, #c9d8ec 1.5rem 1.5625rem)',
}

/** Notes from home, signed one by one. */
export function HomeNote({
  notes,
  title = familyData.noteTitle,
  footer,
  onClose,
}: {
  notes: (Note & { action?: ReactNode })[]
  title?: string
  footer?: string
  /** On the desk, the note can be put away. */
  onClose?: () => void
}) {
  return (
    <article
      aria-label={title}
      className="relative -rotate-1 py-4 pr-5 pl-9 text-ink paper-shadow"
      style={SCHOOL_PAPER}
    >
      {onClose && (
        <button
          type="button"
          aria-label="Guardar o bilhete de casa"
          onClick={onClose}
          className="absolute top-2 right-3 font-display text-3xl leading-none text-[#3a72d0] hover:brightness-125"
        >
          X
        </button>
      )}
      <h2 className="font-pixel text-xs leading-none text-[#3a72d0]">{title}</h2>
      {notes.map(({ from, text, action }) => (
        <div key={text} className="mt-2">
          <p className="text-xl leading-tight">
            {text} <span className="whitespace-nowrap text-[#3a72d0]">— {from}</span>
          </p>
          {action}
        </div>
      ))}
      {footer && <p className="mt-3 text-lg leading-tight text-[#6a6a74]">{footer}</p>}
    </article>
  )
}
