import { expect, test } from 'vitest'
import { cardFor } from '../src/lib/bingo'
import { nextPattern, PATTERNS, winningCells } from '../src/lib/patterns'

const card = cardFor('STAR', 12345)
const numbers = (cells: readonly number[]) => cells.map(i => card[i % 5][Math.floor(i / 5)]).filter(n => n)

test('there are 20 different patterns', () => {
  expect(PATTERNS).toHaveLength(20)
  expect(new Set(PATTERNS.map(p => p.id)).size).toBe(20)
  expect(new Set(PATTERNS.map(p => p.name)).size).toBe(20)
  expect(new Set(PATTERNS.map(p => JSON.stringify(p.masks))).size).toBe(20)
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
test('patterns are random and none repeats until all 20 were played', () => {
  let bag: string[] = [], last = ''
  const seen: string[] = []
  for (let i = 0; i < 60; i++) {
    const next = nextPattern(bag, last)
    expect(next.pattern).not.toBe(last)
    seen.push(next.pattern); bag = next.bag; last = next.pattern
  }
  for (let i = 0; i < 60; i += 20) expect(new Set(seen.slice(i, i + 20)).size).toBe(20)
})
