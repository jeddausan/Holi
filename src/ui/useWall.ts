// The live party wall. The host's phone keeps it; members keep a copy so they can read it any time.
import { useEffect, useRef, useState } from 'react'
import type { DataConnection } from 'peerjs'
import { cleanCode } from '../lib/bingo'
import { joinHub, mayHello, openHub, type Link } from '../lib/net'
import { addPost, deletePost, HOST, join, newWall, readAction, readWall, removeMember, setMember, type Wall, type WallAction } from '../lib/wall'

const SESSION = 'holi.wall'

/** Kept until the person leaves or the host removes them, so they stay a member. */
type Session = { key: string; name: string; code: string; you: number; wall: Wall | null; keys?: Record<string, number> }

const read = (): Session | null => {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION) ?? 'null') as Session | null
    return s?.code && s.key ? { ...s, wall: readWall(s.wall) } : null
  } catch { return null }
}
const write = (s: Session | null) => {
  try {
    if (s) localStorage.setItem(SESSION, JSON.stringify(s))
    else localStorage.removeItem(SESSION)
  } catch { /* private mode: the wall works until the app closes */ }
}
/** This phone's lasting ID, kept after leaving, so a removed person is still known by the same link. */
const phoneKey = () => {
  try {
    const key = localStorage.getItem('holi.wallkey') ?? crypto.randomUUID()
    localStorage.setItem('holi.wallkey', key)
    return key
  } catch { return crypto.randomUUID() }
}
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('')
const WAITING = 'Waiting for the host. Check the code, and that the host has Holi open.'

export function useWall() {
  const [wall, setWall] = useState<Wall | null>(null)
  const [you, setYou] = useState(0)
  const [code, setCode] = useState('')
  const [online, setOnline] = useState(false)
  const [hosting, setHosting] = useState(false)
  const [note, setNote] = useState('')
  const session = useRef<Session | null>(null)
  const link = useRef<Link | null>(null)
  const people = useRef(new Map<DataConnection, number>())
  const turn = useRef(0) // a newer start or leave cancels an older one

  const stop = () => { turn.current++; link.current?.close(); link.current = null; people.current.clear(); setOnline(false) }
  const keep = (part: Partial<Session>) => {
    session.current = { ...session.current!, ...part }
    write(session.current)
    setWall(session.current.wall)
    setYou(session.current.you)
  }
  const show = (s: Session) => {
    session.current = s
    write(s)
    setWall(s.wall); setYou(s.you); setCode(s.code); setHosting(!!s.keys); setNote('')
  }

  // ---- the host ----
  const publish = (next: Wall) => {
    keep({ wall: next })
    for (const c of people.current.keys()) link.current?.send({ t: 'wall', wall: next, you: people.current.get(c) }, c)
  }
  const run = (who: number, action: WallAction, from?: DataConnection) => {
    const now = session.current!.wall!
    const next = action.type === 'post' ? addPost(now, who, action.text, Date.now())
      : action.type === 'delete' ? deletePost(now, who, action.id)
      : removeMember(now, who, action.member)
    if (typeof next === 'string') {
      if (from) link.current?.send({ t: 'note', text: next }, from)
      else setNote(next)
      return
    }
    if (action.type === 'remove') {
      for (const [c, id] of people.current) if (id === action.member) { link.current?.send({ t: 'removed' }, c); people.current.delete(c) }
    }
    publish(next)
  }
  const fromMember = (c: DataConnection, raw: unknown) => {
    const m = raw as { t?: string; key?: unknown; name?: unknown; action?: unknown }
    const keys = session.current!.keys!
    if (m?.t === 'hello' && typeof m.key === 'string' && typeof m.name === 'string') {
      if (!mayHello(people.current, c, keys, m.key)) return
      let now = session.current!.wall!
      let id = Object.hasOwn(keys, m.key) ? keys[m.key] : 0
      if (id && now.members.find(x => x.id === id)?.removed) { link.current?.send({ t: 'removed' }, c); return }
      if (!id) {
        const added = join(now, m.name)
        if (typeof added === 'string') { link.current?.send({ t: 'note', text: added }, c); return }
        now = added.wall; id = added.id
        keys[m.key] = id
      }
      for (const [other, was] of people.current) if (was === id) people.current.delete(other)
      people.current.set(c, id)
      publish(setMember(now, id, { name: m.name, online: true }))
    } else if (m?.t === 'act') {
      const id = people.current.get(c)
      const action = readAction(m.action)
      if (id && action) run(id, action, c)
    }
  }
  const lead = async (s: Session) => {
    stop()
    const mine = turn.current
    // everyone is away until they say hello again
    show({ ...s, wall: s.wall!.members.reduce((w, p) => (p.id === HOST ? w : setMember(w, p.id, { online: false })), s.wall!) })
    for (;;) {
      try {
        const opened = await openHub(s.code, {
          message: fromMember,
          gone: c => { const id = people.current.get(c); people.current.delete(c); if (id) publish(setMember(session.current!.wall!, id, { online: false })) },
          problem: setNote,
        }, 'wall')
        if (turn.current !== mine) return opened.close()
        link.current = opened
        setOnline(true); setNote('')
        return
      } catch (e) {
        if (turn.current !== mine) return
        setNote((e as Error).message === 'taken' ? 'Reopening your wall…' : (e as Error).message)
        await new Promise(ok => setTimeout(ok, 3000))
        if (turn.current !== mine) return
      }
    }
  }

  // ---- a member ----
  const follow = async (s: Session) => {
    stop()
    const mine = turn.current
    show(s)
    for (;;) {
      try {
        const opened = await joinHub(s.code, {
          message: raw => {
            const m = raw as { t?: string; wall?: unknown; you?: unknown; text?: unknown }
            if (turn.current !== mine) return
            const got = m.t === 'wall' ? readWall(m.wall) : null
            if (got && typeof m.you === 'number') { keep({ wall: got, you: m.you }); setNote('') }
            else if (m.t === 'note' && typeof m.text === 'string') setNote(m.text)
            else if (m.t === 'removed') { forget(); setNote('The host removed you from this wall.') }
          },
          lost: () => { if (turn.current === mine) void follow(session.current!) },
        }, 'wall')
        if (turn.current !== mine) return opened.close()
        link.current = opened
        setOnline(true); setNote('')
        opened.send({ t: 'hello', key: s.key, name: s.name })
        return
      } catch {
        if (turn.current !== mine) return
        setNote(WAITING)
        await new Promise(ok => setTimeout(ok, 5000))
        if (turn.current !== mine) return
      }
    }
  }

  const forget = () => { stop(); write(null); session.current = null; setWall(null); setYou(0); setCode(''); setHosting(false); setNote('') }

  useEffect(() => {
    const s = read()
    if (s?.keys && s.wall) void lead(s)
    else if (s && !s.keys) void follow(s)
    return stop
  }, [])

  return {
    wall, you, code, online, hosting, note,
    create: (name: string, title: string) => { const c = newCode(); void lead({ key: phoneKey(), name, code: c, you: HOST, wall: newWall(c, name, title), keys: {} }) },
    join: (to: string, name: string) => {
      void follow({ key: phoneKey(), name, code: cleanCode(to), you: 0, wall: null })
    },
    leave: forget,
    send: (action: WallAction) => {
      setNote('')
      if (session.current?.keys) run(HOST, action)
      else link.current?.send({ t: 'act', action })
    },
  }
}
export type PartyWall = ReturnType<typeof useWall>
