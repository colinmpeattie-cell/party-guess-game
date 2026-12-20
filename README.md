# Party Guess (beta)

An iPhone party game for 2 to 8 players: each question one player secretly picks which of four options is really them, and everyone else races the clock to guess it. This is the first playable beta of the base game from the design doc. The name, colors, prices and final image style are still placeholders.

Built with React Native + Expo (SDK 58) and Supabase. It runs in **Expo Go**, so no Apple Developer account is needed to try it.

## What's in the beta

- Rooms with a 4-letter code and a QR code to join
- Name and avatar for each player
- Party (3 to 8 players) and Duos (2 players) modes
- A 1-minute selection phase before each round where drivers privately lock their picks
- 3 rounds of 8 questions, guess timers of 8, 7 and 5 seconds, 1x / 2x / 3x points
- Kahoot-style speed scoring (1,000 down to 500), 1.10x streak bonus capped at 5, no driver points
- Green / red / grey / gold / purple answer screens with sounds and haptics, ticking for the last 3 seconds
- Animated leaderboard after every question with one callout (new leader, highest climber, on fire, biggest loser)
- Round recap (best guesser, best known, biggest mystery) and a final screen; Duos shows "You know Alex 83%"
- **Practice with bots**: the whole game on one phone, no Supabase needed

Not in the beta, on purpose: payments, ads, browser guests, final colors, name and images. The question pack has 3 categories (Colors, Food, Getaways) with 9 questions per round tier, shown as color swatches and emoji cards until the Higgsfield images are made.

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

Practice with bots works straight away. Hosting and joining need Supabase, below.

## Turn on online play (Supabase, about 5 minutes)

1. Create a free project at [supabase.com](https://supabase.com/dashboard).
2. Open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql), and press **Run**.
3. Open **Project Settings → API** (or **Data API**) and copy the Project URL and the anon / publishable key.
4. Copy `.env.example` to `.env` and paste the two values in.
5. Restart `npx expo start`. Host and Join are now enabled.

Every player's phone needs the app running from the same dev server (each scans the Terminal QR code in Expo Go). Then one taps **Host a game**, and the others tap **Join a game** and type the code or scan the in-app QR.

## How it works

- `src/game/engine.ts` holds the rules as pure TypeScript. Practice mode runs it on the phone, and `npm test` checks it.
- `supabase/schema.sql` runs the same rules inside Postgres for online games. The server stamps every answer time and does all scoring, so phone lag and cheating don't matter. Driver picks and guesses stay in private tables until the reveal.
- Phones read the public room state and listen for changes over Supabase Realtime. Any phone can nudge the clock forward when a phase runs out, so the game doesn't stall if the host's screen locks.
- `src/game/rules.ts` has every timer and scoring number. If you change one, change `supabase/schema.sql` too.
- `src/game/content.ts` is the question pack.

## Commands

```bash
npm test             # rules engine tests
npx tsc --noEmit     # typecheck
npx expo lint        # lint
```
