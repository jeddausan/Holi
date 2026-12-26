import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { helpFor, HELP } from '../src/lib/help'

test('every game has instructions, each with a picture that exists', () => {
  expect(Object.keys(HELP)).toEqual(['bingo', 'charades', 'raffle', 'chairs', 'wheel', 'gifts'])
  for (const [id, game] of Object.entries(HELP)) {
    expect(game.steps.length, id).toBeGreaterThanOrEqual(2)
    for (const [picture, text] of game.steps) {
      expect(existsSync(`public/help/${picture}.webp`), picture).toBe(true)
      expect(text.length, picture).toBeGreaterThan(20)
    }
  }
})
test('the button is on the games, including the Bingo invitation, and nowhere else', () => {
  expect(helpFor('card')).toBe(HELP.bingo)
  expect(helpFor('wheel')).toBe(HELP.wheel)
  for (const page of ['', 'home', 'wall', 'cards', 'midnight', 'secret', 'toString']) expect(helpFor(page), page).toBeUndefined()
})
