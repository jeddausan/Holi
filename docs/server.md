# Game server: not used

The server was built and then removed in 2.42.0. Phones connect to each other (`src/lib/net.ts`). The audit below is kept as a record of what that leaves open.

## Audit (25 December 2026, version 2.10.0)
Only live Bingo is multiplayer. The player's phone that creates a game keeps it (`src/ui/useRoom.ts`).

| Finding | Risk | What a server would do |
|---|---|---|
| The room, with coins, drawn numbers and winners, sits in that phone's localStorage | Its owner can edit any result | The server holds it |
| Numbers are drawn with `Math.random` on a phone | The draw can be chosen | Server draws with secure randomness |
| Players accept whatever state that phone sends | Nothing can be checked | Phones only send requests |
| A player's key is chosen by the phone and seen by the room phone | It could be reused to act as them | Server issues a random token, sent only to its owner |
| Room code is 4 characters on a public pairing service | Strangers can guess it; someone could take the name first | 6 characters, server-made, cut off after 5 wrong tries |
| A phone can pick any card number | It can shop for a card | Only the cards the server offered |
| The game stops if that phone closes | Lost rounds | It goes on |
| No message limits | Flooding | Size and rate limits |

Already sound: every phone message is checked by `readAction`; rules are pure code in `src/lib/room.ts`; a mark must be a drawn number on your own card.

Raffle, gift draw, charades and the countdown run on one phone and are not competitive between devices. Gift links are scrambled, not encrypted. They stay as they are.
