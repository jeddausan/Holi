import type { Gift } from './gifts'
import type { Team } from './teams'

export const KEY = 'holi.v1'

export interface Saved {
  name: string // shown to the others in live Bingo
  marks: Record<string, number[]> // "CODE-card" -> marked numbers
  raffle: string
  drawn: string[]
  snow: boolean
  voice: boolean // read the called numbers out loud
  teams: Team[] // empty when charades is not played in teams
  turn: number
  givers: string // gift exchange names, one on each line
  draw: Gift[]
}

export const fresh = (): Saved => ({ name: '', marks: {}, raffle: '', drawn: [], snow: true, voice: true, teams: [], turn: 0, givers: '', draw: [] })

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
    const marks = Object.entries(object(raw.marks)).map(([k, v]) => [k, balls(v)])
    return {
      name: text(raw.name).slice(0, 20),
      marks: Object.fromEntries(marks) as Saved['marks'],
      raffle: text(raw.raffle),
      drawn: Array.isArray(raw.drawn) ? raw.drawn.filter((n): n is string => typeof n === 'string') : [],
      snow: raw.snow !== false,
      voice: raw.voice !== false,
      teams,
      turn: Number.isInteger(raw.turn) && (raw.turn as number) >= 0 && (raw.turn as number) < teams.length ? (raw.turn as number) : 0,
      givers: text(raw.givers),
      draw,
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
