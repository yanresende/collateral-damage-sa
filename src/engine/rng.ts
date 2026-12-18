/** Returns a number in [0, 1). */
export type Rng = () => number

/** Deterministic generator (mulberry32): the same seed always yields the same run. */
export function createRng(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

/** Integer in [min, max], both ends included. */
export function randomInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) throw new Error('Cannot pick from an empty list')
  return items[Math.floor(rng() * items.length)]
}

export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(rng, 0, i)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** The item for this turn, going through all of them in random order before starting over. */
export function deal<T>(items: readonly T[], seed: number, turn: number): T {
  const round = Math.floor(turn / items.length)
  return shuffle(createRng(seed + round * 7907), items)[turn % items.length]
}
