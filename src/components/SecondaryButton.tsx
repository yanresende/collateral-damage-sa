import type { ReactNode } from 'react'

interface SecondaryButtonProps {
  onClick: () => void
  autoFocus?: boolean
  children: ReactNode
}

export function SecondaryButton({ onClick, autoFocus, children }: SecondaryButtonProps) {
  return (
    <button
      type="button"
      autoFocus={autoFocus}
      onClick={onClick}
      className="bg-metal px-7 py-5 font-pixel text-sm leading-none text-white bevel-out hover:bg-metal-light active:bevel-in"
    >
      {children}
    </button>
  )
}
