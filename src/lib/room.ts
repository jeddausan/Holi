import { cardFor, isCardNumber } from './bingo'
import { balance, BETS, purse, roundBet, START, USUAL } from './coins'
import { nextPattern, toGo, winningCells } from './patterns'
import type { Rand } from './random'

// The rules of a live game. Only the phone that made the room runs them; the others are told the result.

export type Player = { seat: number; name: string; card: number | null; online: boolean; marks: number[]; coins: number; staked: number; reacted?: number }
export type Winner = { seat: number; name: string; card: number }
export type Round = { round: number; pattern: string; winners: { seat: number; name: string }[] }
export type Room = {
  code: string
  phase: 'lobby' | 'playing' | 'won'
  round: number
  pattern: string
  bag: string[]
  called: number[]
  caller: number // the seat that is host now
  asking: number | null // a seat that wants to be host
  players: Player[]
  winners: Winner[]
  bet: number // the host's bet for each round
  past?: Round[] // who won each round so far (absent in games saved before this)
  golden?: boolean // this round’s winner gets double
  cheer?: { id: number; seat: number; face: number } // the latest reaction
}
export type Action =
  | { type: 'choose'; card: number }
  | { type: 'bet'; amount: number }
  | { type: 'mark'; number: number }
  | { type: 'start' } | { type: 'draw' } | { type: 'next' } | { type: 'ask' }
  | { type: 'answer'; accept: boolean }
  | { type: 'react'; face: number }

export const OWNER = 1
export const MOST_PLAYERS = 40
export const FACES = ['😂', '🔥', '😱', '👏']
const CALM = 1500 // at least this long between one player’s reactions
const cleanName = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, 20)

export function newRoom(code: string, name: string, rand: Rand = Math.random): Room {
  return {
    code, phase: 'lobby', round: 1, ...nextPattern([], '', rand), called: [], caller: OWNER, asking: null,
    players: [{ seat: OWNER, name: cleanName(name) || 'Host', card: null, online: true, marks: [], ...purse() }], winners: [], bet: USUAL,
  }
}

export function addPlayer(room: Room, name: string): Room | string {
  if (room.players.length >= MOST_PLAYERS) return 'This game is full.'
  const seat = room.players.length + 1
  return { ...room, players: [...room.players, { seat, name: cleanName(name) || `Player ${seat}`, card: null, online: true, marks: [], ...purse() }] }
}

export function setOnline(room: Room, seat: number, online: boolean): Room {
  return {
    ...room,
    players: room.players.map(p => (p.seat === seat ? { ...p, online } : p)),
    asking: !online && room.asking === seat ? null : room.asking,
  }
}

/** Gives the draw back to the room phone if the host is still away. */
export const reclaimHost = (room: Room): Room =>
  room.players.find(p => p.seat === room.caller)?.online ? room : { ...room, caller: OWNER }

/** The room after one player's action, or why it is refused. */
export function act(room: Room, seat: number, action: Action, rand: Rand = Math.random, now = Date.now()): Room | string {
  const me = room.players.find(p => p.seat === seat)
  if (!me) return 'You are not in this game.'
  const host = seat === room.caller

  switch (action.type) {
    case 'choose':
      if (room.phase !== 'lobby') return 'Cards are locked while a round is running.'
      if (!isCardNumber(action.card)) return 'That is not a card.'
      if (room.players.some(p => p.seat !== seat && p.card === action.card)) return 'Someone else has that card. Choose another.'
      return { ...room, players: room.players.map(p => (p.seat === seat ? { ...p, card: action.card } : p)) }
    case 'bet':
      if (!host || room.phase !== 'lobby') return 'Only the host sets the bet, before a round.'
      if (!BETS.includes(action.amount)) return 'That is not a bet.'
      if (roundBet({ ...room, bet: action.amount }) !== action.amount) return 'Someone does not have that many coins.'
      return { ...room, bet: action.amount }
    case 'start': {
      if (!host || room.phase !== 'lobby') return 'Only the host can start.'
      const waiting = room.players.filter(p => p.online && p.card === null)
      if (waiting.length) return `Still choosing a card: ${waiting.map(p => p.name).join(', ')}.`
      // Only phones that are here pay, and only those who paid can play the round.
      const bet = roundBet(room)
      const players = room.players.map(p => {
        const staked = p.online && p.card !== null ? Math.min(bet, p.coins) : 0
        return { ...p, staked, coins: p.coins - staked }
      })
      return { ...room, players, phase: 'playing' }
    }
    case 'draw': {
      if (!host || room.phase !== 'playing') return 'Only the host can draw, during a round.'
      const left = Array.from({ length: 75 }, (_, i) => i + 1).filter(n => !room.called.includes(n))
      if (!left.length) return 'All numbers have been drawn.'
      return { ...room, called: [...room.called, left[Math.floor(rand() * left.length)]] }
    }
    case 'mark': {
      if (room.phase === 'lobby') return 'The round has not started.'
      if (me.card === null || !me.staked) return 'You join in the next round.'
      const card = cardFor(room.code, me.card)
      const n = action.number
      if (!n || !card.flat().includes(n)) return 'That number is not on your card.'
      if (!room.called.includes(n)) return `${n} has not been drawn yet.`
      if (me.marks.includes(n)) return room
      const marks = [...me.marks, n]
      const players = room.players.map(p => (p.seat === seat ? { ...p, marks } : p))
      // The tap that completes the pattern wins: there is nothing else to press.
      if (room.winners.some(w => w.seat === seat) || !winningCells(card, marks, room.pattern)) return { ...room, players }
      const winners = [...room.winners, { seat, name: me.name, card: me.card }]
      const entry = { round: room.round, pattern: room.pattern, winners: winners.map(w => ({ seat: w.seat, name: w.name })) }
      return { ...room, players, phase: 'won', winners, past: [...(room.past ?? []).filter(p => p.round !== room.round), entry] }
    }
    case 'next':
      if (!host || room.phase !== 'won') return 'Only the host can start the next round, after a winner.'
      return {
        ...room, ...nextPattern(room.bag, room.pattern, rand), golden: !room.golden && rand() < 0.2, phase: 'lobby', round: room.round + 1, called: [], winners: [],
        players: room.players.map(p => {
          const coins = balance(room, p.seat)
          return { ...p, marks: [], staked: 0, coins: coins < BETS[0] ? START : coins }
        }),
      }
    case 'ask':
      if (host) return 'You are the host.'
      if (room.asking !== null) return 'Someone else is already asking.'
      return { ...room, asking: seat }
    case 'answer':
      if (!host || room.asking === null) return 'There is no request to answer.'
      return { ...room, caller: action.accept ? room.asking : room.caller, asking: null }
    case 'react': {
      if (!FACES[action.face]) return 'That is not a reaction.'
      if (now - (me.reacted ?? 0) < CALM) return room
      const players = room.players.map(p => (p.seat === seat ? { ...p, reacted: now } : p))
      return { ...room, players, cheer: { id: (room.cheer?.id ?? 0) + 1, seat, face: action.face } }
    }
  }
}

