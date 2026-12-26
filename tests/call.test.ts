import { expect, test } from 'vitest'
import { callLines, pickSanta, winLines } from '../src/lib/call'

const said = (lines: { text: string }[]) => lines.map(l => l.text)

test('a number is called in plain English after Santa laughs', () => {
  expect(said(callLines(12))).toEqual(['Ho ho!', 'B. 12'])
  expect(said(callLines(75))).toEqual(['Ho ho!', 'O. 75'])
})
test('the winner is announced by Santa', () => {
  expect(said(winLines(['Ben']))).toEqual(['Ho ho ho!', 'Bingo! The winner is Ben!'])
  expect(said(winLines(['Ben', 'Cara']))[1]).toBe('Bingo! The winners are Ben and Cara!')
})
test('Santa speaks low and unhurried', () => {
  for (const l of [...callLines(5), ...winLines(['Ana'])]) { expect(l.pitch).toBeLessThan(0.8); expect(l.rate).toBeLessThan(1) }
})
test('a man’s English voice is chosen when the phone has one', () => {
  const v = (...list: [string, string][]) => list.map(([name, lang]) => ({ name, lang }))
  expect(pickSanta(v(['Samantha', 'en-US'], ['Daniel', 'en-GB']))?.name).toBe('Daniel')
  expect(pickSanta(v(['Microsoft Zira', 'en-US'], ['Microsoft David', 'en-US']))?.name).toBe('Microsoft David')
  expect(pickSanta(v(['Google UK English Female', 'en-GB'], ['Google UK English Male', 'en-GB']))?.name).toBe('Google UK English Male')
  expect(pickSanta(v(['Thomas', 'fr-FR'], ['Samantha', 'en-US']))).toBeUndefined()
})
