import { expect, test } from 'vitest'
import { DESIGNS, MESSAGE_MAX, wrap } from '../src/lib/card'
import { fresh, KEY, load } from '../src/lib/store'

const wide = (s: string) => s.length * 10 // every letter 10 wide

test('a long message is broken into lines that fit the card', () => {
  const lines = wrap('Wishing you a warm and happy Christmas with everyone you love', 200, wide)
  expect(lines.length).toBeGreaterThan(2)
  for (const l of lines) expect(wide(l)).toBeLessThanOrEqual(200)
  expect(lines.join(' ')).toBe('Wishing you a warm and happy Christmas with everyone you love')
})
test('typed line breaks are kept and one very long word is cut to fit', () => {
  expect(wrap('Dear Tita,\nSalamat!', 200, wide)).toEqual(['Dear Tita,', 'Salamat!'])
  const cut = wrap('a'.repeat(45), 200, wide)
  expect(cut.map(l => l.length)).toEqual([20, 20, 5])
})
test('there are several designs, each with a heading and a ready message', () => {
  expect(DESIGNS.length).toBeGreaterThanOrEqual(4)
  for (const d of DESIGNS) { expect(d.heading).toBeTruthy(); expect(d.message.length).toBeLessThanOrEqual(MESSAGE_MAX) }
  expect(new Set(DESIGNS.map(d => d.id)).size).toBe(DESIGNS.length)
})
test('the card being written is kept, and odd stored values are ignored', () => {
  expect(fresh().card).toEqual({ design: 'tree', message: '', from: '' })
  const kept = load({ getItem: k => (k === KEY ? JSON.stringify({ card: { design: 'santa', message: 'x'.repeat(999), from: 'Jed' } }) : null) }).card
  expect(kept).toEqual({ design: 'santa', message: 'x'.repeat(MESSAGE_MAX), from: 'Jed' })
  expect(load({ getItem: () => '{"card":{"design":"nope","message":5}}' }).card).toEqual(fresh().card)
})
