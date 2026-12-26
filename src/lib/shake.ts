// Tells a deliberate shake of the phone from ordinary movement.

export type Sample = { x: number; y: number; z: number; t: number } // acceleration in m/s², time in ms

const JOLT = 18 // how much the reading must change between two samples
const NEEDED = 3 // jolts ...
const WITHIN = 700 // ... inside this many ms
const REST = 2000 // then nothing more for this long, so one shake draws one number

/** Feed it every motion reading; it answers true at the moment a shake is complete. */
export function shakeDetector() {
  let last: Sample | undefined
  let jolts: number[] = []
  let ready = 0
  return (s: Sample) => {
    const jolt = last && Math.hypot(s.x - last.x, s.y - last.y, s.z - last.z) > JOLT
    last = s
    if (!jolt || s.t < ready) return false
    jolts = [...jolts.filter(t => s.t - t < WITHIN), s.t]
    if (jolts.length < NEEDED) return false
    jolts = []
    ready = s.t + REST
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
