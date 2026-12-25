import jsQR from 'jsqr'
import { expect, test } from 'vitest'
import { drawGifts, giftCode, readGift } from '../src/lib/gifts'
import { qrMatrix } from '../src/lib/qr'
import { load } from '../src/lib/store'
import { addPoints, nextTurn } from '../src/lib/teams'

test('the QR code reads back as the link', () => {
  const link = 'https://jeddausan.github.io/Holi/#card/AB12C'
  const m = qrMatrix(link)
  const scale = 4, quiet = 4, size = (m.length + quiet * 2) * scale
  const pixels = new Uint8ClampedArray(size * size * 4).fill(255)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (m[Math.floor(y / scale) - quiet]?.[Math.floor(x / scale) - quiet]) pixels.fill(0, (y * size + x) * 4, (y * size + x) * 4 + 3)
  }
  expect(jsQR(pixels, size, size)?.data).toBe(link)
})

test('everyone gives one gift, gets one gift and never draws themselves', () => {
  const people = ['Ana', 'Ben', 'Cara', 'Dan', 'Eve']
  for (let round = 0; round < 200; round++) {
    const draw = drawGifts(people)
    expect(draw.map(d => d.giver).sort()).toEqual(people)
    expect(draw.map(d => d.to).sort()).toEqual(people)
    expect(draw.every(d => d.giver !== d.to)).toBe(true)
  }
})
test('a draw needs three people', () => expect(drawGifts(['Ana', 'Ben'])).toEqual([]))
test('a secret link keeps any name and hides it from a glance', () => {
  const code = giftCode('Niño', 'José 🎄')
  expect(code).toMatch(/^[A-Za-z0-9_-]+$/)
  expect(code).not.toContain('Jos')
  expect(readGift(code)).toEqual({ giver: 'Niño', to: 'José 🎄' })
})
test('a broken secret link reads as nothing', () => {
  for (const bad of ['', '!!!', 'aGVsbG8', giftCode('A', 'B').slice(0, 5)]) expect(readGift(bad)).toBe(null)
})

test('points go to one team and the turn moves round', () => {
  const teams = [{ name: 'Red', score: 2 }, { name: 'Green', score: 0 }]
  expect(addPoints(teams, 1, 5).map(t => t.score)).toEqual([2, 5])
  expect(nextTurn(1, 2)).toBe(0)
})
test('saved teams and draws are cleaned', () => {
  const s = load({ getItem: () => '{"teams":[{"name":"Red","score":3},{"score":"x"},null],"turn":9,"draw":[{"giver":"Ana","to":"Ben"},{"giver":1}]}' })
  expect(s.teams).toEqual([{ name: 'Red', score: 3 }, { name: '', score: 0 }])
  expect(s.turn).toBe(0)
  expect(s.draw).toEqual([{ giver: 'Ana', to: 'Ben' }])
  const none = load({ getItem: () => null })
  expect(none.teams).toEqual([])
})
