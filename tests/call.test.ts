import { expect, test } from 'vitest'
import { callParts, english, winParts } from '../src/lib/call'
import { seeded } from '../src/lib/random'

test('numbers are said in English', () => {
  const said: [number, string][] = [[1, 'one'], [10, 'ten'], [13, 'thirteen'], [20, 'twenty'], [21, 'twenty-one'], [48, 'forty-eight'], [60, 'sixty'], [75, 'seventy-five']]
  for (const [n, words] of said) expect(english(n), String(n)).toBe(words)
  expect(new Set(Array.from({ length: 75 }, (_, i) => english(i + 1))).size).toBe(75)
})
test('a call is "sa letrang", the letter, then the number twice and a hiccup', () => {
  expect(callParts(12, seeded('a')).map(p => p.text)).toEqual(['Sa letraaang', 'B...', 'twelve...', 'twelve!', 'hik!'])
})
test('the drunk voice wobbles but stays understandable', () => {
  const parts = callParts(48, seeded('b'))
  for (const p of parts) { expect(p.rate).toBeGreaterThanOrEqual(0.5); expect(p.rate).toBeLessThanOrEqual(1); expect(p.pitch).toBeGreaterThanOrEqual(0.6); expect(p.pitch).toBeLessThanOrEqual(1.6) }
  expect(new Set(parts.map(p => p.pitch)).size).toBeGreaterThan(2)
})

test('the winner is announced by the same drunk caller', () => {
  const parts = winParts(['Ben'], seeded('c'))
  expect(parts.map(p => p.text)).toEqual(['Biiiingo!', 'Ang nanalooo...', 'Ben...', 'Ben!', 'hik!'])
  for (const p of parts) { expect(p.rate).toBeGreaterThanOrEqual(0.5); expect(p.rate).toBeLessThanOrEqual(1) }
})
test('joint winners are all named', () => {
  expect(winParts(['Ben', 'Cara'], seeded('d')).map(p => p.text)).toContain('Ben at Cara!')
})
