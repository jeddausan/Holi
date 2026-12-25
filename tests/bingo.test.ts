import { expect, test } from 'vitest'
import { cardFor, cleanCode } from '../src/lib/bingo'

const inRange = (col: number[], i: number) => col.every(n => n === 0 || (n > i * 15 && n <= (i + 1) * 15))

test('a card has five columns in their ranges, a free centre and no repeats', () => {
  const card = cardFor('STAR', 7)
  expect(card).toHaveLength(5)
  card.forEach((col, i) => { expect(col).toHaveLength(5); expect(inRange(col, i)).toBe(true) })
  expect(card[2][2]).toBe(0)
  expect(new Set(card.flat()).size).toBe(25)
})

test('the same game and card number always give the same card', () => {
  expect(cardFor(' st ar ', 7)).toEqual(cardFor('STAR', 7))
  expect(cardFor('STAR', 8)).not.toEqual(cardFor('STAR', 7))
  expect(cardFor('MOON', 7)).not.toEqual(cardFor('STAR', 7))
})

test('codes are cleaned', () => expect(cleanCode(' ab-12 !')).toBe('AB12'))

