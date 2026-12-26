import { expect, test } from 'vitest'
import { shakeDetector } from '../src/lib/shake'
import { crackle, NOISES } from '../src/lib/sound'
import { seeded } from '../src/lib/random'

test('there are three noisemakers', () => {
  expect(NOISES.map(n => n.name)).toEqual(['Torotot', 'Bell', 'Firecracker'])
})
test('a firecracker is a quick string of pops and then one big bang', () => {
  const pops = crackle(seeded('PASKO'))
  expect(pops.length).toBeGreaterThan(12)
  for (let i = 1; i < pops.length; i++) expect(pops[i].at).toBeGreaterThan(pops[i - 1].at)
  expect(pops.at(-1)!.loud).toBeGreaterThan(Math.max(...pops.slice(0, -1).map(p => p.loud)))
  expect(pops.at(-1)!.at).toBeLessThan(2)
})
test('a noisemaker can be shaken again much sooner than a Bingo number', () => {
  const shakes = (detect: ReturnType<typeof shakeDetector>) => {
    let n = 0
    for (let t = 0; t <= 4000; t += 50) if (detect({ x: Math.floor(t / 100) % 2 ? 15 : -15, y: 0, z: 9.8, t })) n++
    return n
  }
  expect(shakes(shakeDetector(600))).toBeGreaterThan(shakes(shakeDetector()))
})
