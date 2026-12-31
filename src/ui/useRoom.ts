import { useEffect, useRef, useState } from 'react'
import type { DataConnection } from 'peerjs'
import { cardChoices, cleanCode } from '../lib/bingo'
import { withCoins } from '../lib/coins'
import { current } from '../lib/patterns'
import { joinHub, mayHello, openHub, type Link } from '../lib/net'
import { act, addPlayer, newRoom, OWNER, readAction, readRoom, reclaimHost, setOnline, type Action, type Room } from '../lib/room'

const SESSION = 'holi.room'
const HALF_DAY = 12 * 3600_000

/** What this phone needs to come back to its game after a reload. */
type Session = { at: number; key: string; name: string; code: string; hub?: { room: Room; keys: Record<string, number> } }

const read = (): Session | null => {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION) ?? 'null') as Session | null
    return s && Date.now() - s.at < HALF_DAY && s.code && s.key ? s : null
  } catch { return null }
}
const write = (s: Session | null) => {
  try {
    if (s) localStorage.setItem(SESSION, JSON.stringify(s))
    else localStorage.removeItem(SESSION)
  } catch { /* private mode: the game still runs, but a reload leaves it */ }
}
const newKey = () => crypto.randomUUID()
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('')

/** What the screens need from a live game, however the phones are connected. */
export type Game = {
  room: Room | null
  seat: number
  me: Room['players'][number] | null
  code: string
  status: 'idle' | 'connecting' | 'on' | 'lost'
  note: string
  hosted: boolean // this phone is running the game for everyone
  offers: number[] // the cards to choose from
  offer: () => void
  create: (name: string) => void
  join: (code: string, name: string) => void
  leave: () => void
  send: (action: Action) => void
}

