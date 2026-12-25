// Every game in the app, in the order home shows them. 4cast and the daily game have their own cards above these.

/** What a game's tile shows: photos side by side, or a few words in big letters. */
export type GameArt = { pics: string[]; /** The picture that is crossed out. */ out?: number } | { words: string[]; /** Drawn as in a mirror. */ mirror?: boolean };

export interface Game {
  id: string;
  name: string;
  /** What you do, in a few words. */
  line: string;
  /** Fewest and most people in the room. */
  min: number;
  max: number;
  art: GameArt;
  /** Where its tile leads. A game without one isn't built yet, and home leaves it out. */
  open?: string;
}

export const GAMES: Game[] = [
  { id: 'thisorthat', name: 'This or That', line: 'Guess the room’s split', min: 2, max: 8, art: { pics: ['fastfood/burger', 'fastfood/pizza'] } },
  { id: 'onehastogo', name: 'One Has to Go', line: 'Four things. Drop one', min: 2, max: 8, art: { pics: ['desserts/donut', 'desserts/cookies', 'desserts/churros', 'desserts/brownie'], out: 2 } },
  { id: 'mynumber', name: 'What’s My Number', line: 'Work out your secret number', min: 2, max: 8, art: { words: ['? / 10'] } },
  { id: 'blindranking', name: 'Blind Ranking', line: 'Rank it before you see the rest', min: 1, max: 8, art: { words: ['1 2 ? 4 5'] } },
  { id: 'sameword', name: 'Say the Same Word', line: 'Meet in the middle', min: 2, max: 8, art: { words: ['Beach', 'Beach'] } },
  { id: 'wordchain', name: 'Word Chain', line: 'Keep it going', min: 2, max: 8, art: { words: ['Sun', 'Flower', 'Pot'] } },
  { id: 'draft20', name: '$20 Draft', line: 'Outbid each other for the best team', min: 2, max: 8, art: { words: ['$20'] } },
  { id: 'backwards', name: 'Say It Backwards', line: 'Can they tell the word?', min: 2, max: 8, art: { words: ['Hello'], mirror: true } },
];

/** The games people can play. EXPO_PUBLIC_ALL_GAMES=1 shows the rest too, for looking at the layout. */
export const openGames = () => GAMES.filter((g) => g.open || process.env.EXPO_PUBLIC_ALL_GAMES === '1');
