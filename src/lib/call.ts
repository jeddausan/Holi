// What the phone says when a number is drawn, the Filipino way.
import { letterFor } from './bingo'

const ONES = ['', 'isa', 'dalawa', 'tatlo', 'apat', 'lima', 'anim', 'pito', 'walo', 'siyam']
const TEENS = ['sampu', 'labing-isa', 'labindalawa', 'labintatlo', 'labing-apat', 'labinlima', 'labing-anim', 'labimpito', 'labingwalo', 'labinsiyam']
const TENS = ['', '', 'dalawampu', 'tatlumpu', 'apatnapu', 'limampu', 'animnapu', 'pitumpu']

/** A Bingo number (1 to 75) in Tagalog words. */
export function tagalog(n: number): string {
  if (n < 10) return ONES[n]
  if (n < 20) return TEENS[n - 10]
  const unit = ONES[n % 10]
  return TENS[Math.floor(n / 10)] + (unit ? `'t ${unit}` : '')
}

export const callText = (n: number) => `Sa letrang ${letterFor(n)}, ${tagalog(n)}`
