import { expect, test } from 'vitest'
import { cardFor } from '../src/lib/bingo'
import { balance, potOf, winPot } from '../src/lib/coins'
import { act, addPlayer, closest, FACES, newRoom, readAction, type Room } from '../src/lib/room'

const must = (r: Room | string): Room => { if (typeof r === 'string') throw new Error(r); return r }
const two = () => must(addPlayer(newRoom('STAR', 'Ana'), 'Ben'))
const playing = (): Room => must(act([1, 2].reduce((r, s) => must(act(r, s, { type: 'choose', card: 10000 + s })), two()), 1, { type: 'start' }))
const ROW = [0, 5, 10, 15, 20] // any line will do: the top row, by column
const rowOf = (r: Room, seat: number) => ROW.map(i => cardFor(r.code, r.players[seat - 1].card!)[i / 5][0])
const marked = (r: Room, marks: number[][]) => ({ ...r, pattern: 'line', players: r.players.map((p, i) => ({ ...p, marks: marks[i] })) })

test('who is close lists those one or two numbers away, nearest first', () => {
  const r = playing()
  expect(closest(marked(r, [[], []]))).toEqual([])
  expect(closest(marked(r, [rowOf(r, 1).slice(0, 3), rowOf(r, 2).slice(0, 4)]))).toEqual([{ seat: 2, name: 'Ben', need: 1 }, { seat: 1, name: 'Ana', need: 2 }])
  expect(closest({ ...marked(r, [rowOf(r, 1).slice(0, 4), []]), phase: 'lobby' })).toEqual([])
})
test('anyone can react, with a known face, and not too fast', () => {
  const a = must(act(two(), 2, { type: 'react', face: 1 }, Math.random, 5000))
  expect(a.cheer).toEqual({ id: 1, seat: 2, face: 1 })
  expect(must(act(a, 2, { type: 'react', face: 0 }, Math.random, 5500)).cheer!.id).toBe(1) // too soon
  expect(must(act(a, 1, { type: 'react', face: 0 }, Math.random, 5500)).cheer).toEqual({ id: 2, seat: 1, face: 0 })
  expect(must(act(a, 2, { type: 'react', face: 0 }, Math.random, 7000)).cheer!.id).toBe(2)
  expect(typeof act(a, 1, { type: 'react', face: FACES.length }, Math.random, 9000)).toBe('string')
  expect(readAction({ type: 'react', face: 2, extra: 1 })).toEqual({ type: 'react', face: 2 })
})
test('a golden round doubles the prize, comes now and then, and never twice in a row', () => {
  const won = (golden: boolean): Room => ({ ...playing(), golden, phase: 'won', winners: [{ seat: 2, name: 'Ben', card: 10002 }] })
  expect(potOf(won(true))).toBe(20)
  expect(winPot(won(true))).toBe(40)
  expect(winPot(won(false))).toBe(20)
  expect(balance(won(true), 2)).toBe(90 + 40)
  expect(must(act(won(false), 1, { type: 'next' }, () => 0)).golden).toBe(true)
  expect(must(act(won(false), 1, { type: 'next' }, () => 0.9)).golden).toBe(false)
  expect(must(act(won(true), 1, { type: 'next' }, () => 0)).golden).toBe(false)
})
