// Play coins: they have no money value and cannot be bought, sent or cashed.
import type { Player, Room } from './room'

export const START = 100
export const BETS = [5, 10, 25, 50]
export const USUAL = 10

export const purse = () => ({ coins: START, staked: 0 })
/** Fills in the coins of a game saved by an older version. */
export const withCoins = (room: Room): Room => ({ ...room, bet: room.bet ?? USUAL, players: room.players.map(p => ({ ...purse(), ...p })) })

/** What each player pays: the host's bet, lowered until everyone who is here can pay it. */
export function roundBet(room: Room): number {
  const most = Math.min(room.bet, ...room.players.filter(p => p.online).map(p => p.coins))
  return BETS.filter(b => b <= most).at(-1) ?? BETS[0]
}
export const potOf = (room: Room) => room.players.reduce((sum, p) => sum + p.staked, 0)

/** What the winners share: a golden round adds as much again. */
export const winPot = (room: Room) => potOf(room) * (room.golden ? 2 : 1)

/** A winner's share. Odd coins go to whoever won first. */
export function prize(room: Room, seat: number): number {
  const i = room.winners.findIndex(w => w.seat === seat)
  if (i < 0) return 0
  const pot = winPot(room), n = room.winners.length
  return Math.floor(pot / n) + (i < pot % n ? 1 : 0)
}

/** Coins shown now. Prizes are only paid into the purse when the next round starts. */
export const balance = (room: Room, seat: number) => (room.players.find(p => p.seat === seat)?.coins ?? 0) + prize(room, seat)
