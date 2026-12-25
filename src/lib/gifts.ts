import { shuffle, type Rand } from './random'

export type Gift = { giver: string; to: string }

/** One big circle: each person gives to the next, so nobody can draw their own name. */
export function drawGifts(people: readonly string[], rand: Rand = Math.random): Gift[] {
  if (people.length < 3) return []
  const circle = shuffle(people, rand)
  return circle.map((giver, i) => ({ giver, to: circle[(i + 1) % circle.length] }))
}

// Scrambled so a link does not show the name at a glance. It is not encryption.
export function giftCode(giver: string, to: string): string {
  const bytes = new TextEncoder().encode(JSON.stringify([giver, to]))
  return btoa(String.fromCharCode(...bytes.map(b => b ^ 0x5a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function readGift(code: string): Gift | null {
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0) ^ 0x5a)
    const [giver, to] = JSON.parse(new TextDecoder().decode(bytes))
    return typeof giver === 'string' && typeof to === 'string' && giver && to ? { giver, to } : null
  } catch {
    return null
  }
}
