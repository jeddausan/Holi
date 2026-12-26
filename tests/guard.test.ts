import { afterEach, expect, test, vi } from 'vitest'
import { mayHello, openHub, OFFLINE } from '../src/lib/net'
import { act, addPlayer, newRoom, readRoom, type Room } from '../src/lib/room'

// Stands in for the public pairing service, which tests cannot reach.
const service = vi.hoisted(() => {
  class Emitter {
    handlers = new Map<string, ((value?: unknown) => void)[]>()
    on(name: string, run: (value?: unknown) => void) { this.handlers.set(name, [...(this.handlers.get(name) ?? []), run]) }
    once(name: string, run: (value?: unknown) => void) { this.on(name, run) }
    emit(name: string, value?: unknown) { for (const run of this.handlers.get(name) ?? []) run(value) }
  }
  const made: InstanceType<typeof Emitter>[] = []
  class Peer extends Emitter {
    destroyed = false
    constructor() { super(); made.push(this); setTimeout(() => this.emit('open')) }
    reconnect() {}
    destroy() { this.destroyed = true }
  }
  return { Peer, made }
})
vi.mock('peerjs', () => ({ Peer: service.Peer }))
afterEach(() => { service.made.length = 0 })

test('one connection holds one seat', () => {
  const phone = {}, seats = new Map<object, number>(), keys = { a: 2 }
  expect(mayHello(seats, phone, keys, 'a')).toBe(true)
  seats.set(phone, 2)
  expect(mayHello(seats, phone, keys, 'a')).toBe(true) // saying hello again is fine
  expect(mayHello(seats, phone, keys, 'b')).toBe(false) // a new key would take a second seat
  expect(mayHello(seats, phone, keys, 'constructor')).toBe(false)
})

test('the pairing message goes away when the service is back', async () => {
  const said: string[] = []
  const hub = await openHub('ABCD', { message: () => {}, gone: () => {}, problem: t => said.push(t) })
  const peer = service.made[0]
  expect(said).toEqual([])
  peer.emit('error', { type: 'network' })
  peer.emit('open')
  expect(said).toEqual([OFFLINE, ''])
  hub.close()
})

const room = () => {
  const r = addPlayer(newRoom('ABCD', 'Jed', () => 0), 'Ana') as Room
  return act(r, 1, { type: 'choose', card: 12345 }) as Room
}
const sent = (part: object) => JSON.parse(JSON.stringify({ ...room(), ...part })) as unknown

test('a guest accepts a room from the host', () => {
  expect(readRoom(sent({}))).not.toBeNull()
  expect(readRoom(sent({ asking: 2, golden: true, cheer: { id: 1, seat: 2, face: 0 }, past: [{ round: 1, pattern: 'line', winners: [{ seat: 2, name: 'Ana' }] }] }))).not.toBeNull()
})
test('a guest refuses a room that would break its screen', () => {
  for (const bad of [null, 'room', {}, sent({ players: undefined }), sent({ players: [null] }), sent({ players: [{ seat: 1 }] }),
    sent({ called: '12' }), sent({ winners: [{}] }), sent({ phase: 'over' }), sent({ past: [{}] }), sent({ code: 7 }), sent({ cheer: 1 }), sent({ bag: undefined })]) {
    expect(readRoom(bad), JSON.stringify(bad)).toBeNull()
  }
})
