// Tells a deliberate shake of the phone from ordinary movement.

export type Sample = { x: number; y: number; z: number; t: number } // acceleration in m/s², time in ms

const PUSH = 5.5 // how hard it must be pushed, over and above gravity
const SWINGS = 3 // pushes one way, back, and again ...
const WITHIN = 1000 // ... inside this many ms
const REST = 2000 // then nothing more for this long, so one shake draws one number
const SETTLE = 500 // how quickly gravity is re-learned when the phone is turned

/** Feed it every motion reading; it answers true at the moment a shake is complete. */
export function shakeDetector(rest = REST) {
  let gravity: Sample | undefined
  let swings: Sample[] = [] // each push, in the opposite direction to the one before
  let ready = 0
  return (s: Sample) => {
    if (!gravity) { gravity = s; return false }
    const step = Math.max(0, s.t - gravity.t), keep = SETTLE / (SETTLE + step)
    const mix = (was: number, is: number) => was * keep + is * (1 - keep)
    gravity = { x: mix(gravity.x, s.x), y: mix(gravity.y, s.y), z: mix(gravity.z, s.z), t: s.t }
    const push = { x: s.x - gravity.x, y: s.y - gravity.y, z: s.z - gravity.z, t: s.t }
    if (s.t < ready || Math.hypot(push.x, push.y, push.z) < PUSH) return false
    swings = swings.filter(p => s.t - p.t < WITHIN)
    const last = swings.at(-1)
    if (last && push.x * last.x + push.y * last.y + push.z * last.z >= 0) return false // still the same push
    swings.push(push)
    if (swings.length < SWINGS) return false
    swings = []
    ready = s.t + rest
    return true
  }
}

type Asking = { requestPermission?: () => Promise<string> }

/** Call from a tap: an iPhone asks the person before it reports movement. False when it cannot be used. */
export async function allowMotion() {
  const motion = (globalThis as { DeviceMotionEvent?: Asking }).DeviceMotionEvent
  if (!motion) return false
  try { return !motion.requestPermission || (await motion.requestPermission()) === 'granted' } catch { return false }
}
