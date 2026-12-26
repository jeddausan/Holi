// What is worth telling someone about, worked out from how things were and how they are now.
import type { Room } from './room'
import type { Wall } from './wall'

export type News = { id: string; title: string; text: string; href: string }

export function wallNews(before: Wall | null, now: Wall | null, you: number): News[] {
  if (!before || !now || before.code !== now.code) return []
  const last = before.posts.at(-1)?.id ?? 0
  const fresh = now.posts.filter(p => p.id > last && p.by !== you)
  if (!fresh.length) return []
  const text = fresh.length === 1 ? `${fresh[0].name}: ${fresh[0].text}` : `${fresh.length} new messages`
  return [{ id: `wall-${fresh.at(-1)!.id}`, title: now.title || 'Party wall', text, href: '#wall' }]
}

export function bingoNews(before: Room | null, now: Room | null, seat: number): News[] {
  if (!before || !now || before.code !== now.code) return []
  const news = (kind: string, text: string): News => ({ id: `bingo-${kind}-${now.round}`, title: 'Bingo', text, href: '#bingo' })
  const out: News[] = []
  if (before.phase === 'lobby' && now.phase === 'playing' && seat !== now.caller) out.push(news('start', 'A round has started.'))
  if (!before.winners.length && now.winners.length) {
    out.push(news('won', now.winners.some(w => w.seat === seat) ? 'You won the round!' : `${now.winners.map(w => w.name).join(' & ')} won the round.`))
  }
  if (now.asking !== null && before.asking !== now.asking && seat === now.caller) {
    out.push(news(`ask-${now.asking}`, `${now.players.find(p => p.seat === now.asking)?.name ?? 'Someone'} wants to be the host.`))
  }
  return out
}

const LATE = 5 * 60_000 // a phone that wakes long afterwards says nothing

export function midnightNews(before: Date, now: Date): News[] {
  const year = before.getFullYear() + (before.getMonth() === 0 ? 0 : 1)
  const midnight = new Date(year, 0, 1).getTime()
  const passed = (t: number) => before.getTime() < t && now.getTime() >= t && now.getTime() - t < LATE
  const news = (id: string, text: string): News => ({ id: `${id}-${year}`, title: 'Holi', text, href: '#midnight' })
  if (passed(midnight)) return [news('midnight', `Happy New Year ${year}!`)]
  return passed(midnight - 10 * 60_000) ? [news('soon', '10 minutes to midnight.')] : []
}

/** A calendar entry for New Year’s Eve. The calendar rings even when Holi is closed. */
export function reminder(today: Date): string {
  const year = today.getFullYear()
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Holi//EN', 'BEGIN:VEVENT',
    `UID:holi-midnight-${year}`, `DTSTAMP:${today.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${year}1231T235000`, 'DURATION:PT20M', `SUMMARY:Countdown to ${year + 1} on Holi`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:10 minutes to midnight', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}
