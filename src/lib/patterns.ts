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
const twoLines = lines.flatMap((a, i) => lines.slice(i + 1).map(b => [...new Set([...a, ...b])]))
const stamps = [0, 3, 15, 18].map(i => [i, i + 1, i + 5, i + 6])

const p = (id: string, name: string, how: string, masks: number[][]): Pattern => ({ id, name, how, masks })

export const PATTERNS: Pattern[] = [
  p('line', 'One line', 'Five in a row: down, across or corner to corner.', lines),
  p('two', 'Two lines', 'Any two full lines. They may cross.', twoLines),
  p('corners', 'Four corners', 'The four corner numbers.', picture('#...#/...../...../...../#...#')),
  p('stamp', 'Postage stamp', 'A block of 2 by 2 in any corner.', stamps),
  p('x', 'Letter X', 'Both lines from corner to corner.', picture('#...#/.#.#./..#../.#.#./#...#')),
  p('plus', 'Plus sign', 'The middle row and the middle column.', picture('..#../..#../#####/..#../..#..')),
  p('t', 'Letter T', 'The top row and the middle column.', picture('#####/..#../..#../..#../..#..')),
  p('l', 'Letter L', 'The left column and the bottom row.', picture('#..../#..../#..../#..../#####')),
  p('u', 'Letter U', 'Both sides and the bottom row.', picture('#...#/#...#/#...#/#...#/#####')),
  p('h', 'Letter H', 'Both sides and the middle row.', picture('#...#/#...#/#####/#...#/#...#')),
  p('i', 'Letter I', 'Top row, middle column and bottom row.', picture('#####/..#../..#../..#../#####')),
  p('z', 'Letter Z', 'Top row, a slant and the bottom row.', picture('#####/...#./..#../.#.../#####')),
  p('n', 'Letter N', 'Both sides and the slant between them.', picture('#...#/##..#/#.#.#/#..##/#...#')),
  p('e', 'Letter E', 'The left column with the top, middle and bottom rows.', picture('#####/#..../#####/#..../#####')),
  p('frame', 'Picture frame', 'All the squares around the edge.', picture('#####/#...#/#...#/#...#/#####')),
  p('ring', 'Small frame', 'The eight squares around the middle.', picture('...../.###./.#.#./.###./.....')),
  p('diamond', 'Diamond', 'A diamond shape.', picture('..#../.#.#./#...#/.#.#./..#..')),
  p('arrow', 'Arrow', 'An arrow pointing up.', picture('..#../.###./#.#.#/..#../..#..')),
  p('pyramid', 'Pyramid', 'One in row two, three in row three, five in row four.', picture('...../..#../.###./#####/.....')),
  p('full', 'Full card', 'Every number on the card.', picture('#####/#####/#####/#####/#####')),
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
