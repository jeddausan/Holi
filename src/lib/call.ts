// What the phone says when a number is drawn: a tipsy Filipino caller.
import { letterFor } from './bingo'
import type { Rand } from './random'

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

export type Part = { text: string; rate: number; pitch: number }

/** Speech in pieces, each at its own speed and pitch: that unsteadiness is the drunk part. */
const tipsy = (rand: Rand) => (text: string, rate: number, pitch: number): Part => ({ text, rate: rate + rand() * 0.1, pitch: pitch + rand() * 0.2 })

export function callParts(n: number, rand: Rand = Math.random): Part[] {
  const part = tipsy(rand)
  return [
    part('Sa letraaang', 0.55, 0.75),
    part(`${letterFor(n)}...`, 0.5, 1.15),
    part(`${english(n)}...`, 0.55, 0.65),
    part(`${english(n)}!`, 0.75, 1.1), // again, because a drunk caller does and players need it
    part('hik!', 0.9, 1.4),
  ]
}

export function winParts(names: string[], rand: Rand = Math.random): Part[] {
  const part = tipsy(rand), who = names.join(' at ') // "at" is Tagalog for "and"
  return [
    part('Biiiingo!', 0.55, 1.3),
    part('Ang nanalooo...', 0.55, 0.7), // "the winner is"
    part(`${who}...`, 0.55, 0.65),
    part(`${who}!`, 0.75, 1.2),
    part('hik!', 0.9, 1.4),
  ]
}
