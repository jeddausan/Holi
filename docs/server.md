# Moving live Bingo to a game server

## Audit (25 December 2026, version 2.10.0)
Only live Bingo is multiplayer. The player's phone that creates a game keeps it (`src/ui/useRoom.ts`).

| Finding | Risk | With the server |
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

## Design
    phones  --WebSocket-->  server/node.ts  -->  server/game.ts  -->  src/lib (same rules as the app)

- `server/game.ts` knows nothing about the network, so it can move to another kind of host.
- The game has no money, payment or account code and no connection to any. Points cannot be bought, sent or redeemed. Anything financial is out of scope.

## Steps
1. Done: server engine, sessions, limits, tests.
2. Done: the app uses the server when built with `VITE_GAME_SERVER` (`src/ui/useServerRoom.ts`); without it, phones connect directly as before.
3. **Waiting:** create the server on Render: open https://render.com/deploy?repo=https://github.com/jeddausan/holi and apply `render.yaml`.
4. Put `VITE_GAME_SERVER=wss://<name>.onrender.com` in `.env.production`, publish, test on real phones.
5. Then remove `useRoom.ts`'s direct connection, `net.ts` and PeerJS.

## Not covered yet
- Rooms are in memory: a restart ends every game.
- No limit per network address, so someone determined could open many rooms or fill one.
- Names are not verified: anyone with the code can join under any name.
- The server cannot tell a person from a script playing their own seat.

## Decided
- Host: Render (`render.yaml`).
- Play coins are bet into a pot as before; they have no money value.
