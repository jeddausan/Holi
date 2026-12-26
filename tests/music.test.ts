import { expect, test } from 'vitest'
import { CAROLS, carolNotes } from '../src/lib/music'
import { fresh, KEY, load } from '../src/lib/store'

test('the carols play one after another, note by note, with no overlap', () => {
  expect(CAROLS.length).toBeGreaterThanOrEqual(3)
  const notes = carolNotes()
  expect(notes.length).toBeGreaterThan(80)
  notes.forEach((n, i) => {
    expect(n.freq).toBeGreaterThan(150); expect(n.freq).toBeLessThan(1600)
    expect(n.length).toBeGreaterThan(0)
    if (i) expect(n.at).toBeGreaterThanOrEqual(notes[i - 1].at + notes[i - 1].length - 1e-9)
  })
})
test('music is on until someone turns it off, and the choice is kept', () => {
  expect(fresh().music).toBe(true)
  expect(load({ getItem: k => (k === KEY ? '{"music":false}' : null) }).music).toBe(false)
})
