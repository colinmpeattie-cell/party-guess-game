# Adding a game

A room knows which game it plays (`room.game`). The code, lobby, players, points, results and sharing are the same for all of them.

There are two kinds:

- **Games that go by steps** (most of them). In each step the players it waits for make one secret move. When all have moved, or time is up, the game sets the next step. This or That is the example to copy.
- **Games that ask questions like the original** (One Has to Go). They run on `src/game/engine.ts` and `schema.sql`. Add the id to `asksQuestions` in `src/games/list.ts` and give its row in `public.games` `questions = true`. One Has to Go is the example: it has its own way to draw questions (`src/games/onehastogo/questions.ts`), its own reveal, and `how` in `src/games/screens.tsx`. The rest of this page doesn't apply.

## The files

Put everything of the game in `src/games/<id>/`, and add one line to each shared list.

| What | Where | Shared list |
|---|---|---|
| Name, line, players, art | | `src/games/list.ts` |
| Rules (`start`, `check`, `next`, `fake`) | `src/games/<id>/rules.ts` | `src/games/rules.ts` |
| What the host's phone picks before the start | next to the rules | `src/games/setups.ts` |
| Screens (`Play`, `how`, and `End` if nobody wins alone) | `src/games/<id>/Play.tsx`, `how.tsx` | `src/games/screens.tsx` |
| Question tune, if a timer has one | | `src/games/music.ts` |
| The same rules for online rooms | `supabase/games/<id>.sql` | |
| Tests | `tests/<id>.test.ts` | |

Home and the lobby show a game only once it has `open: '/host?game=<id>'` in the list. Set that last.
A game where players type needs `notForKids: true` in the list and `typed = true` in its row in `public.games`.

## Rules

`src/game/play.ts` has the shared part.

- `setStep(room, now, { phase, step, ms, data, movers, need })` starts a step. `step` must be different every time.
- `movers`: leave out to wait for everyone, `[]` for a screen nobody answers, or some ids when only they move.
- `need: 1` ends the step at the first move, for a race.
- `movesIn(room, step)` gives the moves of a step. `addPoints`, `countFromHere` (before a round) and `finish` do the rest.
- `data` is shown to every phone. Never put a secret in it before its reveal.
- Something only one player may see goes in `room.mine[playerId]`, and arrives on that phone as `state.mine`.
- Something nobody may see yet goes in `room.hidden`.

In SQL the same things are `_set_step`, `_add_points`, `_count_from_here`, `_finish_game`, `_keep(code, player, data)` for one player's secret, and `_keep(code, null, data)` with `_hidden(code)` for the server's. The game itself is `_start_<id>`, `_check_<id>` and `_next_<id>`; the top of `supabase/games.sql` says what each gets. Revoke them all from `public, anon, authenticated` at the end of the file. If a function takes a lock, lock the room before its players.

## Screens

`Play` gets `game` and `s`. Send a move with `game.move(s.step, move)`. Useful in `s`: `phase`, `step`, `data`, `done` (who has moved), `myMove`, `mine`, `phaseEndsAt`.

- Key a screen by its step or question, so nothing carries over.
- Show a tap at once, and undo it if the server says no.
- Colors come from `C`, read while drawing. The page color is the same on every screen, and yellow is only for the player's pick and the winner.
- Right and wrong answers show the pictures.
- Every text goes through `t()` and into all four files in `src/i18n/`.
- Sounds: `feel('name')`, with `loadSounds([...])` when the game opens. See `src/fx/feedback.ts`.

## Checking it

```
npx tsc --noEmit && npx expo lint && npm test
node --experimental-strip-types scripts/test-db.mjs <id>   # the SQL and TypeScript rules side by side
```

To play it with made-up players, start a build with `EXPO_PUBLIC_TEST_ROOM=1` and open `/host?game=<id>&test=3`.

The live database needs `supabase/games.sql` and the game's own file before anyone can play it online. Both only add things. Never run `schema.sql` there: it deletes every room.

Claude threads: don't ask Colin about the live database for one game. Send the thread "Check app before launch" the names of your database files. It tests every pending change together and asks Colin once.

Open the game's pull request into the branch that holds all the games (`claude/project-thread-ruv842`), where the thread "Build This or That game" puts them together.
