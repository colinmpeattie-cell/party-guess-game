// The pairs, by round. Each side is the key of one of our pictures, so the names come translated.
// No alcohol or US-only holidays. Rooms with someone under 13 don't get the ones about dates.

import { getOptionsOff } from '../../game/content.ts';
import { PAIRS_PER_ROUND } from './rules.ts';

/** Easy to answer, so the fun is in who goes against the crowd. Some are lopsided on purpose. */
const CLEAR = `
fastfood/tacos fastfood/burger
fastfood/pizza fastfood/poke
fastfood/ramen fastfood/hotdog
fastfood/wings fastfood/falafel
fastfood/fishchips fastfood/nachos
fastfood/shake drinks/smoothie
sunday/sleepin sunday/run
sunday/games sunday/hike
sunday/clean sunday/garden
sunday/yoga sunday/fishing
sunday/beach sunday/gym
sunday/thrift sunday/football
holidays/christmas holidays/halloween
holidays/birthday holidays/nye
holidays/valentines holidays/easter
breakfast/cereal breakfast/avotoast
breakfast/pancakes breakfast/omelette
breakfast/oatmeal breakfast/frenchtoast
desserts/chococake desserts/applepie
desserts/donut desserts/fruittart
desserts/sundae desserts/pecanpie
drinks/icedcoffee drinks/hotchoc
drinks/cola drinks/kombucha
drinks/boba drinks/lemonade
coffee/black coffee/frappe
pizza/pepperoni pizza/pineapple
pizza/meatlovers pizza/veggie
pizza/cheese pizza/anchovies
dogs/golden dogs/chihuahua
dogs/pug dogs/husky
cats/sphynx cats/persian
smallpets/bunny smallpets/tarantula
smallpets/turtle smallpets/python
wildpets/penguin wildpets/monkey
wildpets/sloth wildpets/tigercub
sports/basketball sports/golf
sports/swim sports/snowboard
sports/bowling sports/boxing
sports/football sports/tennis
cars/supercar cars/camper
cars/minivan cars/motorcycle
cars/golfcart cars/limo
travel/hawaii travel/alps
travel/safari travel/nyc
travel/iceland travel/cancun
movies/horror movies/romcom
movies/animated movies/documentary
movies/action movies/musical
music/country music/hiphop
music/classical music/rock
music/kpop music/metal
shoes/heels shoes/whitesneaker
shoes/cowboy shoes/flipflops
houses/castle houses/tiny
houses/treehouse houses/penthouse
colors/black colors/hotpink
`;

/** Two of a kind, where friends really argue. */
const CLOSE_CALLS = `
breakfast/pancakes breakfast/waffles
breakfast/bagel breakfast/croissant
breakfast/acai breakfast/parfait
breakfast/baconeggs breakfast/bfsando
breakfast/hashbrowns breakfast/biscuits
desserts/cheesecake desserts/tiramisu
desserts/cookies desserts/brownie
desserts/churros desserts/funnelcake
desserts/cupcake desserts/cinnamonroll
desserts/gelato desserts/shaveice
desserts/lavacake desserts/redvelvet
fastfood/nuggets fastfood/tenders
fastfood/burrito fastfood/burritobowl
fastfood/onionrings fastfood/mozzsticks
fastfood/gyro fastfood/shawarma
fastfood/orangechicken fastfood/teriyaki
fastfood/chickensando fastfood/burger
fastfood/quesadilla fastfood/tacos
drinks/matcha drinks/thaitea
drinks/lemonade drinks/icedtea
drinks/smoothie drinks/oj
coffee/latte coffee/cappuccino
coffee/coldbrew coffee/icedlatte
coffee/caramel coffee/mocha
pizza/deepdish pizza/nyslice
pizza/hawaiian pizza/bbqchicken
pizza/sausage pizza/mushroom
datenight/movies datenight/drivein
datenight/minigolf datenight/bowling
datenight/arcade datenight/amusement
datenight/aquarium datenight/pottery
datenight/concert datenight/comedy
datenight/picnic datenight/stargazing
datenight/karaoke datenight/escape
dogs/corgi dogs/dachshund
dogs/frenchie dogs/bulldog
dogs/husky dogs/samoyed
dogs/goldendoodle dogs/bernese
cats/tabby cats/blackcat
cats/mainecoon cats/ragdoll
babies/goldenpup babies/tabbykit
wildpets/otter wildpets/redpanda
wildpets/koala wildpets/capybara
sports/surfing sports/skate
sports/skiing sports/snowboard
sports/baseball sports/soccer
sports/volleyball sports/pickleball
cars/truck cars/offroad
cars/convertible cars/muscle
travel/bali travel/maldives
travel/rome travel/barcelona
travel/london travel/nyc
movies/scifi movies/fantasy
movies/superhero movies/spy
movies/comedy movies/romcom
music/pop music/rnb
music/rock music/indie
music/edm music/house
shoes/hightop shoes/skate
shoes/slides shoes/clogs
shoes/uggs shoes/docs
flowers/rose flowers/peony
flowers/sunflower flowers/tulip
sunday/bigbreakfast sunday/brunch
sunday/cartoons sunday/book
houses/cabin houses/aframe
`;

