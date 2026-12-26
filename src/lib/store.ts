import { designById, MESSAGE_MAX, type Card } from './card'
import type { Gift } from './gifts'
import type { Team } from './teams'
import { DARES } from './wheel'

export const KEY = 'holi.v1'

export interface Saved {
  name: string // shown to the others in live Bingo
  raffle: string
  drawn: string[]
  snow: boolean
  sounds: boolean // the drum rattling when a number is drawn
  voice: boolean // read the called numbers out loud
  music: boolean // carols while the app is open
  guestMusic: boolean // the same, while this phone has joined someone else's game or wall
  teams: Team[] // empty when charades is not played in teams
  turn: number
  givers: string // gift exchange names, one on each line
  draw: Gift[]
  card: Card // the greeting card being written; its photo is never saved
  wheel: string // what is on the wheel, one on each line
  wishes: string // no screen shows these any more; kept so that what people typed is not lost
  chairs: string // who plays musical chairs, one on each line
}

export const fresh = (): Saved => ({ name: '', raffle: '', drawn: [], snow: true, sounds: true, voice: true, music: true, guestMusic: false, teams: [], turn: 0, givers: '', draw: [], card: { design: 'tree', message: '', from: '' }, wheel: DARES, wishes: '', chairs: '' })

const object = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
const text = (v: unknown) => (typeof v === 'string' ? v : '')

export function load(storage: Pick<Storage, 'getItem'>): Saved {
  try {
    const raw = object(JSON.parse(storage.getItem(KEY) ?? '{}'))
    const teams = (Array.isArray(raw.teams) ? raw.teams : []).filter(t => t && typeof t === 'object').slice(0, 4).map(object)
      .map(t => ({ name: text(t.name).slice(0, 20), score: Number.isInteger(t.score) ? (t.score as number) : 0 }))
    const draw = (Array.isArray(raw.draw) ? raw.draw : []).map(object)
      .filter(g => text(g.giver) && text(g.to)).map(g => ({ giver: text(g.giver), to: text(g.to) }))
    return {
      name: text(raw.name).slice(0, 20),
      raffle: text(raw.raffle),
      drawn: Array.isArray(raw.drawn) ? raw.drawn.filter((n): n is string => typeof n === 'string') : [],
      snow: raw.snow !== false,
      sounds: raw.sounds !== false,
      voice: raw.voice !== false,
      music: raw.music !== false,
      guestMusic: raw.guestMusic === true,
      teams,
      turn: Number.isInteger(raw.turn) && (raw.turn as number) >= 0 && (raw.turn as number) < teams.length ? (raw.turn as number) : 0,
      givers: text(raw.givers),
      draw,
      wheel: typeof raw.wheel === 'string' ? raw.wheel : DARES,
      wishes: text(raw.wishes).slice(0, 2000),
      chairs: text(raw.chairs).slice(0, 2000),
      card: { design: designById(text(object(raw.card).design)).id, message: text(object(raw.card).message).slice(0, MESSAGE_MAX), from: text(object(raw.card).from).slice(0, 30) },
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
