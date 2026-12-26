import { expect, test } from 'vitest'
import { addPost, deletePost, join, newWall, nextQuote, readAction, readWall, removeMember, TEXT_MAX, type Wall } from '../src/lib/wall'

const ok = <T,>(x: T | string): T => { if (typeof x === 'string') throw new Error(x); return x }
const two = () => ok(join(newWall('ABC234', 'Jed'), 'Ana')).wall

test('the host makes the wall and others join it', () => {
  const w = two()
  expect(w.members.map(m => [m.id, m.name])).toEqual([[1, 'Jed'], [2, 'Ana']])
})
test('every message is kept with who wrote it, newest last', () => {
  let w = ok(addPost(two(), 2, '  Maligayang   Pasko!  ', 1000))
  w = ok(addPost(w, 1, 'Salamat', 1000))
  expect(w.posts.map(p => [p.name, p.text])).toEqual([['Ana', 'Maligayang Pasko!'], ['Jed', 'Salamat']])
  expect(new Set(w.posts.map(p => p.id)).size).toBe(2)
})
test('empty, too fast and unknown writers are refused; long text is cut', () => {
  const w = ok(addPost(two(), 2, 'Hi', 1000))
  expect(typeof addPost(w, 2, '   ', 9000)).toBe('string')
  expect(typeof addPost(w, 2, 'Again', 1500)).toBe('string')
  expect(typeof addPost(w, 7, 'Who', 9000)).toBe('string')
  expect(ok(addPost(w, 2, 'x'.repeat(999), 9000)).posts[1].text).toHaveLength(TEXT_MAX)
})
test('only the host removes members; their messages stay and they cannot post', () => {
  const w = ok(addPost(two(), 2, 'Hi', 1000))
  expect(typeof removeMember(w, 2, 1)).toBe('string')
  expect(typeof removeMember(w, 1, 1)).toBe('string')
  const gone = ok(removeMember(w, 1, 2))
  expect(gone.members[1].removed).toBe(true)
  expect(gone.posts).toHaveLength(1)
  expect(typeof addPost(gone, 2, 'Still here?', 9000)).toBe('string')
})
test('a message is deleted by its writer or the host only', () => {
  let w: Wall = ok(join(two(), 'Ben')).wall
  w = ok(addPost(w, 2, 'Hi', 1000))
  const id = w.posts[0].id
  expect(typeof deletePost(w, 3, id)).toBe('string')
  expect(ok(deletePost(w, 2, id)).posts).toHaveLength(0)
  expect(ok(deletePost(w, 1, id)).posts).toHaveLength(0)
})
test('a full wall takes no more members, and keeps only the latest 200 messages', () => {
  let w = newWall('ABC234', 'Jed')
  for (let i = 0; i < 49; i++) w = ok(join(w, 'P' + i)).wall
  expect(typeof join(w, 'one more')).toBe('string')
  for (let i = 0; i < 205; i++) w = ok(addPost(w, 1, 'n' + i, i * 5000))
  expect([w.posts.length, w.posts[0].text]).toEqual([200, 'n5'])
})
test('nonsense from another phone is ignored', () => {
  expect(readAction({ type: 'post', text: 'hi' })).toEqual({ type: 'post', text: 'hi' })
  for (const bad of [null, {}, { type: 'post', text: 5 }, { type: 'delete', id: 'a' }, { type: 'nuke' }]) expect(readAction(bad)).toBeNull()
  expect(readWall(two())).toEqual(two())
  for (const bad of [null, {}, { code: 'A', members: 1, posts: [] }]) expect(readWall(bad)).toBeNull()
})

test('falling quotes give every message a turn, and a new one goes next', () => {
  const posts = [1, 2, 3].map(id => ({ id, by: 1, name: 'Jed', text: 'n' + id, at: id }))
  const seen = new Map<number, number>()
  const turns = (count: number, list = posts) => Array.from({ length: count }, () => nextQuote(list, seen)!.id)
  expect(turns(4)).toEqual([1, 2, 3, 1])
  expect(turns(1, [...posts, { id: 4, by: 1, name: 'Ana', text: 'new', at: 4 }])).toEqual([4])
  expect(nextQuote([], new Map())).toBeUndefined()
})

test('the host names the wall', () => {
  expect(newWall('ABC234', 'Jed', '  Pasko   2026 ').title).toBe('Pasko 2026')
  expect(newWall('ABC234', 'Jed').title).toBe('Jed’s wall')
  expect(newWall('ABC234', 'Jed', 'x'.repeat(99)).title).toHaveLength(30)
  const before = { code: 'ABC234', members: [], posts: [], next: 1 } // a wall made before walls had names
  expect(readWall(before)).toEqual(before)
  expect(readWall({ ...before, title: 5 })).toBeNull()
})
