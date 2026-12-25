// What the phone says when a number is drawn, the Filipino way.
import { letterFor } from './bingo'

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy']

/** A Bingo number (1 to 75) in English words, so a Filipino voice does not read digits its own way. */
export function english(n: number): string {
  if (n < 10) return ONES[n]
  if (n < 20) return TEENS[n - 10]
  const unit = ONES[n % 10]
  return TENS[Math.floor(n / 10)] + (unit ? `-${unit}` : '')
}

export const callLine = (n: number) => `Sa letrang ${letterFor(n)}, ${english(n)}`
export const winLine = (names: string[]) => `Bingo! Ang nanalo, ${names.join(' at ')}!` // "the winner is", "and"

// How the number words sound from a Filipino: p for f, b for v, t for th.
const SAID: Record<string, string> = {
  one: 'wan', two: 'tu', three: 'tri', four: 'por', five: 'payb', six: 'siks', seven: 'seben', eight: 'eyt', nine: 'nayn', ten: 'ten',
  eleven: 'ileben', twelve: 'twelb', thirteen: 'tertin', fourteen: 'portin', fifteen: 'piptin', sixteen: 'sikstin', seventeen: 'sebentin',
  eighteen: 'eytin', nineteen: 'nayntin', twenty: 'tweni', thirty: 'terti', forty: 'porti', fifty: 'pipti', sixty: 'siksti', seventy: 'sebenti',
}
const LETTER: Record<string, string> = { B: 'bi', I: 'ay', N: 'en', G: 'dyi', O: 'ow' }

/** Spells the accent out in a number call. `letters` is for voices that would name B I N G O in another language. */
export function accent(line: string, letters: boolean): string {
  // only a number call is respelled, so a player's name is left alone
  const call = /^Sa letrang ([BINGO]), ([a-z-]+)$/.exec(line)
  if (!call) return line
  return `Sa letrang ${letters ? LETTER[call[1]] : call[1]}, ${call[2].replace(/[a-z]+/g, w => SAID[w] ?? w)}`
}

/** Filipino English, then Tagalog, then Indonesian or Malay, which pronounce vowels much the same way. */
export function pickVoice<V extends { lang: string }>(voices: V[]): V | undefined {
  for (const want of [/^en[-_]PH/i, /^(fil|tl)(?![a-z])/i, /^(id|ms)(?![a-z])/i]) {
    const found = voices.find(v => want.test(v.lang))
    if (found) return found
  }
}
