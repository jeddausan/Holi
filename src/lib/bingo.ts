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

export type Pattern = 'line' | 'corners' | 'full'
export const PATTERNS: Record<Pattern, { name: string; how: string }> = {
  line: { name: 'One line', how: 'Get five in a row, down, across or corner to corner. The middle star is free.' },
  corners: { name: 'Four corners', how: 'Get all four corner numbers.' },
  full: { name: 'Full card', how: 'Get every number on the card. The middle star is free.' },
}

// A game code is four characters; a fifth one says which pattern wins.
export const baseCode = (code: string) => cleanCode(code).slice(0, 4)
export const patternOf = (code: string): Pattern => ({ C: 'corners', F: 'full' } as const)[cleanCode(code)[4] as 'C' | 'F'] ?? 'line'
export const withPattern = (code: string, pattern: Pattern) => baseCode(code) + { line: '', corners: 'C', full: 'F' }[pattern]

export const letterFor = (n: number) => LETTERS[Math.floor((n - 1) / 15)]

const range = (from: number) => Array.from({ length: 15 }, (_, i) => from + i)

/** Five columns of five. 0 is the free square. */
export function cardFor(game: string, card: number): number[][] {
  const rand = seeded(`${baseCode(game)}-${card}`)
  const cols = LETTERS.map((_, i) => shuffle(range(i * 15 + 1), rand).slice(0, 5).sort((a, b) => a - b))
  cols[2][2] = 0
  return cols
}

export const drawOrder = (rand: Rand = Math.random) => shuffle(Array.from({ length: 75 }, (_, i) => i + 1), rand)

/** The numbers that win, without the free square, or null. */
export function winningNumbers(card: number[][], called: readonly number[], pattern: Pattern = 'line'): number[] | null {
  const have = new Set([0, ...called])
  const five = [0, 1, 2, 3, 4]
  const sets = pattern === 'full' ? [card.flat()]
    : pattern === 'corners' ? [[card[0][0], card[4][0], card[0][4], card[4][4]]]
    : [
      ...five.map(c => card[c]),
      ...five.map(r => card.map(col => col[r])),
      five.map(i => card[i][i]),
      five.map(i => card[i][4 - i]),
    ]
  const won = sets.find(set => set.every(n => have.has(n)))
  return won ? won.filter(n => n !== 0) : null
}

export const hasBingo = (card: number[][], called: readonly number[], pattern: Pattern = 'line') =>
  winningNumbers(card, called, pattern) !== null
