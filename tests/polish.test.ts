import { expect, test } from 'vitest'
import { musicOn } from '../src/lib/music'
import { fresh, KEY, load } from '../src/lib/store'
import { addPost, join, keepsake, newWall, type Wall } from '../src/lib/wall'

test('music plays on your own phone, and stays off on a guest’s until they turn it on', () => {
  expect(musicOn(fresh(), false)).toBe(true)
  expect(musicOn(fresh(), true)).toBe(false)
  expect(musicOn({ music: true, guestMusic: true }, true)).toBe(true)
  expect(musicOn({ music: false, guestMusic: true }, false)).toBe(false)
  expect(load({ getItem: k => (k === KEY ? '{"guestMusic":true}' : null) }).guestMusic).toBe(true)
})
test('the keepsake holds the wall’s name and every message, oldest first', () => {
  const ok = (x: Wall | string) => x as Wall
  let w = (join(newWall('ABC234', 'Jed', 'Pasko'), 'Ana') as { wall: Wall }).wall
  w = ok(addPost(w, 2, 'Salamat po', Date.UTC(2026, 11, 25, 12)))
  w = ok(addPost(w, 1, 'Maligayang Pasko', Date.UTC(2026, 11, 26, 12)))
  const text = keepsake(w)
  expect(text.startsWith('Pasko\n')).toBe(true)
  expect(text).toMatch(/Ana \([^)]*25[^)]*\): Salamat po[\s\S]*Jed \([^)]*26[^)]*\): Maligayang Pasko/)
})
