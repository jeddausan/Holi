// The game as a server runs it: it owns every room, draws every number and checks every win.
// Phones only ask. There is nothing about money here, and nothing for it to connect to.
import { cardChoices, cleanCode } from '../src/lib/bingo'
import { act, addPlayer, newRoom, readAction, setOnline, type Action, type Room } from '../src/lib/room'
import type { Rand } from '../src/lib/random'

export type Phone = { send: (message: object) => void; drop: (replaced?: boolean) => void }

const LARGEST = 2000 // characters in one message
const PER_SECOND = 40 // messages from one phone
const BAD_TRIES = 5 // wrong codes or tokens before a phone is cut off
const MOST_ROOMS = 500
const HOST_GRACE = 30_000
const IDLE = 12 * 3600_000
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

/** Randomness a player cannot predict. */
const secure: Rand = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32
const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('')

type Table = {
  room: Room
  phones: Map<number, Phone>
  offers: Map<number, number[]> // the cards each seat was last shown
  touched: number
  grace?: ReturnType<typeof setTimeout>
}
type Seat = { table: Table; seat: number; token: string }

export function createGame({ rand = secure, now = Date.now }: { rand?: Rand; now?: () => number } = {}) {
  const tables = new Map<string, Table>()
  const sessions = new Map<string, Seat>() // by token; a token is only ever sent to its own phone

  const publish = (table: Table, room: Room) => {
    table.room = room
    table.touched = now()
    for (const [you, phone] of table.phones) phone.send({ t: 'state', room, you })
  }

  /** If the host stays away, the first player who is here takes over the draw. */
  const watchHost = (table: Table) => {
    clearTimeout(table.grace)
    if (table.phones.has(table.room.caller)) return
    table.grace = setTimeout(() => {
      const here = table.room.players.find(p => table.phones.has(p.seat))
      if (here && !table.phones.has(table.room.caller)) publish(table, { ...table.room, caller: here.seat, asking: null })
    }, HOST_GRACE)
  }

  const newCode = () => {
    for (;;) {
      const code = Array.from({ length: 6 }, () => LETTERS[Math.floor(rand() * LETTERS.length)]).join('')
      if (!tables.has(code)) return code
    }
  }

  function connect(phone: Phone) {
    let mine: Seat | null = null
    let bad = 0, count = 0, second = 0, gone = false

    const note = (text: string) => phone.send({ t: 'note', text })
    const leaveSeat = () => {
      if (!mine) return
      const { table, seat } = mine
      mine = null
      if (table.phones.get(seat) !== phone) return // a newer phone has this seat
      table.phones.delete(seat)
      publish(table, setOnline(table.room, seat, false))
      watchHost(table)
    }
    const cut = () => { gone = true; leaveSeat(); phone.drop() }
    const refuse = (text: string) => { note(text); if (++bad >= BAD_TRIES) cut() }

    const sit = (table: Table, seat: number, token: string) => {
      mine = { table, seat, token }
      const before = table.phones.get(seat)
      table.phones.set(seat, phone)
      before?.drop(true)
      phone.send({ t: 'welcome', token, code: table.room.code, seat })
      publish(table, setOnline(table.room, seat, true))
      watchHost(table)
    }
    const enter = (table: Table, seat: number) => {
      const token = newToken()
      sessions.set(token, { table, seat, token })
      sit(table, seat, token)
    }

    const play = (action: Action) => {
      const { table, seat } = mine!
      if (action.type === 'choose' && !table.offers.get(seat)?.includes(action.card)) return note('Choose one of the cards offered to you.')
      const next = act(table.room, seat, action, rand)
      if (typeof next === 'string') return note(next)
      if (action.type === 'next') table.offers.clear()
      publish(table, next)
    }

    function receive(raw: string) {
      if (gone) return
      const at = Math.floor(now() / 1000)
      if (at !== second) { second = at; count = 0 }
      if (raw.length > LARGEST || ++count > PER_SECOND) return cut()
      let m: Record<string, unknown>
      try { m = JSON.parse(raw) } catch { return }
      if (!m || typeof m !== 'object') return

      if (!mine) {
        if (m.t === 'create' && typeof m.name === 'string') {
          if (tables.size >= MOST_ROOMS) return note('The server is full. Try again later.')
          const code = newCode()
          const table: Table = { room: newRoom(code, m.name, rand), phones: new Map(), offers: new Map(), touched: now() }
          tables.set(code, table)
          enter(table, 1)
        } else if (m.t === 'join' && typeof m.code === 'string' && typeof m.name === 'string') {
          const table = tables.get(cleanCode(m.code))
          if (!table) return refuse('No game has that code. Check it and try again.')
          const room = addPlayer(table.room, m.name)
          if (typeof room === 'string') return note(room)
          table.room = room
          enter(table, room.players.length)
        } else if (m.t === 'resume' && typeof m.token === 'string') {
          const found = sessions.get(m.token)
          if (!found) return refuse('That game has ended.')
          sit(found.table, found.seat, found.token)
        }
        return
      }
      if (m.t === 'offer') {
        const cards = cardChoices(3, rand)
        mine.table.offers.set(mine.seat, cards)
        phone.send({ t: 'offer', cards })
      } else if (m.t === 'leave') {
        sessions.delete(mine.token)
        leaveSeat()
      } else if (m.t === 'act') {
        const action = readAction(m.action)
        if (action) play(action)
      }
    }

    return { receive, close: () => { gone = true; leaveSeat() } }
  }

  /** Forgets rooms nobody has used for a long time. */
  function sweep() {
    for (const [code, table] of tables) {
      if (now() - table.touched < IDLE) continue
      clearTimeout(table.grace)
      for (const phone of table.phones.values()) phone.drop()
      tables.delete(code)
      for (const [token, s] of sessions) if (s.table === table) sessions.delete(token)
    }
  }

  return { connect, sweep }
}
