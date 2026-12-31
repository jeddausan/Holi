import { expect, test } from 'vitest'
import { cardFor } from '../src/lib/bingo'
import { current, nextPattern, PATTERNS, winningCells } from '../src/lib/patterns'

const card = cardFor('STAR', 12345)
const numbers = (cells: readonly number[]) => cells.map(i => card[i % 5][Math.floor(i / 5)]).filter(n => n)

test('the patterns are one line, five letters and five shapes', () => {
  expect(PATTERNS.map(p => p.name)).toEqual(['One line', 'Letter L', 'Letter T', 'Letter V', 'Letter X', 'Letter Y',
    'Plus sign', 'Small square', 'Big square', 'Big diamond', 'Arrowhead'])
  expect(new Set(PATTERNS.map(p => p.id)).size).toBe(11)
  expect(new Set(PATTERNS.map(p => JSON.stringify(p.masks))).size).toBe(11)
})
test('every way of winning needs only 4 or 5 numbers', () => {
  for (const p of PATTERNS) for (const mask of p.masks) {
    const need = mask.filter(i => i !== 12).length // the middle square is free
    expect(need, p.id).toBeGreaterThanOrEqual(4)
    expect(need, p.id).toBeLessThanOrEqual(5)
  }
})
test('each pattern wins with exactly its squares and not with one missing', () => {
  for (const p of PATTERNS) for (const mask of p.masks) {
    const called = numbers(mask)
    expect(winningCells(card, called, p.id), p.id).not.toBeNull()
    for (const skip of called) {
      const fewer = called.filter(n => n !== skip)
      const other = p.masks.some(m => numbers(m).every(n => fewer.includes(n)))
      if (!other) expect(winningCells(card, fewer, p.id), p.id).toBeNull()
    }
  }
})
test('an unknown pattern never wins', () => expect(winningCells(card, card.flat(), 'nope')).toBeNull())
test('patterns are random and none repeats until all of them were played', () => {
  let bag: string[] = [], last = ''
  const seen: string[] = []
  for (let i = 0; i < 33; i++) {
    const next = nextPattern(bag, last)
    expect(next.pattern).not.toBe(last)
    seen.push(next.pattern); bag = next.bag; last = next.pattern
  }
  for (let i = 0; i < 33; i += 11) expect(new Set(seen.slice(i, i + 11)).size).toBe(11)
})
test('a game saved with a removed pattern can still be won', () => {
  expect(current({ pattern: 'full', bag: ['two', 'corners'] })).toEqual({ pattern: 'line', bag: ['corners'] })
  expect(current({ pattern: 'stamp', bag: [] })).toEqual({ pattern: 'stamp', bag: [] })
})
