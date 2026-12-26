import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { logoFor, THEMES } from '../src/lib/theme'

test('every holiday has its own logo, as a drawing and as a picture for the Home Screen', () => {
  const drawings = new Set<string>()
  for (const t of THEMES) {
    const { svg, png } = logoFor(t.id)
    expect(existsSync(`public/${svg}`), svg).toBe(true)
    expect(existsSync(`public/${png}`), png).toBe(true)
    drawings.add(readFileSync(`public/${svg}`, 'utf8'))
  }
  expect(drawings.size).toBe(THEMES.length)
})
