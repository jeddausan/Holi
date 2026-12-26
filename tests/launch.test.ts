import { expect, test } from 'vitest'
import { finishLaunch, LAUNCH, launchMs, needsLaunch, sceneFor } from '../src/lib/launch'
import { THEMES } from '../src/lib/theme'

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

test('each holiday opens its own way, and Santa stays for Christmas and New Year', () => {
  expect(sceneFor('christmas')).toBe('santa')
  expect(sceneFor('newyear')).toBe('santa')
  const others = THEMES.map(t => t.id).filter(id => id !== 'christmas' && id !== 'newyear')
  expect(new Set(others.map(sceneFor)).size).toBe(others.length)
  for (const t of THEMES) expect(launchMs(t.id), t.id).toBeGreaterThanOrEqual(5000)
  expect(launchMs('christmas')).toBe(LAUNCH)
})
