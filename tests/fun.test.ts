import { expect, test } from 'vitest'
import { LONGEST, SHORTEST, stopAfter } from '../src/lib/chairs'
import { carolStart, carolNotes, CAROLS } from '../src/lib/music'
import { fresh, KEY, load } from '../src/lib/store'
import { DARES, sliceAt, spinTo } from '../src/lib/wheel'

test('the music stops at a different moment each time, never too soon or too late', () => {
  expect(stopAfter(() => 0)).toBe(SHORTEST)
  expect(stopAfter(() => 0.999999)).toBeLessThanOrEqual(LONGEST)
  expect(stopAfter(() => 0.999999)).toBeGreaterThan(LONGEST - 100)
})
test('a round can begin at any carol', () => {
  const notes = carolNotes()
  expect(carolStart(0)).toBe(0)
  for (let i = 1; i < CAROLS.length; i++) expect(notes[carolStart(i)].at).toBeGreaterThan(notes[carolStart(i) - 1].at + 1)
})
test('the wheel lands on the slice that was picked, after several full turns, always forwards', () => {
  let turned = 0
  for (const count of [2, 5, 8, 13]) {
    for (let pick = 0; pick < count; pick++) {
      const next = spinTo(turned, pick, count, () => 0.9)
      expect(next - turned).toBeGreaterThanOrEqual(5 * 360)
      expect(sliceAt(next, count)).toBe(pick)
      turned = next
    }
  }
})
test('the wheel has dares to begin with, and what is typed is kept', () => {
  expect(fresh().wheel).toBe(DARES)
  expect(load({ getItem: k => (k === KEY ? '{"wheel":"Ana\\nBen"}' : null) }).wheel).toBe('Ana\nBen')
  expect(load({ getItem: () => '{}' }).wheel).toBe(DARES)
})
