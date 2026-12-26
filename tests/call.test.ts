import { expect, test } from 'vitest'
import { callLine, winLine } from '../src/lib/call'

test('a number is called in plain English', () => {
  expect(callLine(12)).toBe('B. 12')
  expect(callLine(75)).toBe('O. 75')
})
test('the winner is announced in plain English', () => {
  expect(winLine(['Ben'])).toBe('Bingo! The winner is Ben')
  expect(winLine(['Ben', 'Cara'])).toBe('Bingo! The winners are Ben and Cara')
})
