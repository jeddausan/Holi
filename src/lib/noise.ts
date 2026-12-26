// The noisemakers, worked out sample by sample on the phone: no audio files.
import type { Rand } from './random'
import type { Hit, NoiseId } from './sound'

/** A string of pops, quicker and quicker, and then the big one. Times are in seconds. */
export function crackle(rand: Rand = Math.random): Hit[] {
  const pops: Hit[] = []
  for (let at = 0; at < 1.1; at += 0.09 - 0.05 * (at / 1.1) + rand() * 0.02) pops.push({ at, pitch: 1200 + rand() * 2400, loud: 0.5 + rand() * 0.4 })
  return [...pops, { at: 1.3, pitch: 220, loud: 1.6 }]
}

/** A standard two-pole filter, one sample at a time. */
function filter(kind: 'band' | 'low' | 'high', freq: number, q: number, rate: number) {
  const w = 2 * Math.PI * Math.min(freq, rate * 0.45) / rate, cos = Math.cos(w), alpha = Math.sin(w) / (2 * q)
  const [b0, b1, b2] = kind === 'band' ? [alpha, 0, -alpha] : kind === 'low' ? [(1 - cos) / 2, 1 - cos, (1 - cos) / 2] : [(1 + cos) / 2, -1 - cos, (1 + cos) / 2]
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  return (x: number) => {
    const y = (b0 * x + b1 * x1 + b2 * x2 + 2 * cos * y1 - (1 - alpha) * y2) / (1 + alpha)
    x2 = x1; x1 = x; y2 = y1; y1 = y
    return y
  }
}

/** A paper horn: a buzzing reed, breath, and a cone that favours some pitches. Two blasts, “toot, toooot”. */
function torotot(rate: number, rand: Rand) {
  const out = new Float32Array(Math.round(rate * 1.65))
  for (const [start, length] of [[0, 0.36], [0.46, 1.1]]) {
    const cone = [filter('band', 900, 3, rate), filter('band', 2200, 5, rate), filter('band', 3500, 6, rate)]
    const air = filter('band', 2600, 0.8, rate)
    let phase = 0, other = 0, drift = 0
    for (let i = 0; i < length * rate; i++) {
      const t = i / rate, end = length - t
      drift = drift * 0.999 + (rand() - 0.5) * 0.0008 // no one blows perfectly steadily
      // the note climbs as the breath arrives and sags as it runs out
      const pitch = 392 * (1 - 0.18 * Math.exp(-t / 0.035)) * (end < 0.14 ? 1 - 0.09 * (1 - end / 0.14) : 1) * (1 + drift)
      phase = (phase + pitch / rate) % 1
      other = (other + pitch * 1.006 / rate) % 1
      const reed = Math.tanh(3 * (2 * phase - 1 + (other < 0.35 ? 0.6 : -0.3))) + (rand() - 0.5) * 0.25
      const shaped = cone[0](reed) * 1.6 + cone[1](reed) * 1.3 + cone[2](reed) * 0.8 + reed * 0.16 + air(rand() - 0.5) * 0.3
      const envelope = Math.min(1, t / 0.025) * Math.min(1, end / 0.07) * (1 + 0.13 * Math.sin(2 * Math.PI * 27 * t))
      out[Math.round(start * rate) + i] = shaped * envelope
    }
  }
  return out
}

/** A hand bell: each strike sets off tones that are not whole multiples, each dying at its own speed. */
function bell(rate: number, rand: Rand) {
  const out = new Float32Array(Math.round(rate * 3.4))
  const TONES = [[0.5, 0.18, 1.5], [1, 1, 1.1], [1.19, 0.45, 0.8], [1.56, 0.3, 0.65], [2, 0.75, 0.6], [2.74, 0.45, 0.4], [3.76, 0.3, 0.25], [5.4, 0.18, 0.13]]
  for (const [at, hard] of [[0, 1], [0.23, 0.7], [0.48, 0.95], [0.72, 0.65], [0.98, 0.9]]) {
    const from = Math.round(at * rate)
    for (const [ratio, loud, decay] of TONES) {
      // two almost equal tones beat against each other: the shimmer of real metal
      for (const detune of [0.9985, 1.0015]) {
        const step = 2 * Math.PI * 1050 * ratio * detune / rate
        if (1050 * ratio > rate * 0.45) continue
        const turn = rand() * 6.28
        for (let i = 0; from + i < out.length; i++) out[from + i] += hard * loud * 0.5 * Math.exp(-i / rate / decay) * Math.sin(step * i + turn) * Math.min(1, i / rate / 0.0015)
      }
    }
    const click = filter('high', 3000, 0.7, rate) // the clapper
    for (let i = 0; i < 0.008 * rate; i++) out[from + i] += click(rand() - 0.5) * hard * 2 * Math.exp(-i / rate / 0.002)
  }
  return out
}

/** A string of firecrackers, then a big one, heard outdoors with its echoes. */
function cracker(rate: number, rand: Rand) {
  const dry = new Float32Array(Math.round(rate * 2.8))
  for (const pop of crackle(rand)) {
    const big = pop.pitch < 500, from = Math.round(pop.at * rate)
    const body = filter('low', big ? 1800 : pop.pitch * 1.8, 0.8, rate)
    const [snap, ring, low] = big ? [0.006, 0.16, 0.3] : [0.0025, 0.016, 0.022]
    let turn = 0
    for (let i = 0; from + i < dry.length && i < (big ? 1.4 : 0.14) * rate; i++) {
      const t = i / rate
      turn += 2 * Math.PI * (big ? 45 + 90 * Math.exp(-t / 0.1) : 160) / rate
      const noise = rand() * 2 - 1
      dry[from + i] += pop.loud * (noise * Math.exp(-t / snap) * 1.6 + body(noise) * Math.exp(-t / ring) * (big ? 1.5 : 1) + Math.sin(turn) * Math.exp(-t / low) * (big ? 1.1 : 0.5))
    }
  }
  const out = Float32Array.from(dry), dull = filter('low', 2500, 0.7, rate)
  const echoes = [[0.063, 0.3], [0.141, 0.2], [0.237, 0.12], [0.41, 0.07]].map(([wait, loud]) => [Math.round(wait * rate), loud])
  for (let i = 0; i < out.length; i++) {
    let back = 0
    for (const [wait, loud] of echoes) if (i >= wait) back += dry[i - wait] * loud
    out[i] += dull(back)
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.1) // close-up bangs overload a little
  return out
}

/** The sound as samples between -1 and 1, brought to full volume with a soft ending. */
export function render(id: NoiseId, rate: number, rand: Rand = Math.random): Float32Array {
  const out = id === 'torotot' ? torotot(rate, rand) : id === 'bell' ? bell(rate, rand) : cracker(rate, rand)
  const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1
  const fade = Math.round(rate * 0.05)
  for (let i = 0; i < out.length; i++) out[i] *= (0.97 / peak) * Math.min(1, (out.length - 1 - i) / fade)
  return out
}
