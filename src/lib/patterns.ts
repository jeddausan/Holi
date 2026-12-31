import { shuffle, type Rand } from './random'

/** A square is row * 5 + column. A pattern wins when every square of any one mask is called. */
export type Pattern = { id: string; name: string; how: string; masks: number[][] }

const picture = (rows: string) => [[...rows.replace(/\//g, '')].flatMap((ch, i) => (ch === '#' ? [i] : []))]
const five = [0, 1, 2, 3, 4]
const lines = [
  ...five.map(r => five.map(c => r * 5 + c)),
  ...five.map(c => five.map(r => r * 5 + c)),
  five.map(i => i * 6),
  five.map(i => i * 4 + 4),
]
const stamps = [0, 3, 15, 18].map(i => [i, i + 1, i + 5, i + 6])

const p = (id: string, name: string, how: string, masks: number[][]): Pattern => ({ id, name, how, masks })

// Each needs only 4 or 5 numbers, so a round is quick.
// Letters and shapes that need only 4 or 5 numbers, so a round is quick.
export const PATTERNS: Pattern[] = [
  p('line', 'One line', 'Five in a row: down, across or corner to corner.', lines),
  p('smalll', 'Letter L', 'A small L around the middle.', picture('...../.#.../.#.../.###./.....')),
  p('smallt', 'Letter T', 'A small T around the middle.', picture('...../.###./..#../..#../.....')),
  p('v', 'Letter V', 'The top corners and a slant down to the middle.', picture('#...#/.#.#./..#../...../.....')),
  p('smallx', 'Letter X', 'A small X around the middle.', picture('...../.#.#./..#../.#.#./.....')),
  p('y', 'Letter Y', 'Two arms to the middle, then straight down.', picture('...../.#.#./..#../..#../..#..')),
  p('kite', 'Plus sign', 'The four squares touching the middle.', picture('...../..#../.###./..#../.....')),
  p('stamp', 'Small square', 'A block of 2 by 2 in any corner.', stamps),
  p('corners', 'Big square', 'The four corner numbers.', picture('#...#/...../...../...../#...#')),
  p('points', 'Big diamond', 'The middle square of each side.', picture('..#../...../#...#/...../..#..')),
  p('arrowhead', 'Arrowhead', 'A point at the top, opening to both sides.', picture('..#../.#.#./#...#/...../.....')),
]

export const patternById = (id: string) => PATTERNS.find(x => x.id === id)

/** The squares that win on this card, or null. The middle square is always free. */
export function winningCells(card: number[][], called: readonly number[], id: string): number[] | null {
  const have = new Set([0, ...called])
  return patternById(id)?.masks.find(mask => mask.every(i => have.has(card[i % 5][Math.floor(i / 5)]))) ?? null
}

/** How many more numbers this card needs for the pattern. */
export function toGo(card: number[][], marked: readonly number[], id: string): number {
  const have = new Set([0, ...marked])
  return Math.min(25, ...(patternById(id)?.masks ?? []).map(mask => mask.filter(i => !have.has(card[i % 5][Math.floor(i / 5)])).length))
}

/** A game saved before a pattern was removed moves to patterns that still exist. */
export const current = (game: { pattern: string; bag: string[] }) =>
  ({ pattern: patternById(game.pattern) ? game.pattern : 'line', bag: game.bag.filter(id => patternById(id)) })

/** Draws from a bag of all patterns, so none comes back until each was played. */
export function nextPattern(bag: readonly string[], last: string, rand: Rand = Math.random): { pattern: string; bag: string[] } {
  let rest = [...bag]
  if (!rest.length) {
    rest = shuffle(PATTERNS.map(x => x.id), rand)
    if (rest[0] === last) rest.push(rest.shift()!)
  }
  const pattern = rest.shift()!
  return { pattern, bag: rest }
}
