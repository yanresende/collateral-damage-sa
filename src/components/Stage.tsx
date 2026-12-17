import type { ReactNode } from 'react'

/** The 16:9 game area. 80x45rem always fits the window (see `html` in index.css). */
export function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh items-center justify-center overflow-clip">
      <div className="relative h-[45rem] w-[80rem] shrink-0 overflow-clip select-none">
        {children}
      </div>
    </div>
  )
}
