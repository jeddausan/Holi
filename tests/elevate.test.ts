import { expect, test } from 'vitest'
import { DECKS } from '../src/lib/charades'
import { toGo } from '../src/lib/patterns'
import { tiltDetector } from '../src/lib/tilt'
import { tickTimes, WHEEL_LISTS } from '../src/lib/wheel'

const card = [0, 1, 2, 3, 4].map(c => [0, 1, 2, 3, 4].map(r => (c === 2 && r === 2 ? 0 : c * 15 + r + 1)))

test('a card knows how many numbers it still needs', () => {
  expect(toGo(card, [], 'corners')).toBe(4)
  expect(toGo(card, [1, 61, 5], 'corners')).toBe(1)
  expect(toGo(card, [1, 61, 5, 65], 'corners')).toBe(0)
  expect(toGo(card, [3, 18, 48, 63], 'line')).toBe(0) // the middle row, with its free star
})
test('tipping the phone forward is correct, back is skip, once each', () => {
  const feel = tiltDetector()
  const seen = [0, 9, 9, 9, 0, -9, -9, 0, 3, -3, 9].map(z => feel(z))
  expect(seen.filter(Boolean)).toEqual(['skip', 'correct', 'skip'])
})
test('a phone already tipped when the round starts answers nothing', () => {
  const feel = tiltDetector()
  expect([9, 9, 9].map(z => feel(z))).toEqual([null, null, null])
})
test('the wheel ticks once for each line that passes, slowing to a stop', () => {
  const ticks = tickTimes(0, 1800 + 90, 8, 4)
  expect(ticks).toHaveLength(Math.floor((1890) / 45))
  for (let i = 1; i < ticks.length; i++) expect(ticks[i]).toBeGreaterThan(ticks[i - 1])
  expect(ticks.at(-1)!).toBeLessThanOrEqual(4)
  expect(ticks.at(-1)! - ticks.at(-2)!).toBeGreaterThan(ticks[1] - ticks[0])
})
test('the wheel has ready lists, and charades has Filipino words', () => {
  expect(Object.keys(WHEEL_LISTS)).toEqual(['Dares', 'Prizes', 'Food'])
  expect(Object.keys(DECKS)).toContain('Pinoy')
  for (const [name, words] of Object.entries(DECKS)) { expect(words.length, name).toBeGreaterThanOrEqual(28); expect(new Set(words).size, name).toBe(words.length) }
})
