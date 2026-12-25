import { afterEach, expect, test, vi } from 'vitest'
import { createGame } from '../server/game'
import { cardFor } from '../src/lib/bingo'
import { winningCells } from '../src/lib/patterns'
import type { Room } from '../src/lib/room'
import { seeded } from '../src/lib/random'

afterEach(() => { vi.useRealTimers() })

type Msg = { t: string; room?: Room; you?: number; token?: string; code?: string; seat?: number; cards?: number[]; text?: string }
function phone(game: ReturnType<typeof createGame>) {
  const got: Msg[] = []
  let dropped = false
  const line = game.connect({ send: m => got.push(JSON.parse(JSON.stringify(m))), drop: () => { dropped = true } })
  const last = (t: string) => got.filter(m => m.t === t).at(-1)
  return {
    got, last,
    say: (m: unknown) => line.receive(typeof m === 'string' ? m : JSON.stringify(m)),
    act: (action: unknown) => line.receive(JSON.stringify({ t: 'act', action })),
    close: () => line.close(),
    room: () => last('state')!.room!,
    token: () => last('welcome')!.token!,
    note: () => last('note')?.text,
    dropped: () => dropped,
  }
}
function table(seed = 'x') {
  let clock = 0 // each look at the time is 100 ms later, so a test is not a flood
  const game = createGame({ rand: seeded(seed), now: () => (clock += 100) })
  const ana = phone(game), ben = phone(game), cara = phone(game)
  ana.say({ t: 'create', name: 'Ana' })
  const code = ana.last('welcome')!.code!
  ben.say({ t: 'join', code, name: 'Ben' })
  cara.say({ t: 'join', code, name: 'Cara' })
  return { game, code, all: [ana, ben, cara], ana, ben, cara }
}
function started(seed = 'x') {
  const t = table(seed)
  for (const p of t.all) { p.say({ t: 'offer' }); p.act({ type: 'choose', card: p.last('offer')!.cards![0] }) }
  t.ana.act({ type: 'start' })
  return t
}
const drawAll = (t: ReturnType<typeof table>) => { for (let i = 0; i < 75; i++) t.ana.act({ type: 'draw' }) }

