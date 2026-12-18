import { create } from 'zustand'

/** What is in the speech bubble: the last line spoken, what the inspector asks, the answer, or nothing. */
type Focus = 'line' | 'question' | 'reply' | 'silence'

interface ConversationState {
  /** How many lines the client at the booth has said. Not saved: they start over with the page. */
  spoken: number
  focus: Focus
  isTranscriptOpen: boolean
  start: () => void
  /** Goes on to the next of `total` lines, or stops talking. */
  advance: (total: number) => void
  /** The inspector asks, the client answers, and then picks up where they stopped. */
  interrupt: () => void
  toggleTranscript: () => void
}

export const useConversation = create<ConversationState>()((set) => ({
  spoken: 1,
  focus: 'line',
  isTranscriptOpen: false,
  start: () => set({ spoken: 1, focus: 'line' }),
  advance: (total) =>
    set(({ spoken, focus }) => {
      if (focus === 'question') return { focus: 'reply' }
      return spoken < total ? { spoken: spoken + 1, focus: 'line' } : { focus: 'silence' }
    }),
  interrupt: () => set({ focus: 'question' }),
  toggleTranscript: () => set(({ isTranscriptOpen }) => ({ isTranscriptOpen: !isTranscriptOpen })),
}))
