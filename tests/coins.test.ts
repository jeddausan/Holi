import { expect, test } from 'vitest'
import { cardFor } from '../src/lib/bingo'
import { BETS, balance, potOf, prize, roundBet, START, withCoins } from '../src/lib/coins'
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

test('everyone starts with 100, and the bet starts at 10', () => {
  expect(START).toBe(100)
  expect(coins(three())).toEqual([100, 100, 100])
  expect(roundBet(three())).toBe(10)
  expect(coins(start(ready()))).toEqual([90, 90, 90])
  expect(potOf(start(ready()))).toBe(30)
})
test('the host sets one bet and everyone pays it', () => {
  const r = must(act(ready(), 1, { type: 'bet', amount: 50 }))
  expect(coins(start(r))).toEqual([50, 50, 50])
  expect(potOf(start(r))).toBe(150)
  expect(typeof act(ready(), 2, { type: 'bet', amount: 50 })).toBe('string')
  expect(typeof act(start(r), 1, { type: 'bet', amount: 5 })).toBe('string')
  for (const amount of [0, -10, 7, 1000, NaN]) expect(typeof act(ready(), 1, { type: 'bet', amount }), String(amount)).toBe('string')
  expect(BETS).toContain(10)
})
test('the bet is never more than the poorest player can pay, so all pay the same', () => {
  const r = must(act(ready(), 1, { type: 'bet', amount: 50 }))
  r.players[1].coins = 30
  expect(roundBet(r)).toBe(25)
  expect(coins(start(r))).toEqual([75, 5, 75])
  expect(typeof act(r, 1, { type: 'bet', amount: 50 })).toBe('string')
  r.players[1].coins = 7
  expect(coins(start(r))).toEqual([95, 2, 95])
})
test('a player who is away does not hold the bet down', () => {
  const r = must(act(ready(), 1, { type: 'bet', amount: 50 }))
  r.players[2].coins = 6
  r.players[2].online = false
  expect(roundBet(r)).toBe(50)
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
  const odd = must(act(ready(), 1, { type: 'bet', amount: 5 })) // a pot of 15, split two ways
  const split = win(win(start(odd), 2), 3)
  expect([prize(split, 2), prize(split, 3)]).toEqual([8, 7])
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
  for (const p of old.players as Partial<Room['players'][number]>[]) { delete p.coins; delete p.staked }
  delete (old as Partial<Room>).bet
  expect(coins(withCoins(old))).toEqual([100, 100, 100])
  expect(withCoins(old).bet).toBe(10)
})
test('a bet from another phone is read safely', () => {
  expect(readAction({ type: 'bet', amount: 25 })).toEqual({ type: 'bet', amount: 25 })
  expect(readAction({ type: 'bet', amount: '25' })).toBeNull()
})
