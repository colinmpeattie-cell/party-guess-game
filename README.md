# 4cast (beta)

An iPhone party game for 2 to 8 players: each question one player secretly picks which of four options is really them, and everyone else races the clock to guess it. This is the first playable beta of the base game from the design doc. The name, colors, prices and final image style are still placeholders.

Built with React Native + Expo (SDK 58) and Supabase. It runs in **Expo Go**, so no Apple Developer account is needed to try it.

## What's in the beta

- Rooms with a 4-letter code and a QR code to join; the host can remove people from the lobby
- Name and avatar for each player, plus Sound effects and Vibration switches
- Party (3 to 8 players) and Duos (2 players) modes
- Host picks categories; the phone remembers recent questions so back-to-back games don't repeat
- A 1-minute selection phase before each round where drivers privately lock their picks
- 3 rounds of 8 questions, guess timers of 8, 7 and 5 seconds, 1x / 2x / 3x points
- Kahoot-style speed scoring (1,000 down to 500), 1.10x streak bonus capped at 5, no driver points
- Green / red / grey / gold / purple answer screens with sounds and haptics, ticking for the last 3 seconds
- Animated leaderboard after every question with one callout (new leader, highest climber, on fire, biggest loser)
- Round recap (best guesser, best known, biggest mystery) and a final screen; Duos shows "You know Alex 83%"
- Share result: a 9:16 card for TikTok and Instagram stories
- Play again with the same group
- Rejoin after the app closes or the phone locks ("Rejoin room ABCD" on Home); the game stops waiting for anyone who has been gone 15 seconds (shown with 💤)

Not in the beta, on purpose: payments, ads, browser guests, final colors, name and images. The question pack has 5 categories (Colors, Food, Getaways, Pets, Flowers) with 23 questions per round tier, shown as color swatches and emoji cards until the Higgsfield images are made.

## Try it on your iPhone

1. Install **Expo Go** from the App Store.
2. On your Mac, install Node.js 20 or newer from [nodejs.org](https://nodejs.org).
3. In Terminal:
   ```bash
   git clone https://github.com/colinmpeattie-cell/party-guess-game.git
   cd party-guess-game
   npm install
   npx expo start
   ```
4. Scan the QR code in Terminal with the iPhone Camera app. It opens in Expo Go.
   If the phone can't connect (different Wi-Fi), run `npx expo start --tunnel` instead.

Hosting and joining need Supabase, below.

## Turn on online play (Supabase, about 5 minutes)

1. Create a free project at [supabase.com](https://supabase.com/dashboard).
2. Open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql), and press **Run**. Then do the same with [`supabase/photo_decks.sql`](supabase/photo_decks.sql), or photo decks can't be uploaded, and with [`supabase/games.sql`](supabase/games.sql) and each file in [`supabase/games/`](supabase/games), or only 4cast can be played. (`schema.sql` deletes every room; the games' files are safe to run again.)
3. Open **Project Settings → API** (or **Data API**) and copy the Project URL and the anon / publishable key.
4. Copy `.env.example` to `.env` and paste the two values in.
5. Restart `npx expo start`. Host and Join are now enabled.

Every player's phone needs the app running from the same dev server (each scans the Terminal QR code in Expo Go). Then one taps **Host a game**, and the others tap **Join a game** and type the code or scan the in-app QR.

## How it works

- `src/game/engine.ts` holds the rules as pure TypeScript. `npm test` checks it, and a build made with `EXPO_PUBLIC_TEST_ROOM=1` can play it alone at `/host?test=3`.
- `supabase/schema.sql` runs the same rules inside Postgres for online games. The server stamps every answer time and does all scoring, so phone lag and cheating don't matter. Driver picks and guesses stay in private tables until the reveal.
- `supabase/games.sql` holds what every game after the original shares. To add a game, see [docs/adding-a-game.md](docs/adding-a-game.md).
- Phones read the public room state and listen for changes over Supabase Realtime. Any phone can nudge the clock forward when a phase runs out, so the game doesn't stall if the host's screen locks.
- `src/game/rules.ts` has every timer and scoring number. If you change one, change `supabase/schema.sql` too.
- `src/game/content.ts` is the question pack.

## The daily game

Everyone gets the same 10 questions each day. The next day they guess what most people picked, then answer 10 new ones.

- Set it up once by running `supabase/daily.sql` and then `supabase/daily_sets.sql` in the SQL Editor. Until then the game says it isn't ready.
- After adding categories or questions, run `node --experimental-strip-types scripts/daily-sets.mjs`. It adds new days to `daily_sets.sql` and leaves the old ones alone. Ship the app version that has the new pictures before you run the file, because older versions ask for an update when they get a question they don't have.
- When every set has been used, the oldest one comes back.
- `EXPO_PUBLIC_TEST_DAILY=1` makes a practice build that needs no server. Yesterday's answers are made up in it, and it says so.
- `select * from public.daily_stats;` shows how many people played each day and how many came back the next.

## Testing online play without phones

The online rules were tested end to end against a local Supabase stack (Supabase CLI + Docker) with three browser players, including a player reloading mid-game, a player's phone dying, and Play again. To do the same: `npx supabase start`, run `supabase/schema.sql` against the local database, put the local URL and anon key in `.env.local`, then `npx expo start --web` and open several browser windows.

## Commands

```bash
npm test             # rules engine tests
node --experimental-strip-types scripts/test-db.mjs  # plays every game in a throwaway Postgres and in TypeScript, and compares
npx tsc --noEmit     # typecheck
npx expo lint        # lint
npm run release-check  # what still has to be filled in before a build for the App Store
```