export function useRoom(): Game {
  const [offers, setOffers] = useState<number[]>([])
  const [room, setRoom] = useState<Room | null>(null)
  const [seat, setSeat] = useState(0)
  const [status, setStatus] = useState<'idle' | 'connecting' | 'on' | 'lost'>('idle')
  const [note, setNote] = useState('')
  const link = useRef<Link | null>(null)
  const session = useRef<Session | null>(null)
  const seats = useRef(new Map<DataConnection, number>())
  const turn = useRef(0) // a newer start or leave cancels an older one

  const stop = () => {
    turn.current++
    link.current?.close()
    link.current = null
    seats.current.clear()
  }

  // ---- the phone that made the room ----
  const grace = useRef<ReturnType<typeof setTimeout>>(undefined)
  /** A locked screen or a reload drops a phone for a moment; the host keeps the role that long. */
  const waitForHost = () => {
    clearTimeout(grace.current)
    const mine = turn.current
    grace.current = setTimeout(() => {
      if (turn.current !== mine) return
      const room = session.current!.hub!.room
      if (reclaimHost(room) !== room) publish(reclaimHost(room))
    }, 30_000)
  }
  const publish = (next: Room) => {
    const s = session.current!
    s.hub!.room = next
    s.at = Date.now()
    write(s)
    setRoom(next)
    for (const [c, n] of seats.current) link.current?.send({ t: 'state', room: next, you: n }, c)
  }
  const run = (who: number, action: Action, from?: DataConnection) => {
    const next = act(session.current!.hub!.room, who, action)
    if (typeof next !== 'string') publish(next)
    else if (from) link.current?.send({ t: 'note', text: next }, from)
    else setNote(next)
  }
  const fromPlayer = (c: DataConnection, raw: unknown) => {
    const m = raw as { t?: string; key?: unknown; name?: unknown; action?: unknown }
    const hub = session.current!.hub!
    if (m?.t === 'hello' && typeof m.key === 'string' && typeof m.name === 'string') {
      if (!mayHello(seats.current, c, hub.keys, m.key)) return
      let n = Object.hasOwn(hub.keys, m.key) ? hub.keys[m.key] : 0
      let next = hub.room
      if (!n) {
        const added = addPlayer(next, m.name)
        if (typeof added === 'string') { link.current?.send({ t: 'note', text: added }, c); return }
        next = added
        n = next.players.length
        hub.keys[m.key] = n
      }
      for (const [other, was] of seats.current) if (was === n) seats.current.delete(other)
      seats.current.set(c, n)
      publish(setOnline(next, n, true))
    } else if (m?.t === 'act') {
      const n = seats.current.get(c)
      const action = readAction(m.action)
      if (n && action) run(n, action, c)
    }
  }
  const lead = async (s: Session) => {
    stop()
    const mine = turn.current
    session.current = s
    write(s)
    s.hub!.room = withCoins({ ...s.hub!.room, ...current(s.hub!.room) })
    setSeat(OWNER); setRoom(s.hub!.room); setStatus('connecting'); setNote('')
    for (;;) {
      try {
        const opened = await openHub(s.code, {
          message: fromPlayer,
          gone: c => {
            const n = seats.current.get(c)
            seats.current.delete(c)
            if (n) {
              publish(setOnline(session.current!.hub!.room, n, false))
              if (n === session.current!.hub!.room.caller) waitForHost()
            }
          },
          problem: setNote,
        })
        if (turn.current !== mine) return opened.close()
        link.current = opened
        setStatus('on'); setNote('')
        // everyone is away until they say hello again
        publish(session.current!.hub!.room.players.reduce((r, p) => (p.seat === OWNER ? r : setOnline(r, p.seat, false)), session.current!.hub!.room))
        waitForHost()
        return
      } catch (e) {
        if (turn.current !== mine) return
        setStatus('lost'); setNote((e as Error).message === 'taken' ? 'Reopening your game…' : (e as Error).message)
        await new Promise(ok => setTimeout(ok, 3000))
        if (turn.current !== mine) return
      }
    }
  }

  // ---- a phone that joins ----
  const follow = async (s: Session, first: boolean) => {
    stop()
    const mine = turn.current
    session.current = s
    setStatus('connecting')
    for (let tries = 0; ; tries++) {
      try {
        const opened = await joinHub(s.code, {
          message: raw => {
            const m = raw as { t?: string; room?: unknown; you?: number; text?: string }
            if (turn.current !== mine) return
            const got = m.t === 'state' ? readRoom(m.room) : null
            if (got && typeof m.you === 'number') { write({ ...s, at: Date.now() }); setRoom(got); setSeat(m.you); setNote('') }
            else if (m.t === 'state') setNote('Could not read the game. Reload Holi on both phones.')
            else if (m.t === 'note' && typeof m.text === 'string') setNote(m.text)
          },
          lost: () => { if (turn.current === mine) { setStatus('lost'); setNote('Connection lost. Trying again…'); void follow(s, false) } },
        })
        if (turn.current !== mine) return opened.close()
        link.current = opened
        setStatus('on'); setNote('')
        opened.send({ t: 'hello', key: s.key, name: s.name })
        return
      } catch (e) {
        if (turn.current !== mine) return
        setNote((e as Error).message)
        if (first && tries >= 1) { write(null); setStatus('idle'); return } // a wrong code: let them retype
        setStatus('lost')
        await new Promise(ok => setTimeout(ok, 3000))
        if (turn.current !== mine) return
        setStatus('connecting')
      }
    }
  }

  useEffect(() => {
    const s = read()
    if (s?.hub) void lead(s)
    else if (s) void follow(s, false)
    return stop
  }, [])

  return {
    room, seat, status, note, offers,
    hosted: !!session.current?.hub,
    offer: () => setOffers(cardChoices(3)),
    me: room?.players.find(p => p.seat === seat) ?? null,
    code: session.current?.code ?? '',
    create: (name: string) => {
      const code = newCode()
      void lead({ at: Date.now(), key: newKey(), name, code, hub: { room: newRoom(code, name), keys: {} } })
    },
    join: (code: string, name: string) => {
      const before = read()
      setRoom(null); setNote('')
      void follow({ at: Date.now(), key: before?.key ?? newKey(), name, code: cleanCode(code) }, true)
    },
    leave: () => { stop(); write(null); session.current = null; setRoom(null); setSeat(0); setStatus('idle'); setNote('') },
    send: (action: Action) => {
      setNote('')
      if (session.current?.hub) run(OWNER, action)
      else link.current?.send({ t: 'act', action })
    },
  }
}
