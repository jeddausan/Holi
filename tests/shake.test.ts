import { expect, test } from 'vitest'
import { shakeDetector } from '../src/lib/shake'

const still = (t: number) => ({ x: 0, y: 0, z: 9.8, t })
/** Feeds a back-and-forth movement: one sample every 100 ms. */
const wave = (feel: ReturnType<typeof shakeDetector>, size: number, from: number, samples: number) => {
  let hits = 0
  for (let i = 0; i < samples; i++) if (feel({ x: i % 2 ? size : -size, y: 0, z: 9.8, t: from + i * 100 })) hits++
  return hits
}

test('a phone lying still or carried about never draws', () => {
  const feel = shakeDetector()
  for (let t = 0; t < 3000; t += 100) expect(feel(still(t))).toBe(false)
  expect(wave(feel, 3, 4000, 20)).toBe(0)
})
test('one bump is not a shake', () => {
  const feel = shakeDetector()
  feel(still(0))
  expect(feel({ x: 25, y: 0, z: 9.8, t: 100 })).toBe(false)
  for (let t = 200; t < 2000; t += 100) expect(feel(still(t))).toBe(false)
})
test('a real shake draws once, and a long one does not pour numbers out', () => {
  const feel = shakeDetector()
  expect(wave(feel, 15, 0, 15)).toBe(1)
  expect(wave(feel, 15, 5000, 8)).toBe(1)
})
