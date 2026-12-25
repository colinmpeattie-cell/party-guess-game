// Every game in the app, in the order home shows them. To add one, see docs/adding-a-game.md.

import { getLang, type Lang } from '../i18n/core.ts';

/** Fixed once a game is out: the database keeps one of these with each room (supabase/games.sql). */
export type RoomGameId = '4cast' | 'thisorthat' | 'onehastogo' | 'mynumber' | 'blindranking' | 'sameword' | 'wordchain' | 'draft20' | 'backwards' | 'tempcheck' | 'whowroteit' | 'mostlikely';
/** The daily game is played alone and never uses a room. */
export type GameId = RoomGameId | 'daily';

/** What a game's tile shows: photos side by side, or a few words in big letters. */
export type GameArt = { pics: string[]; /** The picture that is crossed out. */ out?: number } | { words: string[]; /** Drawn as in a mirror. */ mirror?: boolean };

export interface Game<Id extends GameId = GameId> {
  id: Id;
  name: string;
  /** What you do, in a few words. */
  line: string;
  /** Fewest and most people in the room. */
  min: number;
  max: number;
  art: GameArt;
  /** Gets the whole width. */
  wide?: boolean;
  /** Not offered to players under 13, or in rooms with one: they can't type words in 4cast. */
  notForKids?: boolean;
  /** Only listed in these languages, because its words can't be translated. */
  langs?: Lang[];
  /** Where its tile leads. A game without one isn't built yet, and the app leaves it out. */
  open?: string;
}

/** The original, which home shows as the big card above the others. */
export const FOURCAST: Game<'4cast'> = { id: '4cast', name: '4cast', line: 'Guess which picture they picked', min: 2, max: 8, art: { pics: ['fastfood/tacos', 'dogs/corgi', 'desserts/sundae', 'shoes/hightop'] }, open: '/host?game=4cast' };

export const GAMES: Game[] = [
  { id: 'daily', name: 'Daily 10', line: 'Play alone. New every day', min: 1, max: 1, art: { words: ['10'] }, wide: true, notForKids: true },
  { id: 'thisorthat', name: 'This or That', line: 'Guess the room’s split', min: 2, max: 8, art: { pics: ['fastfood/burger', 'fastfood/pizza'] }, open: '/host?game=thisorthat' },
  { id: 'onehastogo', name: 'One Has to Go', line: 'Four things. Drop one', min: 2, max: 8, art: { pics: ['desserts/donut', 'desserts/cookies', 'desserts/churros', 'desserts/brownie'], out: 2 } },
  { id: 'mynumber', name: 'What’s My Number', line: 'Work out your secret number', min: 2, max: 8, art: { words: ['? / 10'] } },
  { id: 'blindranking', name: 'Blind Ranking', line: 'Rank it before you see the rest', min: 2, max: 8, art: { words: ['1 2 ? 4 5'] }, open: '/host?game=blindranking' },
  { id: 'sameword', name: 'Say the Same Word', line: 'Meet in the middle', min: 2, max: 8, art: { words: ['Beach', 'Beach'] }, notForKids: true },
  { id: 'wordchain', name: 'Word Chain', line: 'Keep it going', min: 2, max: 8, art: { words: ['Sun', 'Flower', 'Pot'] }, notForKids: true, langs: ['en'], open: '/host?game=wordchain' },
  { id: 'draft20', name: '$20 Draft', line: 'Outbid each other for the best team', min: 2, max: 8, art: { words: ['$20'] } },
  { id: 'backwards', name: 'Say It Backwards', line: 'Can they tell the word?', min: 2, max: 8, art: { words: ['Hello'], mirror: true } },
];

const spoken = (g: Game) => !g.langs || g.langs.includes(getLang());

/** The games people can play. EXPO_PUBLIC_ALL_GAMES=1 shows the rest too, for looking at the layout. */
export const openGames = (kid = false) => GAMES.filter((g) => (g.open || process.env.EXPO_PUBLIC_ALL_GAMES === '1') && !(kid && g.notForKids) && spoken(g));

export const gameInfo = (id: GameId): Game => GAMES.find((g) => g.id === id) ?? FOURCAST;

/** The finished games a room can play, the original first. `builtIn`: someone in it is under 13. */
export const roomGames = (builtIn: boolean): Game<RoomGameId>[] =>
  [FOURCAST, ...GAMES].filter((g): g is Game<RoomGameId> => g.id !== 'daily' && !!g.open && !(builtIn && g.notForKids) && spoken(g));

/** The game with this id, or the original. */
export const gameFrom = (id: string | undefined): RoomGameId => (GAMES.find((g): g is Game<RoomGameId> => g.id === id && g.id !== 'daily' && !!g.open)?.id ?? '4cast');

/** Games that run on the original's engine: 4 pictures, a player who picks and others who guess. The rest go by steps (src/game/play.ts). */
export const asksQuestions = (id: RoomGameId) => id === '4cast' || id === 'onehastogo';

/** The game an address such as /host?game=thisorthat opens, or the original. */
export const gameIn = (address: string | undefined) => gameFrom(address?.match(/[?&]game=([a-z0-9]+)/)?.[1]);
