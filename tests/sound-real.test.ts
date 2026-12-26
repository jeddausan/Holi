import { expect, test } from 'vitest'
import { render } from '../src/lib/noise'
import { seeded } from '../src/lib/random'

const RATE = 24000
const make = (id: 'torotot' | 'bell' | 'cracker') => render(id, RATE, seeded('PASKO'))
const loudness = (s: Float32Array, from: number, to: number) => {
  const part = s.subarray(from * RATE, to * RATE)
  return Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length)
}

test('every noise is loud without clipping, and ends in silence', () => {
  for (const id of ['torotot', 'bell', 'cracker'] as const) {
    const s = make(id)
    const peak = s.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    expect(peak, id).toBeGreaterThan(0.8)
    expect(peak, id).toBeLessThanOrEqual(1)
    expect(Math.abs(s.at(-1)!), id).toBeLessThan(0.01)
  }
})
test('a torotot is two blasts with a breath between', () => {
  const s = make('torotot')
  expect(loudness(s, 0.1, 0.25)).toBeGreaterThan(0.2)
  expect(loudness(s, 0.41, 0.44)).toBeLessThan(0.05)
  expect(loudness(s, 0.7, 1.2)).toBeGreaterThan(0.2)
})
test('a bell is still ringing long after it was last struck', () => {
  const s = make('bell')
  expect(loudness(s, 2, 2.2)).toBeGreaterThan(0.02)
  expect(loudness(s, 2, 2.2)).toBeLessThan(loudness(s, 1, 1.2))
})
test('a firecracker cracks sharply, and its last bang is the biggest', () => {
  const s = make('cracker')
  expect(loudness(s, 1.3, 1.45)).toBeGreaterThan(loudness(s, 0.3, 0.45))
  expect(0.95 / loudness(s, 0, 1.2)).toBeGreaterThan(4) // peaks stand far above the average
})
