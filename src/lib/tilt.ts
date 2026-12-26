// Charades: the phone is held on the forehead. Tip it forward (screen to the floor) for correct, back for skip.

/**
 * Feed it how much gravity comes through the screen: about +9.8 lying face up, -9.8 face down, 0 upright.
 * It answers once per tip, and waits for the phone to come upright again before the next.
 */
export function tiltDetector() {
  let ready = false
  return (z: number): 'correct' | 'skip' | null => {
    if (Math.abs(z) < 4) { ready = true; return null }
    if (!ready || Math.abs(z) < 7) return null
    ready = false
    return z < 0 ? 'correct' : 'skip'
  }
}