test('every phone sees the same room after every change', () => {
  const t = started()
  t.ana.act({ type: 'draw' })
  for (const p of t.all) expect(p.room()).toEqual(t.ana.room())
  expect(t.all.map(p => p.last('state')!.you)).toEqual([1, 2, 3])
  expect(t.ana.room().called).toHaveLength(1)
})
test('only the server picks numbers and winners: what a phone sends about them is ignored', () => {
  const t = started()
  const before = t.ana.room()
  t.ben.act({ type: 'draw', number: 5 })
  t.ben.say({ t: 'state', room: { ...before, winners: [{ seat: 2, name: 'Ben', card: 1 }] }, you: 2 })
  t.ben.act({ type: 'win' })
  t.ana.act({ type: 'draw', number: 99 })
  expect(t.ana.room().winners).toEqual([])
  expect(t.ana.room().called).toHaveLength(1)
  expect(t.ana.room().called[0]).toBeLessThanOrEqual(75)
})
test('a card must be one the server offered to that player', () => {
  const t = table()
  t.ben.say({ t: 'offer' })
  const mine = t.ben.last('offer')!.cards!
  t.cara.act({ type: 'choose', card: mine[0] })
  expect(t.cara.note()).toMatch(/offered/)
  t.ben.act({ type: 'choose', card: mine[0] === 12345 ? 12346 : 12345 })
  expect(t.ben.note()).toMatch(/offered/)
  t.ben.act({ type: 'choose', card: mine[1] })
  expect(t.ben.room().players[1].card).toBe(mine[1])
})
test('a win is checked on the server, from the card and the drawn numbers', () => {
  const t = started()
  drawAll(t)
  const room = t.ben.room()
  const card = cardFor(room.code, room.players[1].card!)
  for (const n of card.flat()) if (n && t.ben.room().phase === 'playing') t.ben.act({ type: 'mark', number: n })
  expect(t.ana.room().winners.map(w => w.name)).toEqual(['Ben'])
  expect(winningCells(card, t.ana.room().players[1].marks, room.pattern)).not.toBeNull()
})
test('a session token brings a player back to the same seat, and the newest phone wins', () => {
  const t = started()
  const token = t.ben.token()
  expect(token.length).toBeGreaterThanOrEqual(32)
  expect(t.all.map(p => p.token()).every((x, i, a) => a.indexOf(x) === i)).toBe(true)
  t.ben.close()
  expect(t.ana.room().players[1].online).toBe(false)
  const again = phone(t.game)
  again.say({ t: 'resume', token })
  expect(again.last('welcome')!.seat).toBe(2)
  expect(t.ana.room().players[1].online).toBe(true)
  const third = phone(t.game)
  third.say({ t: 'resume', token })
  expect(again.dropped()).toBe(true)
  again.close() // the old phone going away does not mark the player away
  expect(t.ana.room().players[1].online).toBe(true)
})
test('no one sees another player’s token, and a guessed one is refused', () => {
  const t = started()
  expect(JSON.stringify(t.ana.got)).not.toContain(t.ben.token())
  const thief = phone(t.game)
  for (let i = 0; i < 5; i++) thief.say({ t: 'resume', token: 'guess' + i })
  expect(thief.last('state')).toBeUndefined()
  expect(thief.dropped()).toBe(true)
})
test('guessing room codes gets a phone cut off', () => {
  const t = table()
  const thief = phone(t.game)
  for (let i = 0; i < 5; i++) thief.say({ t: 'join', code: 'ZZZZZ' + i, name: 'x' })
  expect(thief.dropped()).toBe(true)
  expect(t.code).toMatch(/^[A-Z0-9]{6}$/)
})
test('rubbish, huge messages and floods are refused without harming the game', () => {
  const t = table()
  for (const bad of ['', '{', 'null', '5', '{"t":"nope"}', '{"t":"act"}', '{"t":"create","name":5}']) t.ben.say(bad)
  expect(t.ana.room().players).toHaveLength(3)
  const big = phone(t.game); big.say({ t: 'join', code: t.code, name: 'x'.repeat(5000) })
  expect(big.dropped()).toBe(true)
  const frozen = createGame({ now: () => 0 }) // everything arrives in the same second
  const flood = phone(frozen)
  for (let i = 0; i < 100; i++) flood.say({ t: 'offer' })
  expect(flood.dropped()).toBe(true)
})
test('one connection is one player', () => {
  const t = table()
  t.ben.say({ t: 'join', code: t.code, name: 'Second Ben' })
  t.ben.say({ t: 'create', name: 'Ben' })
  expect(t.ana.room().players).toHaveLength(3)
})
test('an away host hands the draw to a player who is here', () => {
  vi.useFakeTimers()
  const t = started()
  t.ana.close()
  vi.advanceTimersByTime(29_000)
  expect(t.ben.room().caller).toBe(1)
  vi.advanceTimersByTime(2_000)
  expect(t.ben.room().caller).toBe(2)
})
test('leaving ends the session', () => {
  const t = table()
  const token = t.cara.token()
  t.cara.say({ t: 'leave' })
  const back = phone(t.game)
  back.say({ t: 'resume', token })
  expect(back.last('welcome')).toBeUndefined()
})
test('rooms nobody has touched for 12 hours are removed', () => {
  let time = 0
  const game = createGame({ now: () => time })
  const ana = phone(game)
  ana.say({ t: 'create', name: 'Ana' })
  const token = ana.token()
  ana.close()
  time = 13 * 3600_000
  game.sweep()
  const back = phone(game)
  back.say({ t: 'resume', token })
  expect(back.last('welcome')).toBeUndefined()
})
