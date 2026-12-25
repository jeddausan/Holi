import { cleanCode, isCardNumber } from './bingo'
import type { Gift } from './gifts'
import type { Team } from './teams'

export const KEY = 'holi.v1'

export interface Saved {
  game: string // the host's game code
  order: number[] // shuffled 1..75
  called: number[]
  cards: Record<string, number> // game code -> my card number
  marks: Record<string, number[]> // "CODE-card" -> marked numbers
  raffle: string
  drawn: string[]
  snow: boolean
  voice: boolean // read the called numbers out loud
  winners: Winner[] // this game only
  teams: Team[] // empty when charades is not played in teams
  turn: number
  givers: string // gift exchange names, one on each line
  draw: Gift[]
}

export type Winner = { card: number; name: string }

export const addWinner = (winners: readonly Winner[], card: number, name: string): Winner[] =>
  [...winners.filter(w => w.card !== card), { card, name: name.trim().slice(0, 30) }]

export const fresh = (): Saved => ({ game: '', order: [], called: [], cards: {}, marks: {}, raffle: '', drawn: [], snow: true, voice: true, winners: [], teams: [], turn: 0, givers: '', draw: [] })

const ball = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 75
const balls = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter(ball))] : [])
const object = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
const text = (v: unknown) => (typeof v === 'string' ? v : '')

export function load(storage: Pick<Storage, 'getItem'>): Saved {
  try {
    const raw = object(JSON.parse(storage.getItem(KEY) ?? '{}'))
    const teams = (Array.isArray(raw.teams) ? raw.teams : []).filter(t => t && typeof t === 'object').slice(0, 4).map(object)
      .map(t => ({ name: text(t.name).slice(0, 20), score: Number.isInteger(t.score) ? (t.score as number) : 0 }))
    const draw = (Array.isArray(raw.draw) ? raw.draw : []).map(object)
      .filter(g => text(g.giver) && text(g.to)).map(g => ({ giver: text(g.giver), to: text(g.to) }))
    const cards = Object.entries(object(raw.cards)).filter(([, n]) => Number.isInteger(n))
    const marks = Object.entries(object(raw.marks)).map(([k, v]) => [k, balls(v)])
    return {
      game: cleanCode(text(raw.game)),
      order: balls(raw.order),
      called: balls(raw.called),
      cards: Object.fromEntries(cards) as Saved['cards'],
      marks: Object.fromEntries(marks) as Saved['marks'],
      raffle: text(raw.raffle),
      drawn: Array.isArray(raw.drawn) ? raw.drawn.filter((n): n is string => typeof n === 'string') : [],
      snow: raw.snow !== false,
      voice: raw.voice !== false,
      teams,
      turn: Number.isInteger(raw.turn) && (raw.turn as number) >= 0 && (raw.turn as number) < teams.length ? (raw.turn as number) : 0,
      givers: text(raw.givers),
      draw,
      winners: (Array.isArray(raw.winners) ? raw.winners : []).map(object)
        .filter(w => isCardNumber(w.card as number))
        .reduce<Winner[]>((all, w) => addWinner(all, w.card as number, text(w.name)), []),
    }
  } catch {
    return fresh()
  }
}

/** Applies a change on top of what is stored, so another open tab is not erased. */
export function update(storage: Pick<Storage, 'getItem' | 'setItem'>, current: Saved, part: Partial<Saved>): Saved {
  let base = current
  try { if (storage.getItem(KEY) !== null) base = load(storage) } catch { /* blocked: keep what is in memory */ }
  const next = { ...base, ...part }
  try { storage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode: play on without saving */ }
  return next
}
