import { expect, test } from 'vitest'
import { cardChoices, cardFor, isCardNumber } from '../src/lib/bingo'

test('a player is offered three different cards', () => {
  const stuck = [0.1, 0.1, 0.1, 0.2, 0.3]
  let i = 0
  const picks = cardChoices(3, () => stuck[i++])
  expect(new Set(picks).size).toBe(3)
  expect(picks.every(isCardNumber)).toBe(true)
})
test('every letter has five places, the middle N being the free star', () => {
  for (const n of cardChoices(3)) {
    const card = cardFor('STAR', n)
    expect(card.map(col => col.length)).toEqual([5, 5, 5, 5, 5])
    expect(card.flat().filter(x => x === 0)).toHaveLength(1)
  }
})
