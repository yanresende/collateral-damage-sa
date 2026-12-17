import type { ReactNode } from 'react'

interface PrimaryButtonProps {
  onClick: () => void
  className?: string
  children: ReactNode
}

export function PrimaryButton({ onClick, className = '', children }: PrimaryButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`bg-denied px-7 py-5 font-pixel text-sm leading-none text-white bevel-out hover:brightness-125 active:bevel-in ${className}`}
    >
      {children}
    </button>
  )
}
