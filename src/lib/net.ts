// Connects the phones through a room code. PeerJS only introduces them; there is no account or database.
import type { DataConnection, Peer } from 'peerjs'

/** Only for tests: a pairing server on this computer. */
const LOCAL: string = import.meta.env.VITE_PEER_SERVER ?? ''
const options = () => (LOCAL ? { host: LOCAL.split(':')[0], port: Number(LOCAL.split(':')[1]), path: '/', secure: false } : {})
const peerName = (code: string, kind: Kind) => `holi-${kind}-${code}`
export type Kind = 'bingo' | 'wall'
const BEAT = 4000, QUIET = 20_000

export const NOBODY = 'No game is open with that code. Check the code, and that the other phone still has Holi open.'
export const OFFLINE = 'Cannot reach the pairing service. Check your internet connection.'

async function makePeer(id?: string): Promise<Peer> {
  const { Peer } = await import('peerjs')
  return id ? new Peer(id, options()) : new Peer(options())
}

export type Link = { send: (message: unknown, to?: DataConnection) => void; close: () => void }
type HubEvents = { message: (from: DataConnection, message: unknown) => void; gone: (who: DataConnection) => void; problem: (text: string) => void }

/** One connection holds one seat, so a single phone cannot fill the room with new keys. */
export function mayHello<C>(seats: Map<C, number>, c: C, keys: Record<string, number>, key: string) {
  const held = seats.get(c)
  return held === undefined || (Object.hasOwn(keys, key) && keys[key] === held)
}

/** The phone that made the room. Everyone else connects to it. */
export async function openHub(code: string, on: HubEvents, kind: Kind = 'bingo'): Promise<Link> {
  const peer = await makePeer(peerName(code, kind))
  const seen = new Map<DataConnection, number>()
  const drop = (c: DataConnection) => { if (seen.delete(c)) { c.close(); on.gone(c) } }
  let troubled = false
  const recovered = () => { if (troubled) { troubled = false; on.problem('') } }
  peer.on('open', recovered) // fires again after a reconnect
  peer.on('connection', c => {
    c.on('open', () => { seen.set(c, Date.now()); recovered() })
    c.on('data', m => {
      seen.set(c, Date.now())
      if ((m as { t?: string })?.t !== 'ping') on.message(c, m)
    })
    c.on('close', () => drop(c))
    c.on('error', () => drop(c))
  })
  // After a reload the old name can stay taken for a moment, so keep trying.
  let retry: ReturnType<typeof setTimeout> | undefined
  peer.on('error', e => {
    if (e.type === 'peer-unavailable') return
    troubled = true
    on.problem(OFFLINE)
  })
  peer.on('disconnected', () => { retry = setTimeout(() => { if (!peer.destroyed) peer.reconnect() }, 3000) })
  await new Promise<void>((ok, no) => {
    const limit = setTimeout(() => no(new Error(OFFLINE)), 15000)
    peer.once('open', () => { clearTimeout(limit); ok() })
    peer.once('error', e => { clearTimeout(limit); no(new Error(e.type === 'unavailable-id' ? 'taken' : OFFLINE)) })
  }).catch(e => { peer.destroy(); throw e })
  const beat = setInterval(() => {
    for (const [c, at] of seen) {
      if (Date.now() - at > QUIET) drop(c)
      else void c.send({ t: 'ping' })
    }
  }, BEAT)
  return {
    send: (message, to) => { for (const c of seen.keys()) if (!to || c === to) void c.send(message) },
    close: () => { clearInterval(beat); clearTimeout(retry); seen.clear(); peer.destroy() },
  }
}

/** A phone that joins. `lost` fires once; the caller decides whether to try again. */
export async function joinHub(code: string, on: { message: (m: unknown) => void; lost: () => void }, kind: Kind = 'bingo'): Promise<Link> {
  const peer = await makePeer()
  return new Promise((ok, no) => {
    let done = false, joined = false, heard = Date.now()
    let beat: ReturnType<typeof setInterval> | undefined
    const close = () => { done = true; clearTimeout(limit); clearInterval(beat); peer.destroy() }
    const fail = (why: string) => { if (!done) { close(); no(new Error(why)) } }
    const lost = () => { if (!done && joined) { close(); on.lost() } }
    const limit = setTimeout(() => fail(NOBODY), 15000)
    peer.on('error', e => (joined ? lost() : fail(e.type === 'peer-unavailable' ? NOBODY : OFFLINE)))
    peer.on('open', () => {
      const c = peer.connect(peerName(code, kind), { reliable: true })
      c.on('open', () => {
        joined = true; heard = Date.now(); clearTimeout(limit)
        beat = setInterval(() => { if (Date.now() - heard > QUIET) lost(); else void c.send({ t: 'ping' }) }, BEAT)
        ok({ send: m => void c.send(m), close })
      })
      c.on('data', m => { heard = Date.now(); if ((m as { t?: string })?.t !== 'ping') on.message(m) })
      c.on('close', lost)
      c.on('error', lost)
    })
  })
}
