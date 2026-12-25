import { expect, test } from 'vitest'
import { cardFor } from '../src/lib/bingo'
import { PATTERNS, winningCells } from '../src/lib/patterns'
import { act, addPlayer, newRoom, readAction, reclaimHost, setOnline, type Room } from '../src/lib/room'
import { load } from '../src/lib/store'

const must = (r: Room | string): Room => { if (typeof r === 'string') throw new Error(r); return r }
const three = () => ['Ben', 'Cara'].reduce((r, n) => must(addPlayer(r, n)), newRoom('STAR', 'Ana'))
const ready = () => [1, 2, 3].reduce((r, s) => must(act(r, s, { type: 'choose', card: 10000 + s })), three())
const playing = () => must(act(ready(), 1, { type: 'start' }))
const untilWon = (r: Room) => { while (r.phase === 'playing') r = must(act(r, r.caller, { type: 'draw' })); return r }
const wins = (r: Room, seat: number) => winningCells(cardFor(r.code, r.players[seat - 1].card!), r.called, r.pattern) !== null

test('the game cannot start until every player has chosen a card', () => {
  const some = must(act(three(), 1, { type: 'choose', card: 10001 }))
  expect(act(some, 1, { type: 'start' })).toMatch(/Ben, Cara/)
  expect(playing().phase).toBe('playing')
})
test('two players cannot hold the same card', () => {
  const one = must(act(three(), 1, { type: 'choose', card: 10001 }))
  expect(typeof act(one, 2, { type: 'choose', card: 10001 })).toBe('string')
})
test('no card can be chosen or changed once the game runs', () => {
  expect(typeof act(playing(), 2, { type: 'choose', card: 55555 })).toBe('string')
})
test('only the host draws, and no number twice', () => {
  expect(typeof act(playing(), 2, { type: 'draw' })).toBe('string')
  const r = untilWon(playing())
  expect(new Set(r.called).size).toBe(r.called.length)
})
test('the round ends by itself on the draw that completes a card, for every pattern', () => {
  for (const pattern of PATTERNS) {
    let r: Room = { ...playing(), pattern: pattern.id }
    while (r.phase === 'playing') {
      expect([1, 2, 3].some(s => wins(r, s)), pattern.id).toBe(false)
      r = must(act(r, 1, { type: 'draw' }))
    }
    expect(r.winners.map(w => w.seat), pattern.id).toEqual([1, 2, 3].filter(s => wins(r, s)))
    expect(r.winners.length, pattern.id).toBeGreaterThan(0)
    expect(typeof act(r, 1, { type: 'draw' })).toBe('string')
  }
})
test('two cards completed by the same number both win', () => {
  const same = { ...playing(), players: playing().players.map(p => ({ ...p, card: 10001 })) }
  expect(untilWon(same).winners.map(w => w.name)).toEqual(['Ana', 'Ben', 'Cara'])
})
test('a player whose phone dropped can still win', () => {
  const r = untilWon(setOnline({ ...playing(), players: playing().players.map(p => ({ ...p, card: 10001 })) }, 3, false))
  expect(r.winners).toHaveLength(3)
})
test('a player asks to be host and the host decides', () => {
  const asked = must(act(three(), 2, { type: 'ask' }))
  expect(asked.asking).toBe(2)
  expect(typeof act(asked, 3, { type: 'ask' })).toBe('string')
  expect(typeof act(asked, 3, { type: 'answer', accept: true })).toBe('string')
  expect(must(act(asked, 1, { type: 'answer', accept: false })).caller).toBe(1)
  const yes = must(act(asked, 1, { type: 'answer', accept: true }))
  expect(yes.caller).toBe(2)
  expect(yes.asking).toBe(null)
})
test('a host who drops keeps the role until it is taken back', () => {
  const given = must(act(must(act(three(), 2, { type: 'ask' })), 1, { type: 'answer', accept: true }))
  const away = setOnline(given, 2, false)
  expect(away.caller).toBe(2)
  expect(reclaimHost(away).caller).toBe(1)
  expect(reclaimHost(setOnline(away, 2, true)).caller).toBe(2)
})
test('a player who drops does not hold up the start', () => {
  const r = setOnline([1, 2].reduce((x, s) => must(act(x, s, { type: 'choose', card: 10000 + s })), three()), 3, false)
  expect(must(act(r, 1, { type: 'start' })).phase).toBe('playing')
})
test('the next round has a new pattern, no numbers and no winners', () => {
  const won = untilWon(playing())
  const next = must(act(won, 1, { type: 'next' }))
  expect(next).toMatchObject({ phase: 'lobby', round: 2, called: [], winners: [] })
  expect(next.pattern).not.toBe(won.pattern)
  expect(PATTERNS.map(p => p.id)).toContain(next.pattern)
  expect(next.players[1].card).toBe(10002)
  expect(typeof act(playing(), 1, { type: 'next' })).toBe('string')
  expect(cardFor('STAR', 10002)).toHaveLength(5)
})
test('messages from other phones are checked', () => {
  expect(readAction({ type: 'choose', card: 12345 })).toEqual({ type: 'choose', card: 12345 })
  expect(readAction({ type: 'answer', accept: true })).toEqual({ type: 'answer', accept: true })
  for (const bad of [null, 'start', { type: 'boom' }, { type: 'claim' }, { type: 'choose', card: '1' }, { type: 'answer' }]) expect(readAction(bad)).toBe(null)
})

test('the voice starts on unless turned off', () => {
  expect(load({ getItem: () => null }).voice).toBe(true)
  expect(load({ getItem: () => '{"voice":false}' }).voice).toBe(false)
})
