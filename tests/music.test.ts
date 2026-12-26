import { expect, test } from 'vitest'
import { CAROLS, carolNotes, tunesFor } from '../src/lib/music'
import { THEMES } from '../src/lib/theme'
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

test('every theme has music of its own', () => {
  const played = THEMES.map(t => {
    const tunes = tunesFor(t.id)
    expect(tunes.length, t.id).toBeGreaterThan(0)
    const notes = carolNotes(t.id)
    expect(notes.length, t.id).toBeGreaterThan(20)
    for (const n of notes) { expect(n.freq).toBeGreaterThan(150); expect(n.freq).toBeLessThan(1600) }
    return tunes.map(x => x.notes).join()
  })
  expect(new Set(played).size).toBe(THEMES.length)
})
