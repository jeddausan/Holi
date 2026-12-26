import { expect, test } from 'vitest'
import { finishLaunch, LAUNCH, needsLaunch } from '../src/lib/launch'

const box = () => { const kept: Record<string, string> = {}; return { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => { kept[k] = v } } }

test('the launch screen stays for at least five seconds', () => {
  expect(LAUNCH).toBeGreaterThanOrEqual(5000)
})
test('it shows on every launch, but not again after a refresh', () => {
  const store = box()
  expect(needsLaunch(store)).toBe(true)
  finishLaunch(store)
  expect(needsLaunch(store)).toBe(false)
  expect(needsLaunch(box())).toBe(true)
})
test('blocked storage never stops the app from opening', () => {
  const blocked = { getItem: () => { throw new Error('no') }, setItem: () => { throw new Error('no') } }
  expect(needsLaunch(blocked)).toBe(true)
  expect(() => finishLaunch(blocked)).not.toThrow()
})
