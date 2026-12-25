import { seeded, shuffle, type Rand } from './random'

export const LETTERS = ['B', 'I', 'N', 'G', 'O']
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
export const cardNumber = (rand: Rand = Math.random) => 10000 + Math.floor(rand() * 90000)
export function cardChoices(count: number, rand: Rand = Math.random): number[] {
  const picks = new Set<number>()
  while (picks.size < count) picks.add(cardNumber(rand))
  return [...picks]
}
export const isCardNumber = (n: number) => Number.isInteger(n) && n >= 10000 && n <= 99999

/** The game code in a link. Chat apps may encode spaces in it. */
export function codeFromHash(raw: string): string {
  try { return cleanCode(decodeURIComponent(raw)) } catch { return cleanCode(raw) }
}

export const letterFor = (n: number) => LETTERS[Math.floor((n - 1) / 15)]

const range = (from: number) => Array.from({ length: 15 }, (_, i) => from + i)

/** Five columns of five. 0 is the free square. */
export function cardFor(game: string, card: number): number[][] {
  const rand = seeded(`${cleanCode(game)}-${card}`)
  const cols = LETTERS.map((_, i) => shuffle(range(i * 15 + 1), rand).slice(0, 5).sort((a, b) => a - b))
  cols[2][2] = 0
  return cols
}

