import { expect, test } from 'vitest'
import { GUIDES, phoneKind } from '../src/lib/install'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36'
const LAPTOP = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'

test('each phone gets its own steps', () => {
  expect(phoneKind(IPHONE, 5, false)).toBe('iphone')
  expect(phoneKind(LAPTOP, 5, false)).toBe('iphone') // an iPad calls itself a Mac
  expect(phoneKind(ANDROID, 5, false)).toBe('android')
  expect(phoneKind(LAPTOP, 0, false)).toBe('computer')
})
test('a browser inside another app has to be left first', () => {
  for (const app of ['[FBAN/FBIOS;FBAV/450.0]', 'Instagram 300.0', 'Line/14.0', '[FB_IAB/Orca-Android;FBAV/450.0]']) {
    expect(phoneKind(`${IPHONE} ${app}`, 5, false), app).toBe('inapp')
    expect(phoneKind(`${ANDROID} ${app}`, 5, false), app).toBe('inapp')
  }
})
test('nothing to show once Holi is on the Home Screen, and every other kind has steps', () => {
  expect(phoneKind(IPHONE, 5, true)).toBe('installed')
  for (const kind of ['iphone', 'android', 'computer', 'inapp'] as const) expect(GUIDES[kind].length).toBeGreaterThanOrEqual(2)
})
