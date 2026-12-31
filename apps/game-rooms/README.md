# Game rooms

The server behind the online games (ಚೌಕಾಬಾರ, ಆಡು ಹುಲಿ ಆಟ, ಅಳಿಗುಳಿ ಮಣೆ): a Cloudflare Worker with one Durable Object per room, at
`play.sirigannada.in`. It throws the cowries, checks every move with the same rules the site uses,
and passes moves between the players.

- `src/index.ts` opens rooms (`POST /rooms`) and connects players (`/rooms/<code>`, WebSocket). Only
  our own sites may connect.
- `src/GameRoom.ts` is one room: sockets, storage and wake-ups.
- `src/features/online/` holds what both sides share: `protocol.ts` (messages) and
  `room.ts` (what a room does, with no networking, and its tests), and the online screens.
- `src/features/<game>/lib/online.ts` describes one game to the server. To add a game, write this file and
  the game's table, and add it to `GAME_KINDS`, `ENGINES` and `GAME_PATHS`.

It stores the game, a random key for each seat and when each player was last connected, and deletes
all of it after a day without play. No names, no chat, no request logs. Changing what is stored means
changing `/privacy` first.

## Work on it

```bash
npm install
npm test        # starts the real server and plays whole games against it, about 30 seconds
npm run dev     # http://localhost:8787, which `npm run dev` of the site uses by default
```

To try a production build of the site against it, build with `NEXT_PUBLIC_ROOMS_URL=http://localhost:8787`.

## Deploy

By the owner, signed in to Cloudflare (`npx wrangler login`):

```bash
npm run deploy
```

This also creates the `play.sirigannada.in` record. **Deploy the server before the site**: phones
keep an old copy of the page for a while, so a change to the messages must still understand the old ones.

On the free plan the limit that matters is 100,000 storage writes a day. Every throw and move is one,
and a game is a few hundred. Past the limit, online games stop until 00:00 UTC (5:30 am in India), the players
are told so, and their games wait for them. The rest of the site is not affected. Cloudflare does not
document the wording of that error: if it ever happens, check that `src/limit.ts` recognised it.
