// The wheel: slice 0 begins at the top and the slices run clockwise; the pointer is at the top.
import type { Rand } from './random'

export const DARES = ['Sing a carol', 'Do a dance', 'Tell a joke', 'Act like Santa', 'Free pass', 'Hug someone', 'Greet everyone', 'You choose'].join('\n')

export const WHEEL_LISTS: Record<string, string> = {
  Dares: DARES,
  Prizes: ['Candy', 'Chocolate', 'Choose a gift', 'Try again', 'Free pass', 'A big hug', 'Extra dessert', 'Mystery prize'].join('\n'),
  Food: ['Lechon', 'Spaghetti', 'Fruit salad', 'Puto bumbong', 'Bibingka', 'Ham', 'Lumpia', 'Leche flan'].join('\n'),
}

// the CSS ease the wheel turns with: cubic-bezier(.15, .7, .15, 1)
const bezier = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3

/** When, in seconds from the start, each line between slices passes the pointer. */
export function tickTimes(from: number, to: number, count: number, seconds: number): number[] {
  const slice = 360 / count, ticks: number[] = []
  let next = (Math.floor(from / slice) + 1) * slice
  for (let step = 1; step <= 2000 && next <= to; step++) {
    const t = step / 2000
    while (next <= to && from + (to - from) * bezier(t, 0.7, 1) >= next - 1e-9) { ticks.push(bezier(t, 0.15, 0.15) * seconds); next += slice }
  }
  return ticks
}

/** How far round the wheel must be turned, in degrees, to stop inside slice `pick`. */
export function spinTo(turned: number, pick: number, count: number, rand: Rand = Math.random) {
  const slice = 360 / count
  const under = (pick + 0.15 + rand() * 0.7) * slice // somewhere inside, not on a line
  const rest = (360 - under) % 360
  return turned + 5 * 360 + ((rest - (turned % 360)) + 360) % 360
}

export const sliceAt = (turned: number, count: number) => Math.floor(((360 - (turned % 360)) % 360) / (360 / count))
