import { expect, test } from 'vitest'
import { cardFor } from '../src/lib/bingo'
import { holidays } from '../src/lib/holidays'
import { winningCells } from '../src/lib/patterns'
import { act, addPlayer, champions, newRoom, type Room } from '../src/lib/room'
import { fresh, KEY, load } from '../src/lib/store'

const must = (r: Room | string): Room => { if (typeof r === 'string') throw new Error(r); return r }
/** Plays one round until somebody's card makes the pattern. */
const playRound = (room: Room) => {
  let r = must(act(room, 1, { type: 'start' }))
  while (r.phase === 'playing') {
    r = must(act(r, 1, { type: 'draw' }))
    const n = r.called.at(-1)!
    for (const p of r.players) if (r.phase !== 'lobby' && cardFor(r.code, p.card!).flat().includes(n)) r = must(act(r, p.seat, { type: 'mark', number: n }))
  }
  return r
}
const table = () => [1, 2].reduce((r, s) => must(act(r, s, { type: 'choose', card: 10000 + s })), must(addPlayer(newRoom('STAR', 'Ana'), 'Ben')))

test('every round’s winner is remembered after the next round starts', () => {
  const first = playRound(table())
  const second = playRound(must(act(first, 1, { type: 'next' })))
  expect(second.past!.map(p => p.round)).toEqual([1, 2])
  for (const p of second.past!) expect(p.winners.length).toBeGreaterThan(0)
  expect(second.past![0].winners).toEqual(first.winners.map(w => ({ seat: w.seat, name: w.name })))
  expect(winningCells(cardFor('STAR', 10001), [], first.pattern)).toBeNull()
})
test('the champions are whoever has won the most rounds', () => {
  const past = [[1], [2], [2], [1, 3]].map((seats, i) => ({ round: i + 1, pattern: 'line', winners: seats.map(seat => ({ seat, name: `P${seat}` })) }))
  expect(champions(past)).toEqual({ wins: 2, names: ['P1', 'P2'] })
  expect(champions([])).toBeNull()
})
test('the holidays still to come are listed, the nearest first', () => {
  const list = holidays(new Date(2026, 11, 26, 9))
  expect(list.map(h => [h.name, h.days])).toEqual([
    ['Rizal Day', 4], ['New Year’s Eve', 5], ['New Year’s Day', 6], ['Three Kings', 8], ['Christmas Eve', 363], ['Christmas Day', 364],
  ])
})
test('a holiday that is today says so', () => {
  expect(holidays(new Date(2026, 11, 25, 23, 50))[0]).toMatchObject({ name: 'Christmas Day', days: 0 })
})
test('wishes are kept', () => {
  expect(fresh().wishes).toBe('')
  expect(load({ getItem: k => (k === KEY ? '{"wishes":"Good health"}' : null) }).wishes).toBe('Good health')
})
