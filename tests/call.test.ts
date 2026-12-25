import { expect, test } from 'vitest'
import { accent, callParts, english, pickVoice, winParts } from '../src/lib/call'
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

test('English numbers are respelled the Filipino way for voices that need it', () => {
  const say = (n: number) => accent(callParts(n, seeded('e')), false).map(p => p.text)[2]
  expect(say(45)).toBe('porti-payb...')
  expect(say(12)).toBe('twelb...')
  expect(say(73)).toBe('sebenti-tri...')
  for (let n = 1; n <= 75; n++) expect(say(n), String(n)).not.toMatch(/f|v|th/)
})
test('a voice that is not English also needs the letter spelled out', () => {
  const parts = callParts(50, seeded('f'))
  expect(accent(parts, true)[1].text).toBe('dyi...')
  expect(accent(parts, false)[1].text).toBe('G...')
})
test('names are never respelled', () => {
  expect(accent(winParts(['Stefan'], seeded('g')), true).map(p => p.text)).toContain('Stefan!')
})
test('the voice closest to Filipino is chosen', () => {
  const v = (...langs: string[]) => langs.map(lang => ({ lang }))
  expect(pickVoice(v('en-US', 'fil-PH', 'en-PH'))?.lang).toBe('en-PH')
  expect(pickVoice(v('en-US', 'id-ID', 'tl_PH'))?.lang).toBe('tl_PH')
  expect(pickVoice(v('en-US', 'id-ID'))?.lang).toBe('id-ID')
  expect(pickVoice(v('en-US', 'fr-FR'))).toBeUndefined()
})
