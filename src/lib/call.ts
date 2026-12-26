// What the phone says when a number is drawn: plain English, the way Santa would.
import { letterFor } from './bingo'

export type Line = { text: string; pitch: number; rate: number }

const laugh = (text: string): Line => ({ text, pitch: 0.4, rate: 0.75 })
const speak = (text: string): Line => ({ text, pitch: 0.6, rate: 0.8 })

export const callLines = (n: number): Line[] => [laugh('Ho ho!'), speak(`${letterFor(n)}. ${n}`)]
export const winLines = (names: string[]): Line[] =>
  [laugh('Ho ho ho!'), speak(`Bingo! ${names.length > 1 ? 'The winners are' : 'The winner is'} ${names.join(' and ')}!`)]

// Phones name their voices but do not say which are men, so these are the common ones.
const MEN = /\b(male|daniel|alex|fred|arthur|aaron|david|mark|george|guy)\b/i

export const pickSanta = <V extends { name: string; lang: string }>(voices: V[]): V | undefined =>
  voices.find(v => /^en/i.test(v.lang) && MEN.test(v.name))
