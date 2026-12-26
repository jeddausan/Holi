// The wheel: slice 0 begins at the top and the slices run clockwise; the pointer is at the top.
import type { Rand } from './random'

export const DARES = ['Sing a carol', 'Do a dance', 'Tell a joke', 'Act like Santa', 'Free pass', 'Hug someone', 'Greet everyone', 'You choose'].join('\n')

/** How far round the wheel must be turned, in degrees, to stop inside slice `pick`. */
export function spinTo(turned: number, pick: number, count: number, rand: Rand = Math.random) {
  const slice = 360 / count
  const under = (pick + 0.15 + rand() * 0.7) * slice // somewhere inside, not on a line
  const rest = (360 - under) % 360
  return turned + 5 * 360 + ((rest - (turned % 360)) + 360) % 360
}

export const sliceAt = (turned: number, count: number) => Math.floor(((360 - (turned % 360)) % 360) / (360 / count))
