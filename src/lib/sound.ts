// The sound of a Bingo drum, made on the phone: no audio files.
import type { Rand } from './random'

/** How long the drum shakes before the ball comes out, in milliseconds. */
export const SHAKE = 1300

export type Hit = { at: number; pitch: number; loud: number }

/** Balls knocking about: fast at first, then settling. Times are in seconds. */
export function rattle(rand: Rand = Math.random): Hit[] {
  const end = SHAKE / 1000 - 0.1
  const hits: Hit[] = []
  for (let at = 0; at < end; at += 0.012 + 0.04 * (at / end) + rand() * 0.012) {
    hits.push({ at, pitch: 900 + rand() * 2200, loud: (0.35 + rand() * 0.65) * (1 - 0.5 * (at / end)) })
  }
  return hits
}

let audio: AudioContext | undefined

/** Call from a tap: phones only allow sound that starts from one. */
export function playDraw() {
  try {
    audio ??= new AudioContext()
    void audio.resume()
    const start = audio.currentTime + 0.01
    // one short burst of noise, filtered differently for every knock
    const noise = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.03), audio.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3
    for (const hit of rattle()) {
      const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain()
      source.buffer = noise
      filter.type = 'bandpass'
      filter.frequency.value = hit.pitch
      filter.Q.value = 6
      gain.gain.value = hit.loud * 1.4
      source.connect(filter).connect(gain).connect(audio.destination)
      source.start(start + hit.at)
    }
    // the ball drops out
    const at = start + SHAKE / 1000 - 0.08
    const tone = audio.createOscillator(), gain = audio.createGain()
    tone.frequency.setValueAtTime(420, at)
    tone.frequency.exponentialRampToValueAtTime(880, at + 0.09)
    gain.gain.setValueAtTime(0.5, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.25)
    tone.connect(gain).connect(audio.destination)
    tone.start(at)
    tone.stop(at + 0.26)
  } catch { /* no sound on this phone: the game goes on */ }
}

function note(at: number, freq: number, length: number, loud: number, type: OscillatorType) {
  const tone = audio!.createOscillator(), gain = audio!.createGain()
  tone.type = type
  tone.frequency.value = freq
  gain.gain.setValueAtTime(loud, at)
  gain.gain.exponentialRampToValueAtTime(0.001, at + length)
  tone.connect(gain).connect(audio!.destination)
  tone.start(at)
  tone.stop(at + length)
}

/** Call from a tap first: makes later sounds (a countdown, a winner) allowed. */
export function wakeSound() {
  try { audio ??= new AudioContext(); void audio.resume() } catch { /* no sound */ }
}

/** A short trumpet call for a winner. */
export function playFanfare() {
  if (!audio) return
  const now = audio.currentTime + 0.05
  for (const [at, freq, length] of [[0, 523, .18], [.16, 659, .18], [.32, 784, .18], [.48, 1047, .7], [.48, 784, .7], [.48, 659, .7]]) note(now + at, freq, length, 0.22, 'triangle')
}

/** One beep of a countdown; the last one is higher. */
export function playBeep(last = false) {
  if (audio) note(audio.currentTime + 0.01, last ? 1047 : 660, last ? 0.4 : 0.15, 0.25, 'sine')
}

/** The wheel's clicks, given as seconds from now. */
export function playTicks(times: number[]) {
  if (!audio) return
  for (const t of times) note(audio.currentTime + 0.05 + t, 1500, 0.03, 0.2, 'square')
}

/** A referee's whistle, for stopping music that Holi is not playing. */
export function playWhistle() {
  if (!audio) return
  const now = audio.currentTime + 0.02
  for (const [at, length] of [[0, 0.35], [0.45, 0.9]]) {
    for (let t = 0; t < length; t += 0.04) note(now + at + t, t % 0.08 < 0.04 ? 2350 : 2150, 0.06, 0.5, 'square') // the warble
  }
}

export const NOISES = [
  { id: 'torotot', name: 'Torotot', face: '📯' },
  { id: 'bell', name: 'Bell', face: '🔔' },
  { id: 'cracker', name: 'Firecracker', face: '🧨' },
] as const
export type NoiseId = (typeof NOISES)[number]['id']

/** A string of pops, quicker and quicker, and then the big one. Times are in seconds. */
export function crackle(rand: Rand = Math.random): Hit[] {
  const pops: Hit[] = []
  for (let at = 0; at < 1.1; at += 0.09 - 0.05 * (at / 1.1) + rand() * 0.02) pops.push({ at, pitch: 1200 + rand() * 2400, loud: 0.5 + rand() * 0.4 })
  return [...pops, { at: 1.3, pitch: 220, loud: 1.6 }]
}

/** A paper horn: a buzzy note that rises as it is blown, with a flutter. */
function torotot(start: number) {
  const tone = audio!.createOscillator(), buzz = audio!.createOscillator(), flutter = audio!.createOscillator(), depth = audio!.createGain(), gain = audio!.createGain()
  tone.type = 'sawtooth'
  buzz.type = 'square'
  for (const [osc, ratio] of [[tone, 1], [buzz, 1.005]] as const) {
    osc.frequency.setValueAtTime(330 * ratio, start)
    osc.frequency.exponentialRampToValueAtTime(466 * ratio, start + 0.12)
  }
  flutter.frequency.value = 22
  depth.gain.value = 14
  flutter.connect(depth)
  depth.connect(tone.frequency)
  gain.gain.setValueAtTime(0.001, start)
  gain.gain.exponentialRampToValueAtTime(0.22, start + 0.05)
  gain.gain.setValueAtTime(0.22, start + 0.9)
  gain.gain.exponentialRampToValueAtTime(0.001, start + 1.15)
  for (const osc of [tone, buzz]) osc.connect(gain)
  gain.connect(audio!.destination)
  for (const osc of [tone, buzz, flutter]) { osc.start(start); osc.stop(start + 1.2) }
}

/** Call from a tap first. */
export function playNoise(id: NoiseId) {
  wakeSound()
  if (!audio) return
  const start = audio.currentTime + 0.02
  if (id === 'torotot') return torotot(start)
  if (id === 'bell') {
    // struck three times; the upper tones are not whole multiples, which is what makes it metal
    for (const at of [0, 0.28, 0.56]) for (const [freq, loud, length] of [[880, .25, 1.4], [2106, .12, .9], [3420, .07, .5]]) note(start + at, freq, length, loud, 'sine')
    return
  }
  const noise = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.12), audio.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4
  for (const pop of crackle()) {
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain()
    source.buffer = noise
    filter.type = 'lowpass'
    filter.frequency.value = pop.pitch < 500 ? 900 : pop.pitch * 2
    gain.gain.value = pop.loud
    source.connect(filter).connect(gain).connect(audio.destination)
    source.start(start + pop.at, 0, pop.pitch < 500 ? 0.12 : 0.05)
  }
}
