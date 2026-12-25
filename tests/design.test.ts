import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { flakes, fall } from '../src/lib/snow'
import { fresh, KEY, load } from '../src/lib/store'

const css = readFileSync('src/style.css', 'utf8')
const colour = (name: string) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))![1]
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [light(colour(a)), light(colour(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

test('text is readable on the cream page and on cards', () => {
  for (const ink of ['text', 'dim', 'main', 'pine', 'bad'])
    for (const paper of ['bg', 'card']) expect(contrast(ink, paper), `${ink} on ${paper}`).toBeGreaterThanOrEqual(4.5)
  expect(contrast('on-main', 'main')).toBeGreaterThanOrEqual(4.5)
})

test('snow stays on the screen, however long it falls', () => {
  let snow = flakes(40, 390, 800, () => 0.5)
  expect(snow).toHaveLength(40)
  for (let i = 0; i < 600; i++) snow = fall(snow, 0.05, 390, 800)
  for (const f of snow) {
    expect(f.x).toBeGreaterThanOrEqual(-f.r); expect(f.x).toBeLessThanOrEqual(390 + f.r)
    expect(f.y).toBeGreaterThanOrEqual(-f.r); expect(f.y).toBeLessThanOrEqual(800 + f.r)
  }
})

test('snow is on unless someone turned it off', () => {
  expect(fresh().snow).toBe(true)
  expect(load({ getItem: () => null }).snow).toBe(true)
  expect(load({ getItem: (k: string) => (k === KEY ? '{"snow":false}' : null) }).snow).toBe(false)
})