/** Who is one or two numbers from the pattern, nearest first. Counted from their taps. */
export function closest(room: Room) {
  if (room.phase !== 'playing') return []
  return room.players
    .filter(p => p.staked && p.card !== null)
    .map(p => ({ seat: p.seat, name: p.name, need: toGo(cardFor(room.code, p.card!), p.marks, room.pattern) }))
    .filter(p => p.need === 1 || p.need === 2)
    .sort((a, b) => a.need - b.need || a.seat - b.seat)
}

/** Whoever has won the most rounds, together if they are level. */
export function champions(past: Round[]) {
  const tally = new Map<number, { name: string; wins: number }>()
  for (const w of past.flatMap(p => p.winners)) tally.set(w.seat, { name: w.name, wins: (tally.get(w.seat)?.wins ?? 0) + 1 })
  const wins = Math.max(0, ...[...tally.values()].map(t => t.wins))
  return wins ? { wins, names: [...tally].filter(([, t]) => t.wins === wins).sort(([a], [b]) => a - b).map(([, t]) => t.name) } : null
}

export function readAction(raw: unknown): Action | null {
  if (!raw || typeof raw !== 'object') return null
  const a = raw as Record<string, unknown>
  if (a.type === 'start' || a.type === 'draw' || a.type === 'next' || a.type === 'ask') return { type: a.type }
  if (a.type === 'bet' && typeof a.amount === 'number') return { type: 'bet', amount: a.amount }
  if (a.type === 'mark' && typeof a.number === 'number') return { type: 'mark', number: a.number }
  if (a.type === 'choose' && typeof a.card === 'number') return { type: 'choose', card: a.card }
  if (a.type === 'answer' && typeof a.accept === 'boolean') return { type: 'answer', accept: a.accept }
  if (a.type === 'react' && typeof a.face === 'number') return { type: 'react', face: a.face }
  return null
}

/** A room from the host, or null if the screens could not show it. */
export function readRoom(raw: unknown): Room | null {
  const r = raw as Room | null
  const int = Number.isInteger
  const text = (v: unknown) => typeof v === 'string'
  const list = (v: unknown, fine: (item: any) => boolean) => Array.isArray(v) && v.every(fine)
  const winner = (w: any) => !!w && int(w.seat) && text(w.name)
  const fine = !!r && text(r.code) && ['lobby', 'playing', 'won'].includes(r.phase) && int(r.round) && text(r.pattern)
    && list(r.bag, text) && list(r.called, int) && int(r.caller) && (r.asking === null || int(r.asking)) && int(r.bet)
    && list(r.players, p => winner(p) && (p.card === null || int(p.card)) && typeof p.online === 'boolean' && list(p.marks, int) && int(p.coins) && int(p.staked))
    && list(r.winners, w => winner(w) && int(w.card))
    && (r.past === undefined || list(r.past, p => !!p && int(p.round) && text(p.pattern) && list(p.winners, winner)))
    && (r.cheer === undefined || (!!r.cheer && int(r.cheer.id) && int(r.cheer.seat) && int(r.cheer.face)))
  return fine ? r : null
}
