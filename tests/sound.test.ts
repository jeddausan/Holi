import { expect, test } from 'vitest'
import { rattle, SHAKE } from '../src/lib/sound'
import { load } from '../src/lib/store'

test('the rattle is many knocks, all inside the shake, slowing at the end', () => {
  const hits = rattle()
  expect(hits.length).toBeGreaterThan(25)
  for (const h of hits) { expect(h.at).toBeGreaterThanOrEqual(0); expect(h.at).toBeLessThan(SHAKE / 1000); expect(h.loud).toBeGreaterThan(0); expect(h.loud).toBeLessThanOrEqual(1) }
  const half = SHAKE / 2000
  expect(hits.filter(h => h.at < half).length).toBeGreaterThan(hits.filter(h => h.at >= half).length)
})
test('sounds start on unless turned off', () => {
  expect(load({ getItem: () => null }).sounds).toBe(true)
  expect(load({ getItem: () => '{"sounds":false}' }).sounds).toBe(false)
})
