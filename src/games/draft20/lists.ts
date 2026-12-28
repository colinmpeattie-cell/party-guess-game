// What there is to draft: lists of our own pictures, each long enough that two matches in a row differ.

import { KID_DECKS, getOptionsOff, optionArt } from '../../game/content.ts';
import type { RoomState } from '../../game/types.ts';
import { CHOICES, ITEMS } from './rules.ts';

const keys = (deck: string, items: string) => items.trim().split(/\s+/).map((i) => `${deck}/${i}`);

/** By id. The ids go to the server, so keep them. `name` is translated where it is shown. */
export const LISTS: Record<string, { name: string; items: string[] }> = {
  cookout: {
    name: 'The cookout',
    items: [
      ...keys('fastfood', 'burger hotdog bucket sliders chilifries wings cornedog onionrings nachos cheesesteak'),
      ...keys('desserts', 'applepie brownie cupcake shaveice cobbler'),
      ...keys('drinks', 'lemonade cola sweettea'),
    ],
  },
  drinks: { name: 'Drinks', items: keys('drinks', 'icedcoffee boba lemonade cola sparkling oj energy matcha smoothie hotchoc sweettea coconut arnoldpalmer horchata rootbeer thaitea chocmilk icedtea') },
  animals: {
    name: 'Animal squad',
    items: [...keys('wildpets', 'capybara sloth redpanda alpaca owl otter raccoon skunk penguin koala kangaroo tigercub monkey goat llama flamingo'), ...keys('smallpets', 'goldfish hamster parrot turtle hedgehog tarantula python duck chicken'), ...keys('dogs', 'chihuahua greatdane'), 'cats/mainecoon'],
  },
  powers: { name: 'Superpowers', items: keys('powers', 'fly invisible teleport strength time mind speed shapeshift water heal fire weather xray freeze animals luck clone tele regen electric portal tiny') },
  fastfood: { name: 'Fast food', items: keys('fastfood', 'burger nuggets chickensando burrito tacos pizza hotdog sub onionrings shake tenders quesadilla wings kebab gyro ramen orangechicken cheesesteak nachos mozzsticks') },
  pizza: { name: 'Toppings for one pizza', items: keys('pizza', 'pepperoni sausage mushroom pineapple bacon olives jalapeno onion peppers spinach cheese bbqchicken anchovies hothoney prosciutto pesto') },
  dessert: { name: 'Dessert table', items: keys('desserts', 'chococake cheesecake sundae applepie tiramisu cookies brownie donut macarons churros bruleee cupcake bananasplit cinnamonroll gelato lavacake eclair cannoli') },
  breakfast: { name: 'Breakfast in bed', items: keys('breakfast', 'pancakes waffles frenchtoast benedict avotoast baconeggs burrito bagel cereal parfait croissant acai chickenwaffles omelette biscuits hashbrowns crepes smoothiebowl') },
  trips: { name: 'Dream trips', items: keys('travel', 'tokyo paris bali hawaii alps nyc iceland maldives rome cancun dubai machupicchu safari london vegas seoul barcelona banff') },
  garage: { name: 'Dream garage', items: keys('cars', 'convertible truck muscle camper electric offroad supercar lowrider motorcycle oldpickup golfcart jeep vintagebug jdm vespa limo hotrod dunebuggy') },
  dogs: { name: 'A pack of dogs', items: keys('dogs', 'golden frenchie husky corgi dachshund pug bernese germanshep yellowlab poodle beagle bordercollie rottweiler chihuahua pitbull greatdane samoyed shiba') },
  playlist: { name: 'Road trip playlist', items: keys('music', 'pop hiphop rock country edm rnb jazz classical reggaeton metal indie kpop reggae punk lofi afrobeats house gospel') },
  movies: { name: 'Movie marathon', items: keys('movies', 'horror romcom action scifi fantasy comedy animated mystery superhero western musical heist disaster crime anime zombie spy sports') },
  shoes: { name: 'Shoe closet', items: keys('shoes', 'whitesneaker hightop running cowboy combat heels loafers slides flipflops clogs chelsea skate hiking platform crocs uggs jordans birks vans docs') },
  sports: { name: 'Sports', items: keys('sports', 'basketball soccer football baseball tennis golf hockey volleyball boxing surfing skate snowboard swim bowling pickleball racing gymnastics climbing') },
  homes: { name: 'Vacation homes', items: keys('houses', 'cabin beachhouse penthouse farmhouse treehouse castle aframe japanese lakehouse mansion desert houseboat container igloo loft') },
  dates: { name: 'Dream dates', items: keys('datenight', 'movies bowling arcade picnic stargazing minigolf cooking karaoke comedy skating concert beachwalk drivein pottery aquarium amusement sushidate') },
};

