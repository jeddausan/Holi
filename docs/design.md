# Holi: a party app for Christmas and New Year

Approved by Jed on 25 December 2026. Named Holi by Jed.

## Why
Families and friends need something to do together while waiting for midnight, without learning it first.

## What it does
- **Home:** countdown to New Year; Bingo, Charades, Raffle.
- **Bingo (75 balls), live:** players join by QR code, link or code and choose one of 3 random cards; the host can only start when everyone has one. Everyone plays, the host too. A player can ask to be host. Play coins (no money value, cannot be bought or cashed): everyone starts with 100, the host sets one bet (5, 10, 25 or 50) that everyone pays, lowered if someone online cannot pay it; the winner takes the pot, joint winners split it; under 5 is refilled to 100. Jed brought this back on 25 December 2026 after trying winner-only points. No real money, no top-ups. The caller is the phone's own English voice, as at first: "B. 12" and "Bingo! The winner is Ben". No accent or character voices (all tried and removed at Jed's request). A drawn number shakes for 1.3 seconds, with a drum rattle made on the host's phone. Each round draws one of 11 patterns (one line, letters and shapes) that need only 4 or 5 numbers (Jed's request, for quick games), none repeating until all were played. Players tap their own numbers (only drawn ones count); drawn, untapped numbers on their card glow gold. The tap that completes the pattern ends the round by itself and the winner shows on every phone.
- **How the phones connect:** PeerJS's free public service introduces them, then they talk directly. The phone that made the game keeps it and checks every claim, so it must stay open. Changed by Jed on 25 December 2026: Bingo now needs internet (before, it used offline cards made from a code).
- **Charades:** phone on the forehead, 60 seconds, tap for correct or skip.
- **Raffle:** type names, draw, no name twice.
- **Midnight:** full-screen countdown, fireworks, greeting.
- **QR code:** the Bingo host shows it and players scan to join.
- **Charades teams:** 2 to 4 teams, scores and turns.
- **Gift exchange:** 3 or more names; each looks by passing the phone or from their own link. The link is scrambled, not encrypted.

## Rules
Everything except live Bingo works offline once opened. English only. No accounts, own server, ads or real-money betting. Original words and art. KLÉVO is not changed.

## Approaches
1. **Own web app, cards made from a code (chosen):** the link carries the game code, so every card can be rebuilt on the host's phone without any server.
2. Live pairing between phones: called numbers would show on players' cards, but it needs a pairing service and internet.
3. A screen inside KLÉVO: quickest to publish, but KLÉVO is for musicians.

## Launch screen
At least 5 seconds, once per launch (not on refresh or self-update): an original cartoon Santa (`src/ui/Santa.tsx`) walks to a gift and opens it, follows the rocket with his eyes as it loops round him, gets it on the backside and jumps, then the name rises with fireworks and snow. 7 seconds. Still with Reduce Motion.

On a phone, the pattern, the bet or draw button and your card fit one screen without scrolling (players, drawn numbers and invite are below).

"Auto" draws a number every few seconds until someone wins. Old carols (public domain), made on the phone, play after the first tap; the note button turns them off.

The host can turn on "Shake to draw" (phone icon); an iPhone asks permission first.

Greeting cards (#cards): four designs, a message, a name and an optional photo, drawn on a canvas at 1080 by 1350 and shared or saved as a picture. The photo is never stored or sent anywhere by the app.

Musical chairs (#chairs): the carols play and stop after 7 to 22 seconds. Spin the wheel (#wheel): typed dares or names; the result is picked first, then the wheel turns to it.

Bingo keeps a list of each round's winners and names the champion. Holidays (#holidays) counts the days to each one.

The colours, greeting and header icon follow the date (src/lib/theme.ts): Christmas (September to December 29), Rizal Day, New Year, Three Kings, Valentine’s, Independence Day, Undas and an everyday look. Snow and Santa hats belong to the winter ones. `?theme=<name>` previews one. On Home only the list scrolls.

Each theme has its own music (src/lib/music.ts), public domain or written for Holi. Never the national anthem (RA 8491).

Opening animation by theme (src/ui/Scenes.tsx): Santa for Christmas and New Year (7 s); 5.5 s for Three Kings, Rizal Day (book and quill), Valentine’s (beating heart), Independence Day (sun and stars), Undas (candles, no fireworks) and everyday (balloons from a gift).

Bingo: a 3-2-1 before each round, "One number to go!", and a fanfare for the winner. Charades: tip to answer, and a Pinoy deck. Musical chairs: optional player names and a last one standing. Wheel: ticks, ready lists. Cards: six designs and draggable stickers. Home: Games, then Greetings and holidays, and a QR code to share the app.

Musical chairs can use Holi's tunes, a song file from the phone (paused at random, never stored), or music from another app, where Holi only blows a whistle: a web page cannot pause another app.

Charades covers the whole screen while playing, with its own layout for a phone on its side and a Stop button.
On a phone held sideways (landscape, under 560px tall) every game uses two columns.

Party wall (src/lib/wall.ts, src/ui/useWall.ts): the host makes a wall and sends its link. Members stay until they leave
or the host removes them. The host's phone keeps the wall, so new messages move only while it is open; members keep a
copy to read. A removed person's messages stay unless the host deletes them. No database.
Under the Midnight countdown, party wall messages fall one after another like snow, as quotes, and fade out
(a plain list with Reduce Motion).
The host names the wall; people join by its link, QR code or 6-character code.
New Year wishes and the separate game server were removed: the party wall covers the first, and the second was never switched on.
The opening animation can be skipped by tapping. Music starts off on a guest's phone. The party wall's messages can be saved as a text file.
Each game has a “?” in the header: how to play, in steps with screenshots (public/help). Retake them when a game's screen changes.
Bingo fun: players one or two numbers away are named to everyone (from their taps); four reaction faces float on every phone; each number tumbles in a drum and drops out; about one round in five is golden and pays double (play coins).
Home has “Add to Home Screen”, with steps for the phone in hand (and the browser’s own install button where offered). It is hidden once installed.
Each holiday has a logo (public/logo, drawn as SVG with a PNG for the Home Screen). The header, browser tab and apple-touch-icon follow the date; an icon already on a Home Screen stays as it was added.
Notifications: a banner inside Holi, and the phone’s own notification while Holi is open but out of sight (wall messages, Bingo start, winner and host request, midnight). There is no server, so nothing reaches a closed app; a calendar file covers midnight.
The party wall shows Messages and Members in separate tabs, so messages never push the member list away.
Motion: screens slide in the direction of travel, presses spring, full screens grow in, countdown digits step, the header is frosted and sticky. Only transform and opacity move; Reduce Motion fades and Reduce Transparency makes the header solid.
Noisemaker (#noise): torotot, bell and firecracker made on the phone, by tap or shake.
