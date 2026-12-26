import { expect, test } from 'vitest'
import { bingoNews, midnightNews, reminder, wallNews } from '../src/lib/notify'
import { act, addPlayer, newRoom, type Room } from '../src/lib/room'
import { addPost, join, newWall, type Wall } from '../src/lib/wall'

const ok = <T,>(x: T | string) => x as T

test('a new message from someone else is news; your own, and the first load, are not', () => {
  const empty = (join(newWall('ABC234', 'Jed', 'Pasko'), 'Ana') as { wall: Wall }).wall
  const one = ok<Wall>(addPost(empty, 2, 'Salamat po', 10_000))
  expect(wallNews(empty, one, 1)).toMatchObject([{ title: 'Pasko', text: 'Ana: Salamat po', href: '#wall' }])
  expect(wallNews(empty, one, 2)).toEqual([])
  expect(wallNews(null, one, 1)).toEqual([])
  const three = ok<Wall>(addPost(ok<Wall>(addPost(one, 2, 'Ingat', 20_000)), 2, 'Bye', 30_000))
  expect(wallNews(one, three, 1)).toMatchObject([{ text: '2 new messages' }])
})
test('bingo tells of a start, a winner, and a request to host', () => {
  const must = (r: Room | string) => ok<Room>(r)
  const lobby = [1, 2].reduce((r, s) => must(act(r, s, { type: 'choose', card: 10000 + s })), must(addPlayer(newRoom('STAR', 'Ana'), 'Ben')))
  const playing = must(act(lobby, 1, { type: 'start' }))
  expect(bingoNews(lobby, playing, 2).map(n => n.text)).toEqual(['A round has started.'])
  expect(bingoNews(lobby, playing, 1)).toEqual([]) // the host started it
  const won: Room = { ...playing, phase: 'won', winners: [{ seat: 2, name: 'Ben', card: 10002 }] }
  expect(bingoNews(playing, won, 1).map(n => n.text)).toEqual(['Ben won the round.'])
  expect(bingoNews(playing, won, 2).map(n => n.text)).toEqual(['You won the round!'])
  const asked = must(act(lobby, 2, { type: 'ask' }))
  expect(bingoNews(lobby, asked, 1).map(n => n.text)).toEqual(['Ben wants to be the host.'])
  expect(bingoNews(lobby, asked, 2)).toEqual([])
  expect(bingoNews(null, playing, 2)).toEqual([])
})
test('midnight is announced ten minutes before and when it comes, once, and not long after', () => {
  const at = (d: number, h: number, m: number, s = 0, month = 11, year = 2026) => new Date(year, month, d, h, m, s)
  expect(midnightNews(at(31, 23, 49, 59), at(31, 23, 50))).toMatchObject([{ text: '10 minutes to midnight.' }])
  expect(midnightNews(at(31, 23, 50), at(31, 23, 50, 1))).toEqual([])
  expect(midnightNews(at(31, 23, 59, 59), at(1, 0, 0, 0, 0, 2027))).toMatchObject([{ text: 'Happy New Year 2027!' }])
  expect(midnightNews(at(31, 22, 0), at(1, 9, 0, 0, 0, 2027))).toEqual([]) // the phone slept through it
})
test('the calendar reminder rings ten minutes before midnight', () => {
  const file = reminder(new Date(2026, 11, 26))
  expect(file).toContain('DTSTART:20261231T235000')
  expect(file).toContain('BEGIN:VALARM')
  expect(file.split('\r\n')[0]).toBe('BEGIN:VCALENDAR')
})
