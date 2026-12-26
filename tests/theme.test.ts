import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { THEMES, themeFor, themeNamed } from '../src/lib/theme'

const on = (month: number, day: number, year = 2026) => themeFor(new Date(year, month - 1, day, 12)).id

test('each holiday brings its own theme, and leaves again', () => {
  expect([on(12, 24), on(12, 29), on(12, 30), on(12, 31), on(1, 1, 2027), on(1, 2, 2027), on(1, 3, 2027), on(1, 4, 2027)])
    .toEqual(['christmas', 'christmas', 'rizal', 'newyear', 'newyear', 'kings', 'kings', 'everyday'])
  expect([on(2, 6), on(2, 14), on(2, 15)]).toEqual(['everyday', 'valentine', 'everyday'])
  expect([on(6, 11), on(6, 12), on(6, 13)]).toEqual(['freedom', 'freedom', 'everyday'])
  expect([on(8, 31), on(9, 1), on(10, 31), on(11, 2), on(11, 3)]).toEqual(['everyday', 'christmas', 'undas', 'undas', 'christmas'])
})
test('a theme can be looked at before its day', () => {
  expect(themeNamed('valentine')?.id).toBe('valentine')
  expect(themeNamed('nothing')).toBeUndefined()
})
test('every theme keeps text readable', () => {
  const css = readFileSync('src/style.css', 'utf8')
  const block = (selector: string) => Object.fromEntries([...css.slice(css.indexOf(selector), css.indexOf('}', css.indexOf(selector))).matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map(m => [m[1], m[2]]))
  const light = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
  const contrast = (a: string, b: string) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05)
  const base = block(':root {')
  for (const theme of THEMES.filter(t => t.id !== 'christmas')) {
    const own = block(`:root[data-theme='${theme.id}']`)
    expect(own.main, `${theme.id} has colours`).toBeTruthy()
    const c = { ...base, ...own }
    for (const ink of ['text', 'dim', 'main', 'pine'])
      for (const paper of ['bg', 'card', 'raise']) expect(contrast(c[ink], c[paper]), `${theme.id}: ${ink} on ${paper}`).toBeGreaterThanOrEqual(4.5)
    expect(contrast(c['on-main'], c.main)).toBeGreaterThanOrEqual(4.5)
  }
})
