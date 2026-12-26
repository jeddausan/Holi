// Musical chairs ("Trip to Jerusalem"): how long the music plays before it stops.
import type { Rand } from './random'

export const SHORTEST = 7000, LONGEST = 22000 // milliseconds

export const stopAfter = (rand: Rand = Math.random) => Math.floor(SHORTEST + rand() * (LONGEST - SHORTEST))
