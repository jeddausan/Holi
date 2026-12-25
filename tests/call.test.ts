import { expect, test } from 'vitest'
import { accent, callLine, english, pickVoice, winLine } from '../src/lib/call'

test('numbers are said in English', () => {
  const said: [number, string][] = [[1, 'one'], [10, 'ten'], [13, 'thirteen'], [20, 'twenty'], [21, 'twenty-one'], [48, 'forty-eight'], [60, 'sixty'], [75, 'seventy-five']]
  for (const [n, words] of said) expect(english(n), String(n)).toBe(words)
  expect(new Set(Array.from({ length: 75 }, (_, i) => english(i + 1))).size).toBe(75)
})
test('a call is "sa letrang", the letter and the number, said once', () => {
  expect(callLine(12)).toBe('Sa letrang B, twelve')
  expect(callLine(52)).toBe('Sa letrang G, fifty-two')
})
test('the winners are named once', () => {
  expect(winLine(['Ben'])).toBe('Bingo! Ang nanalo, Ben!')
  expect(winLine(['Ben', 'Cara'])).toBe('Bingo! Ang nanalo, Ben at Cara!')
})
test('English numbers are respelled the Filipino way for voices that need it', () => {
  expect(accent(callLine(45), false)).toBe('Sa letrang N, porti-payb')
  expect(accent(callLine(12), false)).toBe('Sa letrang B, twelb')
  for (let n = 1; n <= 75; n++) expect(accent(callLine(n), false).split(', ')[1], String(n)).not.toMatch(/f|v|th/)
})
test('a voice that is not English also needs the letter spelled out', () => {
  expect(accent(callLine(50), true)).toBe('Sa letrang dyi, pipti')
})
test('names are never respelled', () => {
  expect(accent(winLine(['Five', 'Stefan']), true)).toBe('Bingo! Ang nanalo, Five at Stefan!')
})
test('the voice closest to Filipino is chosen', () => {
  const v = (...langs: string[]) => langs.map(lang => ({ lang }))
  expect(pickVoice(v('en-US', 'fil-PH', 'en-PH'))?.lang).toBe('en-PH')
  expect(pickVoice(v('en-US', 'id-ID', 'tl_PH'))?.lang).toBe('tl_PH')
  expect(pickVoice(v('en-US', 'id-ID'))?.lang).toBe('id-ID')
  expect(pickVoice(v('en-US', 'fr-FR'))).toBeUndefined()
})
