import { expect, test } from 'vitest'
import { baseCode, cardFor, hasBingo, patternOf, withPattern } from '../src/lib/bingo'
import { addWinner, load } from '../src/lib/store'

const card = cardFor('STAR', 12345)
const corners = [card[0][0], card[0][4], card[4][0], card[4][4]]

test('four corners wins only that game', () => {
  expect(hasBingo(card, corners, 'corners')).toBe(true)
  expect(hasBingo(card, corners, 'line')).toBe(false)
  expect(hasBingo(card, corners.slice(1), 'corners')).toBe(false)
  expect(hasBingo(card, card[0], 'corners')).toBe(false)
})
test('full card needs every number', () => {
  const all = card.flat().filter(n => n)
  expect(hasBingo(card, all, 'full')).toBe(true)
  expect(hasBingo(card, all.slice(1), 'full')).toBe(false)
})
test('the code carries the pattern, so typed codes and links agree', () => {
  expect(patternOf('STAR')).toBe('line')
  expect(patternOf(withPattern('STAR', 'corners'))).toBe('corners')
  expect(patternOf(withPattern('STARC', 'full'))).toBe('full')
  expect(withPattern('STARF', 'line')).toBe('STAR')
})
test('changing the pattern keeps everyone\'s card', () => {
  expect(baseCode('STARF')).toBe('STAR')
  expect(cardFor('STARF', 12345)).toEqual(card)
})
test('a card is announced once, and the newest name is kept', () => {
  const one = addWinner([], 12345, ' Ana ')
  expect(one).toEqual([{ card: 12345, name: 'Ana' }])
  expect(addWinner(one, 12345, 'Ben')).toEqual([{ card: 12345, name: 'Ben' }])
})
test('saved winners are cleaned and the voice starts on', () => {
  const s = load({ getItem: () => '{"winners":[{"card":12345,"name":"Ana"},{"card":1},null,"x"]}' })
  expect(s.winners).toEqual([{ card: 12345, name: 'Ana' }])
  expect(s.voice).toBe(true)
  expect(load({ getItem: () => '{"voice":false}' }).voice).toBe(false)
})
