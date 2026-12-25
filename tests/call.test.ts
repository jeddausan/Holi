import { expect, test } from 'vitest'
import { callText, tagalog } from '../src/lib/call'

test('numbers are said in Tagalog', () => {
  const said: [number, string][] = [[1, 'isa'], [4, 'apat'], [10, 'sampu'], [11, 'labing-isa'], [12, 'labindalawa'], [17, 'labimpito'], [19, 'labinsiyam'],
    [20, 'dalawampu'], [21, "dalawampu't isa"], [30, 'tatlumpu'], [46, "apatnapu't anim"], [50, 'limampu'], [68, "animnapu't walo"], [70, 'pitumpu'], [75, "pitumpu't lima"]]
  for (const [n, words] of said) expect(tagalog(n), String(n)).toBe(words)
})
test('every Bingo number has its own words', () => {
  const all = Array.from({ length: 75 }, (_, i) => tagalog(i + 1))
  expect(all.every(w => /^[a-z' -]+$/.test(w))).toBe(true)
  expect(new Set(all).size).toBe(75)
})
test('a call gives the letter, then the number', () => {
  expect(callText(12)).toBe('Sa letrang B, labindalawa')
  expect(callText(75)).toBe("Sa letrang O, pitumpu't lima")
})