function shuffle<T>(all: readonly T[]): T[] {
  const a = [...all];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Remembered with the other games' things, so ours carry the game's name. */
const tag = (x: string) => `draft20:${x}`;

/** Four lists to choose from with ten pictures each, in the order they come up: what this phone hasn't seen lately first. */
export function chooseLineups(recent: readonly string[] = [], builtIn = false): { list: string; items: string[] }[] {
  const off = getOptionsOff();
  const kids = new Set(KID_DECKS.flatMap((d) => d.items.map((i) => `${d.id}/${i[0]}`)));
  const ok = (k: string) => !off.has(k) && (!builtIn || kids.has(k)) && !!optionArt(k);
  // Newest first, so a later place is longer ago.
  const age = (x: string) => {
    const i = recent.indexOf(tag(x));
    return i < 0 ? recent.length : i;
  };
  const longestAgo = (all: string[]) => shuffle(all).sort((a, b) => age(b) - age(a));
  const itemsOf = (id: string) => LISTS[id]!.items.filter(ok);
  const full = Object.keys(LISTS).filter((id) => itemsOf(id).length >= ITEMS);
  // With a lot switched off, some of it comes up anyway, like in the other games.
  const spare = Object.keys(LISTS).filter((id) => !full.includes(id) && !(builtIn && id === 'dates'));
  return [...longestAgo(full), ...shuffle(spare)].slice(0, CHOICES).map((list) => {
    const items = longestAgo(itemsOf(list));
    const rest = shuffle(LISTS[list]!.items.filter((k) => !items.includes(k)));
    return { list, items: shuffle([...items, ...rest].slice(0, ITEMS)) };
  });
}

/** What to remember of a match, for `recent`. */
export const remembered = (list: string, items: readonly string[]) => [list, ...items].map(tag);

// ── Who drafts next ───────────────────────────────────────────────
// Every phone keeps this from the results, so it still works when the room gets a new host.
let last: { room: string; ended: number; winner: string | null; turns: Map<string, number> } | null = null;

export function noteMatch(room: string, ended: number, drafters: readonly string[], winner: string | null): void {
  if (last?.room === room && last.ended === ended) return;
  const turns = last?.room === room ? last.turns : new Map<string, number>();
  drafters.forEach((id) => turns.set(id, ended));
  last = { room, ended, winner, turns };
}

/** The winner stays on, against whoever hasn't drafted for the longest. The host can still change it. */
export function nextDrafters(s: Pick<RoomState, 'code' | 'players'>): [string, string] {
  const known = last?.room === s.code ? last : null;
  const waiting = shuffle(s.players.map((p) => p.id)).sort((a, b) => (known?.turns.get(a) ?? 0) - (known?.turns.get(b) ?? 0));
  // With two, they take turns choosing the list.
  const stays = s.players.length > 2 ? waiting.find((id) => id === known?.winner) : undefined;
  const order = stays ? [stays, ...waiting.filter((id) => id !== stays)] : waiting;
  return [order[0]!, order[1]!];
}
