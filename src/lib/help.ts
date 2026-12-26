/** How to play each game. The pictures are screenshots of Holi, in public/help. */
export type Help = { name: string; steps: [picture: string, text: string][] }

export const HELP: Record<string, Help> = {
  bingo: { name: 'Bingo', steps: [
    ['bingo-1', 'Type your name. One phone taps “Create a game”. The others type its code or scan its QR code.'],
    ['bingo-2', 'Everyone chooses a card. The host picks the bet and starts the game.'],
    ['bingo-3', 'The host draws with “Draw” or “Auto”. A number on your card glows gold when it is drawn: tap it.'],
    ['bingo-4', 'The first to tap out the round’s pattern wins the pot, doubled in a golden round. Tap a face to react. Play coins have no money value.'],
  ] },
  charades: { name: 'Charades', steps: [
    ['charades-1', 'Pick a word list. To keep score, make teams first.'],
    ['charades-2', 'Hold the phone on your forehead while friends act out the word. Tip forward for correct, back to skip. You have 60 seconds.'],
  ] },
  raffle: { name: 'Raffle', steps: [
    ['raffle-1', 'Type the names, one on each line.'],
    ['raffle-2', 'Tap “Draw a name”. No one is drawn twice.'],
  ] },
  chairs: { name: 'Musical chairs', steps: [
    ['chairs-1', 'Set out one chair fewer than the players. Choose the music and start. With “Another app”, play your own and listen for the whistle.'],
    ['chairs-2', 'When it stops, everyone sits. Tap who is left standing, take a chair away and play again. The last one wins.'],
  ] },
  wheel: { name: 'Spin the wheel', steps: [
    ['wheel-1', 'Pick a ready list, or type your own dares or names.'],
    ['wheel-2', 'Tap “Spin” and do what the wheel lands on.'],
  ] },
  gifts: { name: 'Gift exchange', steps: [
    ['gifts-1', 'Type everyone who is joining, at least three, and draw the names.'],
    ['gifts-2', 'Each person looks only at their own: pass them the phone, or send them their link.'],
    ['gifts-3', 'They see who to buy a gift for, then hide it before passing the phone on.'],
  ] },
}

/** The instructions for a screen, if it is a game. “card” is the Bingo invitation. */
export const helpFor = (page: string): Help | undefined => {
  const id = page === 'card' ? 'bingo' : page
  return Object.hasOwn(HELP, id) ? HELP[id] : undefined
}
