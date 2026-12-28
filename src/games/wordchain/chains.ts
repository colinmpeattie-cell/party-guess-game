// The chains of Word Chain. Each word pairs with the next, as one word (camp + fire) or as a phrase people really say (fast food).
// Only add at the end: rooms and phones know a chain by its place in this list, from 0.
// supabase/games/wordchain.sql has the same list, so online the words stay on the server. The test checks that they match.

const LIST = `
camp fire work out side walk way
hot dog park bench press pass word
rain coat check point guard dog house
snow ball game night light house party
sun flower pot hole punch line up
book mark down town house work shop
pop corn dog food truck stop light
butter cup cake walk in law suit
eye ball park way side show time
tooth pick up beat box car wash
finger print out break fast food court
water fall back pack rat race car
air line up town hall pass port
jelly fish tank top hat trick shot
moon walk out field trip wire tap
home run down hill side kick ball
black board game show room service dog
apple sauce pan cake batter up grade
foot ball point blank check list price
hand shake up hill top secret agent
head band stand still life guard rail
ice cream cheese cake pop star fish
space ship shape shift key board walk
key hole punch bowl cut off shore
free way point out law school bus
bus stop watch dog tag team work
road trip over time zone out door
pine apple juice box office chair lift
door bell pepper mint tea spoon feed
day dream boat house plant food chain
sand box spring roll call back yard
back flip phone call center stage coach
pillow fight song bird bath water melon
bed rock star light house boat ride
cheese stick figure skate board room mate
wild card board room key chain saw
grand stand up right hand writing desk
cross word play ground hog wash cloth
night club sandwich bag pipe line dance
dance floor lamp post card game plan
credit card shark bite size up set
sea food fight club soda can opener
sweet heart break dance party time out
tea party animal print shop lift off
master mind set back fire truck driver
stair case study hall way side car
gold fish net work week end zone
silver ware house cat nap time line
cat fish stick shift key lime juice
bull frog leg day light show case
wind mill stone wall paper clip art
news cast away game over night owl
honey bee hive mind game face mask
pay day care package deal breaker box
zip line drive way out side step
lip service station wagon wheel chair man
super star dust pan handle bar code
piggy back bone dry clean up date
horse shoe box lunch break even number
green tea time out let down stream
hair spray paint brush off set list
rattle snake skin care free style guide
pumpkin patch work book club house guest
peanut butter milk shake down side dish
first class clown fish bowl game day
movie night time table tennis court yard
photo copy right side door step sister
`;

export const CHAINS: readonly string[][] = LIST.trim().toUpperCase().split('\n').map((line) => line.split(' '));

/** Three to play, and one in case it ends in a tie. */
export const CHAINS_SENT = 4;

const PREFIX = 'wordchain/';

/** One game's chains: what this phone hasn't played lately first, and no word twice, since one chain would give away the other. */
export function chooseChains(recent: readonly string[] = []): number[] {
  // Newest first, so a chain that isn't in it was played longest ago.
  const age = (i: number) => {
    const at = recent.indexOf(PREFIX + i);
    return at < 0 ? Infinity : at;
  };
  const mixed = CHAINS.map((_, i) => ({ i, r: Math.random() })).sort((a, b) => a.r - b.r).map(({ i }) => i);
  const ranked = mixed.sort((a, b) => (age(a) === age(b) ? 0 : age(b) - age(a)));
  const used = new Set<string>();
  const chosen: number[] = [];
  for (const i of ranked) {
    if (chosen.length === CHAINS_SENT) break;
    if (CHAINS[i]!.some((w) => used.has(w))) continue;
    CHAINS[i]!.forEach((w) => used.add(w));
    chosen.push(i);
  }
  return chosen;
}

/** What this phone remembers as played. The spare one is only seen after a tie, so it stays fresh. */
export const played = (chains: readonly number[]) => chains.slice(0, -1).map((i) => PREFIX + i);