/** You have to know someone to call these. */
const DILEMMAS = `
powers/mind powers/invisible
powers/time powers/teleport
powers/fly powers/speed
powers/heal powers/regen
powers/animals powers/languages
powers/luck powers/clone
powers/freeze powers/time
powers/strength powers/shapeshift
powers/fire powers/water
powers/xray powers/mind
powers/tele powers/portal
powers/weather powers/electric
travel/paris travel/tokyo
travel/greece travel/hawaii
travel/machupicchu travel/cappadocia
travel/kyoto travel/seoul
travel/amalfi travel/bora
travel/vegas travel/dubai
travel/norway travel/banff
travel/iceland travel/safari
houses/beachhouse houses/penthouse
houses/lakehouse houses/mansion
houses/cabin houses/modern
houses/treehouse houses/houseboat
houses/castle houses/igloo
houses/farmhouse houses/brownstone
houses/japanese houses/spanish
houses/loft houses/victorian
cars/supercar cars/suv
cars/electric cars/oldpickup
cars/vintagebug cars/jdm
cars/jeep cars/camper
cars/motorcycle cars/vespa
wildpets/fennec wildpets/redpanda
wildpets/owl wildpets/flamingo
wildpets/capybara wildpets/sloth
smallpets/axolotl smallpets/hedgehog
smallpets/minipig smallpets/duck
smallpets/ferret smallpets/chinchilla
dogs/golden cats/ragdoll
dogs/shiba dogs/aussie
dogs/germanshep dogs/doberman
datenight/hotspring datenight/sunsetsail
datenight/beachwalk datenight/stargazing
datenight/cooking datenight/sushidate
datenight/concert datenight/amusement
datenight/bookstore datenight/arcade
movies/mystery movies/horror
movies/disaster movies/zombie
movies/heist movies/crime
music/jazz music/classical
music/lofi music/folk
music/latin music/afrobeats
sports/climbing sports/surfing
sports/horseriding sports/figureskating
colors/navy colors/forest
colors/lavender colors/sage
colors/gold colors/silver
flowers/orchid flowers/lotus
flowers/cherry flowers/wildflowers
holidays/christmas holidays/birthday
holidays/summer holidays/halloween
sunday/beach sunday/sleepin
sunday/market sunday/dogpark
`;

const parse = (list: string) => list.trim().split('\n').map((line) => line.replace(' ', '|'));
export const ROUNDS_OF_PAIRS = [parse(CLEAR), parse(CLOSE_CALLS), parse(DILEMMAS)] as const;

/** The two picture keys of a pair. */
export const sidesOf = (pair: string) => pair.split('|') as [string, string];

function shuffle<T>(all: readonly T[]): T[] {
  const a = [...all];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Not for a room with someone under 13, like date night in the original game. */
const isGrownUp = (pair: string) => sidesOf(pair).some((k) => k.startsWith('datenight/') || k === 'holidays/valentines');

/** One game's pairs, round by round: what this phone hasn't seen lately first, and no picture twice. Which side is on top is random. `kids`: someone in the room is under 13. */
export function choosePairs(recent: readonly string[] = [], kids = false): string[] {
  const off = getOptionsOff();
  const used = new Set<string>();
  // The same two pictures count as seen whichever was on top.
  const seen = new Set(recent.flatMap((p) => [p, p.split('|').reverse().join('|')]));
  const switchedOff = (p: string) => sidesOf(p).some((k) => off.has(k));
  return ROUNDS_OF_PAIRS.flatMap((all) => {
    const mixed = shuffle(all.filter((p) => !kids || !isGrownUp(p)));
    const ranked = [...mixed].sort((a, b) => Number(switchedOff(a)) - Number(switchedOff(b)) || Number(seen.has(a)) - Number(seen.has(b)));
    const round: string[] = [];
    for (const pair of ranked) {
      if (round.length === PAIRS_PER_ROUND) break;
      if (sidesOf(pair).some((k) => used.has(k))) continue;
      sidesOf(pair).forEach((k) => used.add(k));
      round.push(pair);
    }
    return shuffle(round).map((p) => (Math.random() < 0.5 ? p : sidesOf(p).reverse().join('|')));
  });
}
