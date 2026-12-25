import { expect, test } from 'vitest'
import { cardFor } from '../src/lib/bingo'
import { BETS, balance, potOf, prize, START, withCoins } from '../src/lib/coins'
import { act, addPlayer, newRoom, readAction, type Room } from '../src/lib/room'

const must = (r: Room | string): Room => { if (typeof r === 'string') throw new Error(r); return r }
const three = () => ['Ben', 'Cara'].reduce((r, n) => must(addPlayer(r, n)), newRoom('STAR', 'Ana'))
const ready = () => [1, 2, 3].reduce((r, s) => must(act(r, s, { type: 'choose', card: 10000 + s })), three())
const start = (r: Room) => must(act(r, 1, { type: 'start' }))
const win = (r: Room, seat: number) => {
  while (r.phase === 'playing' && r.called.length < 75) r = must(act(r, 1, { type: 'draw' }))
  const before = r.winners.length
  for (const n of cardFor(r.code, r.players[seat - 1].card!).flat()) if (n && r.winners.length === before) r = must(act(r, seat, { type: 'mark', number: n }))
  return r
}
const coins = (r: Room) => [1, 2, 3].map(s => balance(r, s))
const total = (r: Room) => coins(r).reduce((a, b) => a + b, 0)

test('everyone starts with 100 and bets 10 unless they change it', () => {
  expect(START).toBe(100)
  expect(coins(three())).toEqual([100, 100, 100])
  expect(coins(start(ready()))).toEqual([90, 90, 90])
  expect(potOf(start(ready()))).toBe(30)
})
test('each player picks a bet before the round, and only then', () => {
  const r = must(act(ready(), 2, { type: 'bet', amount: 50 }))
  expect(coins(start(r))).toEqual([90, 50, 90])
  expect(potOf(start(r))).toBe(70)
  expect(typeof act(start(r), 2, { type: 'bet', amount: 5 })).toBe('string')
  for (const amount of [0, -10, 7, 1000, NaN]) expect(typeof act(ready(), 2, { type: 'bet', amount }), String(amount)).toBe('string')
  expect(BETS).toContain(10)
})
test('nobody can bet more than they have', () => {
  const poor = ready()
  poor.players[1].coins = 30
  expect(typeof act(poor, 2, { type: 'bet', amount: 50 })).toBe('string')
  poor.players[1].coins = 7 // less than the usual 10: all of it goes in
  expect(potOf(start(poor))).toBe(27)
})
test('the winner takes the pot', () => {
  const r = win(start(ready()), 2)
  expect(prize(r, 2)).toBe(30)
  expect(coins(r)).toEqual([90, 120, 90])
})
test('joint winners split it, and no coin is lost', () => {
  const r = win(win(start(ready()), 2), 3)
  expect(prize(r, 2)).toBe(15)
  expect(coins(r)).toEqual([90, 105, 105])
  const odd = must(act(ready(), 1, { type: 'bet', amount: 5 }))
  const split = win(win(start(odd), 2), 3)
  expect(prize(split, 2) + prize(split, 3)).toBe(25)
})
test('coins carry into the next round, and an empty purse is refilled', () => {
  const r = win(start(ready()), 2)
  r.players[2].coins = 3
  const next = must(act(r, 1, { type: 'next' }))
  expect(coins(next)).toEqual([90, 120, 100])
  expect(potOf(next)).toBe(0)
  expect(total(must(act(win(start(ready()), 1), 1, { type: 'next' })))).toBe(300)
})
test('a player who was away when the round started neither pays nor plays it', () => {
  const r = ready()
  r.players[2].online = false
  const going = start(r)
  expect(coins(going)).toEqual([90, 90, 100])
  expect(act(must(act(going, 1, { type: 'draw' })), 3, { type: 'mark', number: cardFor('STAR', 10003)[0][0] })).toMatch(/next round/)
})
test('a game saved before coins existed still opens', () => {
  const old = JSON.parse(JSON.stringify(three())) as Room
  for (const p of old.players as Partial<Room['players'][number]>[]) { delete p.coins; delete p.bet; delete p.staked }
  expect(coins(withCoins(old))).toEqual([100, 100, 100])
})
test('a bet from another phone is read safely', () => {
  expect(readAction({ type: 'bet', amount: 25 })).toEqual({ type: 'bet', amount: 25 })
  expect(readAction({ type: 'bet', amount: '25' })).toBeNull()
})
