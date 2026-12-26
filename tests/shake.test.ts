import { expect, test } from 'vitest'
import { shakeDetector } from '../src/lib/shake'

type Move = (seconds: number) => { x?: number; y?: number; z?: number }
/** A phone reports about 60 times a second. Counts how often `move`, on top of gravity, draws. */
const feelFor = (feel: ReturnType<typeof shakeDetector>, move: Move, seconds: number, from = 0) => {
  let hits = 0
  for (let ms = 0; ms < seconds * 1000; ms += 16) {
    const m = move(ms / 1000)
    if (feel({ x: m.x ?? 0, y: m.y ?? 0, z: m.z ?? 9.8, t: from + ms })) hits++
  }
  return hits
}
const shaking = (size: number, perSecond: number): Move => s => ({ x: size * Math.sin(2 * Math.PI * perSecond * s) })

test('a gentle shake of the wrist draws', () => {
  expect(feelFor(shakeDetector(), shaking(10, 3), 1.2)).toBe(1)
  expect(feelFor(shakeDetector(), shaking(14, 4.5), 1.2)).toBe(1)
})
test('a long shake does not pour numbers out, and the next one works', () => {
  const feel = shakeDetector()
  expect(feelFor(feel, shaking(20, 4), 1.9)).toBe(1)
  expect(feelFor(feel, shaking(10, 3), 1.2, 5000)).toBe(1)
})
test('walking with it, tilting it and one bump never draw', () => {
  expect(feelFor(shakeDetector(), shaking(3, 2), 5)).toBe(0)
  const tilted: Move = s => { const a = Math.min(1, s / 0.3) * Math.PI / 2; return { x: 9.8 * Math.sin(a), z: 9.8 * Math.cos(a) } }
  expect(feelFor(shakeDetector(), tilted, 3)).toBe(0)
  expect(feelFor(shakeDetector(), s => ({ x: s > 0.5 && s < 0.56 ? 25 : 0 }), 3)).toBe(0)
})
