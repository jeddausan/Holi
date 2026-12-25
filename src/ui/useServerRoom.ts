// Live Bingo through the game server. The phone only asks; the server decides and tells everyone.
import { useEffect, useRef, useState } from 'react'
import { cleanCode } from '../lib/bingo'
import type { Action, Room } from '../lib/room'
import type { Game } from './useRoom'

export const SERVER: string = import.meta.env.VITE_GAME_SERVER ?? ''
const TOKEN = 'holi.server'
const REPLACED = 4000 // the server's sign that another tab or phone took this seat

const readToken = () => { try { return localStorage.getItem(TOKEN) ?? '' } catch { return '' } }
const writeToken = (token: string) => {
  try {
    if (token) localStorage.setItem(TOKEN, token)
    else localStorage.removeItem(TOKEN)
  } catch { /* private mode: a reload leaves the game */ }
}

export function useServerRoom(): Game {
  const [room, setRoom] = useState<Room | null>(null)
  const [seat, setSeat] = useState(0)
  const [status, setStatus] = useState<Game['status']>('idle')
  const [note, setNote] = useState('')
  const [offers, setOffers] = useState<number[]>([])
  const socket = useRef<WebSocket | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    const ws = socket.current
    socket.current = null
    ws?.close()
  }
  const reset = () => { stop(); writeToken(''); setRoom(null); setSeat(0); setOffers([]); setStatus('idle') }

  /** `hello` is what to ask once connected; after that the token brings us back. */
  const connect = (hello: object) => {
    stop()
    setStatus('connecting')
    const ws = new WebSocket(SERVER)
    socket.current = ws
    let seated = false
    const mine = () => socket.current === ws
    // a free server sleeps when nobody plays, and takes a while to answer the first caller
    timers.current.push(setTimeout(() => { if (mine() && ws.readyState === WebSocket.CONNECTING) setNote('Waking up the game server. This can take a minute…') }, 4000))
    ws.onopen = () => ws.send(JSON.stringify(hello))
    ws.onmessage = e => {
      if (!mine()) return
      const m = JSON.parse(String(e.data)) as { t: string; token?: string; room?: Room; you?: number; text?: string; cards?: number[] }
      if (m.t === 'welcome') { seated = true; writeToken(m.token!); setStatus('on'); setNote('') }
      else if (m.t === 'state') { setRoom(m.room!); setSeat(m.you!); setNote('') }
      else if (m.t === 'offer') setOffers(m.cards!)
      else if (m.t === 'note') {
        setNote(m.text!)
        if (!seated) reset() // a wrong code, or a game that has ended: let them start again
      }
    }
    ws.onclose = e => {
      if (!mine()) return
      socket.current = null
      if (e.code === REPLACED) { setStatus('idle'); setRoom(null); setNote('This game is now open in another tab or phone.'); return }
      setStatus('lost'); setNote('Cannot reach the game server. Trying again…')
      const token = readToken()
      timers.current.push(setTimeout(() => connect(token ? { t: 'resume', token } : hello), 3000))
    }
  }
  const tell = (message: object) => {
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(message))
  }

  useEffect(() => {
    const token = readToken()
    if (token) connect({ t: 'resume', token })
    return stop
  }, [])

  return {
    room, seat, status, note, offers,
    hosted: false,
    me: room?.players.find(p => p.seat === seat) ?? null,
    code: room?.code ?? '',
    create: name => { setNote(''); connect({ t: 'create', name }) },
    join: (code, name) => { setNote(''); setRoom(null); writeToken(''); connect({ t: 'join', code: cleanCode(code), name }) },
    leave: () => { tell({ t: 'leave' }); reset(); setNote('') },
    send: (action: Action) => { setNote(''); tell({ t: 'act', action }) },
    offer: () => tell({ t: 'offer' }),
  }
}
