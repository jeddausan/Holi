import { expect, test } from 'vitest'
import { cardFor } from '../src/lib/bingo'
import { act, addPlayer, newRoom, PRIZE, readAction, withPoints, type Room } from '../src/lib/room'

const must = (r: Room | string): Room => { if (typeof r === 'string') throw new Error(r); return r }
const three = () => ['Ben', 'Cara'].reduce((r, n) => must(addPlayer(r, n)), newRoom('STAR', 'Ana'))
const playing = () => must(act([1, 2, 3].reduce((r, s) => must(act(r, s, { type: 'choose', card: 10000 + s })), three()), 1, { type: 'start' }))
const win = (r: Room, seat: number) => {
  while (r.phase === 'playing' && r.called.length < 75) r = must(act(r, 1, { type: 'draw' }))
  const before = r.winners.length
  for (const n of cardFor(r.code, r.players[seat - 1].card!).flat()) if (n && r.winners.length === before) r = must(act(r, seat, { type: 'mark', number: n }))
  return r
}
const points = (r: Room) => r.players.map(p => p.points)

test('everyone starts with no points and nothing is put in to play', () => {
  expect(points(three())).toEqual([0, 0, 0])
  expect(points(playing())).toEqual([0, 0, 0])
})
test('only winners earn points, the same for each, and nobody loses any', () => {
  const one = win(playing(), 2)
  expect(points(one)).toEqual([0, PRIZE, 0])
  expect(points(win(one, 3))).toEqual([0, PRIZE, PRIZE])
})
test('points carry into the next round', () => {
  const next = must(act(win(playing(), 2), 1, { type: 'next' }))
  expect(points(next)).toEqual([0, PRIZE, 0])
})
test('there is no bet any more', () => {
  expect(readAction({ type: 'bet', amount: 10 })).toBeNull()
  expect(JSON.stringify(three())).not.toMatch(/coin|stake|bet\b/)
})
test('a game saved with coins opens with points', () => {
  const old = JSON.parse(JSON.stringify(three())) as Room
  for (const p of old.players as Partial<Room['players'][number]>[]) delete p.points
  expect(points(withPoints(old))).toEqual([0, 0, 0])
})
