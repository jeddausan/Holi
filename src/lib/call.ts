// What the phone says when a number is drawn, in its own ordinary voice.
import { letterFor } from './bingo'

export const callLine = (n: number) => `${letterFor(n)}. ${n}`
export const winLine = (names: string[]) => `Bingo! ${names.length > 1 ? 'The winners are' : 'The winner is'} ${names.join(' and ')}`
