export type Team = { name: string; score: number }

export const COLOURS = ['Red team', 'Green team', 'Gold team', 'Blue team']

export const addPoints = (teams: readonly Team[], index: number, points: number): Team[] =>
  teams.map((t, i) => (i === index ? { ...t, score: t.score + points } : t))

export const nextTurn = (turn: number, count: number) => (turn + 1) % Math.max(1, count)
