import type { Rand } from './random'

export type Flake = { x: number; y: number; r: number; speed: number; phase: number }

export const flakes = (count: number, width: number, height: number, rand: Rand = Math.random): Flake[] =>
  Array.from({ length: count }, () => ({
    x: rand() * width, y: rand() * height,
    r: 2 + rand() * 4, speed: 18 + rand() * 32, phase: rand() * Math.PI * 2,
  }))

/** Moves the snow on by `step` seconds. A flake that leaves one edge comes back at the other. */
export function fall(snow: Flake[], step: number, width: number, height: number): Flake[] {
  return snow.map(f => {
    const phase = f.phase + step
    let x = f.x + Math.sin(phase) * f.r * 3 * step
    let y = f.y + f.speed * step
    if (y > height + f.r) y = -f.r
    if (x > width + f.r) x = -f.r
    if (x < -f.r) x = width + f.r
    return { ...f, x, y, phase }
  })
}
