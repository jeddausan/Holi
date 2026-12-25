# Holi: notes for Claude

Installable party app for Christmas and New Year (PWA). Developer: Jed Dausan.
Holi is its own project. It is not part of KLÉVO, and KLÉVO's design rules do not apply here.

- Live: https://jeddausan.github.io/Holi/ . A push to `main` tests, builds and publishes (`.github/workflows/pages.yml`).
- Before pushing: `npm test` and `npm run build`. Raise `version` in `package.json` with each release.
- React, TypeScript, Vite, vitest. No own server or accounts. English only.
- Works offline, except live Bingo (PeerJS public service). Rules are pure code in `src/lib/room.ts` and `patterns.ts`, connection in `src/lib/net.ts`. The room's phone is the only one that changes the game; check everything other phones send.
- To test several phones: run a `PeerServer` from the `peer` package and build with `VITE_PEER_SERVER=localhost:9000`.

## Design (Jed's choice)
- Cream page, holly red for actions, pine green second, gold for small details. Tokens are at the top of `src/style.css`; `tests/design.test.ts` checks text contrast.
- Fraunces for titles and big numbers, Inter for the rest.
- Falling snow behind every screen, with an off switch in the header. It stands still with Reduce Motion.
- Santa hat on the countdowns. Original SVG icons in `src/ui/icons.tsx`.
- Wide screens (900px and up, at least 560px tall) have their own layout at the end of `src/style.css`, chosen by `data-page` on `main`. Check phone and laptop.
- Animation is ease-out, about 200 to 300ms.

## Not confirmed yet
Live Bingo through the real pairing service and over mobile data: tested only with a local pairing server. Real phones: scanning the QR code with a camera, the spoken numbers, the share button, keeping the screen awake, installing, and how smooth the snow is.
