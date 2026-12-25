// The player icons, and the people players put together themselves.
export const ICONS: Record<string, number> = {
  cat: require('../../assets/icons/cat.webp'),
  trex: require('../../assets/icons/trex.webp'),
  unicorn: require('../../assets/icons/unicorn.webp'),
  skeleton: require('../../assets/icons/skeleton.webp'),
  flamingo: require('../../assets/icons/flamingo.webp'),
  shark: require('../../assets/icons/shark.webp'),
  bunny: require('../../assets/icons/bunny.webp'),
  robot: require('../../assets/icons/robot.webp'),
  fox: require('../../assets/icons/fox.webp'),
  alien: require('../../assets/icons/alien.webp'),
  swan: require('../../assets/icons/swan.webp'),
  astronaut: require('../../assets/icons/astronaut.webp'),
  butterfly: require('../../assets/icons/butterfly.webp'),
  dragon: require('../../assets/icons/dragon.webp'),
  cow: require('../../assets/icons/cow.webp'),
  panda: require('../../assets/icons/panda.webp'),
  dog: require('../../assets/icons/dog.webp'),
  lion: require('../../assets/icons/lion.webp'),
  tiger: require('../../assets/icons/tiger.webp'),
  wolf: require('../../assets/icons/wolf.webp'),
  bear: require('../../assets/icons/bear.webp'),
  koala: require('../../assets/icons/koala.webp'),
  penguin: require('../../assets/icons/penguin.webp'),
  frog: require('../../assets/icons/frog.webp'),
  owl: require('../../assets/icons/owl.webp'),
  giraffe: require('../../assets/icons/giraffe.webp'),
  elephant: require('../../assets/icons/elephant.webp'),
  zebra: require('../../assets/icons/zebra.webp'),
  parrot: require('../../assets/icons/parrot.webp'),
  turtle: require('../../assets/icons/turtle.webp'),
  pig: require('../../assets/icons/pig.webp'),
  horse: require('../../assets/icons/horse.webp'),
};
export const ICON_KEYS = Object.keys(ICONS);

/** Icons and portraits we no longer have; a profile saved with one gets its stand-in. */
const OLD: Record<string, string> = {
  m1: 'trex', m2: 'skeleton', m3: 'robot', m4: 'fox', m5: 'panda',
  w1: 'cat', w2: 'unicorn', w3: 'alien', w4: 'butterfly', w5: 'astronaut',
  octopus: 'alien', ninja: 'skeleton', gorilla: 'panda',
};
/** The icon to draw. Profiles saved before icons existed have none, and get the cat until they pick one. */
export const iconKey = (face: string | undefined): string => {
  const key = OLD[face ?? ''] ?? face ?? '';
  return key in ICONS ? key : 'cat';
};

/** The colors a person can have. A saved look stores places in these lists, so only ever add to the end. */
export const SKIN = ['#F6CFB4', '#EBBB97', '#DCA47A', '#CB8C5E', '#B67749', '#9C6139', '#834E2D', '#6A3D24', '#53301D', '#3F2417'];
export const HAIR = ['#231F20', '#43291C', '#7A4A2A', '#C98F45', '#EBC766', '#CF5F24', '#B9BDC6', '#FF6FA8', '#2F8FE8', '#3FAE5A', '#A4703C'];
export const EYES = ['#4A2A16', '#8A5423', '#A9822E', '#3F9247', '#2F7FD8', '#7C8797'];
export const SHIRTS = ['#FFCF26', '#FF86B4', '#4FC3FF', '#9BDD45', '#FF8A3D', '#E5484D', '#1558F0', '#0FA08C', '#FFFFFF', '#2A2F45'];
/** Hairstyles, with their names in English. */
export const STYLES = [
  ['wavy', 'Wavy'],
  ['bob', 'Bob'],
  ['bun', 'High bun'],
  ['afro', 'Afro'],
  ['locs', 'Locs'],
  ['side', 'Side swept'],
  ['fade', 'Fade'],
  ['bald', 'Shaved'],
  ['straight', 'Straight'],
  ['ponytail', 'Ponytail'],
  ['braids', 'Braids'],
  ['curls', 'Curls'],
  ['buns', 'Space buns'],
  ['cornrows', 'Cornrows'],
  ['curlytop', 'Curly top'],
  ['mohawk', 'Mohawk'],
] as const;

export interface Person {
  /** Softer or stronger features. */
  base: 'w' | 'm';
  style: (typeof STYLES)[number][0];
  skin: number;
  hair: number;
  eyes: number;
  shirt: number;
  beard: boolean;
}

/** A person as the short text a profile keeps in `face`. Apps from before people existed show the cat instead. */
export const personKey = (p: Person): string => ['p', p.base, p.style, p.skin, p.hair, p.eyes, p.shirt, p.beard ? 1 : 0].join(':');

export function parsePerson(face: string | undefined): Person | null {
  const [tag, base, style, ...n] = (face ?? '').split(':');
  if (tag !== 'p' || (base !== 'w' && base !== 'm') || !STYLES.some(([k]) => k === style)) return null;
  // Another player's phone sent this, so nothing in it is taken on trust.
  const at = (i: number, list: string[]) => (Number(n[i]) in list ? Number(n[i]) : 0);
  return { base, style: style as Person['style'], skin: at(0, SKIN), hair: at(1, HAIR), eyes: at(2, EYES), shirt: at(3, SHIRTS), beard: base === 'm' && n[4] === '1' };
}

const any = (list: readonly unknown[]) => Math.floor(Math.random() * list.length);
export const randomPerson = (): Person => {
  const base = Math.random() < 0.5 ? 'w' : 'm';
  // Hair keeps to natural colors, so a surprise rarely looks odd.
  return { base, style: STYLES[any(STYLES)]![0], skin: any(SKIN), hair: Math.floor(Math.random() * 6), eyes: any(EYES), shirt: any(SHIRTS), beard: base === 'm' && Math.random() < 0.35 };
};

/** Four masks to tint and the light that goes on top (scripts/art/players.py). */
export const HEADS: Record<string, Record<'skin' | 'hair' | 'shirt' | 'iris' | 'light', number>> = {
  'w-wavy': {
    skin: require('../../assets/players/w-wavy-skin.webp'),
    hair: require('../../assets/players/w-wavy-hair.webp'),
    shirt: require('../../assets/players/w-wavy-shirt.webp'),
    iris: require('../../assets/players/w-wavy-iris.webp'),
    light: require('../../assets/players/w-wavy-light.webp'),
  },
  'w-bob': {
    skin: require('../../assets/players/w-bob-skin.webp'),
    hair: require('../../assets/players/w-bob-hair.webp'),
    shirt: require('../../assets/players/w-bob-shirt.webp'),
    iris: require('../../assets/players/w-bob-iris.webp'),
    light: require('../../assets/players/w-bob-light.webp'),
  },
  'w-bun': {
    skin: require('../../assets/players/w-bun-skin.webp'),
    hair: require('../../assets/players/w-bun-hair.webp'),
    shirt: require('../../assets/players/w-bun-shirt.webp'),
    iris: require('../../assets/players/w-bun-iris.webp'),
    light: require('../../assets/players/w-bun-light.webp'),
  },
  'w-afro': {
    skin: require('../../assets/players/w-afro-skin.webp'),
    hair: require('../../assets/players/w-afro-hair.webp'),
    shirt: require('../../assets/players/w-afro-shirt.webp'),
    iris: require('../../assets/players/w-afro-iris.webp'),
    light: require('../../assets/players/w-afro-light.webp'),
  },
  'w-locs': {
    skin: require('../../assets/players/w-locs-skin.webp'),
    hair: require('../../assets/players/w-locs-hair.webp'),
    shirt: require('../../assets/players/w-locs-shirt.webp'),
    iris: require('../../assets/players/w-locs-iris.webp'),
    light: require('../../assets/players/w-locs-light.webp'),
  },
  'w-side': {
    skin: require('../../assets/players/w-side-skin.webp'),
    hair: require('../../assets/players/w-side-hair.webp'),
    shirt: require('../../assets/players/w-side-shirt.webp'),
    iris: require('../../assets/players/w-side-iris.webp'),
    light: require('../../assets/players/w-side-light.webp'),
  },
  'w-fade': {
    skin: require('../../assets/players/w-fade-skin.webp'),
    hair: require('../../assets/players/w-fade-hair.webp'),
    shirt: require('../../assets/players/w-fade-shirt.webp'),
    iris: require('../../assets/players/w-fade-iris.webp'),
    light: require('../../assets/players/w-fade-light.webp'),
  },
  'w-bald': {
    skin: require('../../assets/players/w-bald-skin.webp'),
    hair: require('../../assets/players/w-bald-hair.webp'),
    shirt: require('../../assets/players/w-bald-shirt.webp'),
    iris: require('../../assets/players/w-bald-iris.webp'),
    light: require('../../assets/players/w-bald-light.webp'),
  },
  'm-wavy': {
    skin: require('../../assets/players/m-wavy-skin.webp'),
    hair: require('../../assets/players/m-wavy-hair.webp'),
    shirt: require('../../assets/players/m-wavy-shirt.webp'),
    iris: require('../../assets/players/m-wavy-iris.webp'),
    light: require('../../assets/players/m-wavy-light.webp'),
  },
  'm-bob': {
    skin: require('../../assets/players/m-bob-skin.webp'),
    hair: require('../../assets/players/m-bob-hair.webp'),
    shirt: require('../../assets/players/m-bob-shirt.webp'),
    iris: require('../../assets/players/m-bob-iris.webp'),
    light: require('../../assets/players/m-bob-light.webp'),
  },
  'm-bun': {
    skin: require('../../assets/players/m-bun-skin.webp'),
    hair: require('../../assets/players/m-bun-hair.webp'),
    shirt: require('../../assets/players/m-bun-shirt.webp'),
    iris: require('../../assets/players/m-bun-iris.webp'),
    light: require('../../assets/players/m-bun-light.webp'),
  },
  'm-afro': {
    skin: require('../../assets/players/m-afro-skin.webp'),
    hair: require('../../assets/players/m-afro-hair.webp'),
    shirt: require('../../assets/players/m-afro-shirt.webp'),
    iris: require('../../assets/players/m-afro-iris.webp'),
    light: require('../../assets/players/m-afro-light.webp'),
  },
  'm-locs': {
    skin: require('../../assets/players/m-locs-skin.webp'),
    hair: require('../../assets/players/m-locs-hair.webp'),
    shirt: require('../../assets/players/m-locs-shirt.webp'),
    iris: require('../../assets/players/m-locs-iris.webp'),
    light: require('../../assets/players/m-locs-light.webp'),
  },
  'm-side': {
    skin: require('../../assets/players/m-side-skin.webp'),
    hair: require('../../assets/players/m-side-hair.webp'),
    shirt: require('../../assets/players/m-side-shirt.webp'),
    iris: require('../../assets/players/m-side-iris.webp'),
    light: require('../../assets/players/m-side-light.webp'),
  },
  'm-fade': {
    skin: require('../../assets/players/m-fade-skin.webp'),
    hair: require('../../assets/players/m-fade-hair.webp'),
    shirt: require('../../assets/players/m-fade-shirt.webp'),
    iris: require('../../assets/players/m-fade-iris.webp'),
    light: require('../../assets/players/m-fade-light.webp'),
  },
  'm-bald': {
    skin: require('../../assets/players/m-bald-skin.webp'),
    hair: require('../../assets/players/m-bald-hair.webp'),
    shirt: require('../../assets/players/m-bald-shirt.webp'),
    iris: require('../../assets/players/m-bald-iris.webp'),
    light: require('../../assets/players/m-bald-light.webp'),
  },
  'w-straight': {
    skin: require('../../assets/players/w-straight-skin.webp'),
    hair: require('../../assets/players/w-straight-hair.webp'),
    shirt: require('../../assets/players/w-straight-shirt.webp'),
    iris: require('../../assets/players/w-straight-iris.webp'),
    light: require('../../assets/players/w-straight-light.webp'),
  },
  'w-ponytail': {
    skin: require('../../assets/players/w-ponytail-skin.webp'),
    hair: require('../../assets/players/w-ponytail-hair.webp'),
    shirt: require('../../assets/players/w-ponytail-shirt.webp'),
    iris: require('../../assets/players/w-ponytail-iris.webp'),
    light: require('../../assets/players/w-ponytail-light.webp'),
  },
  'w-braids': {
    skin: require('../../assets/players/w-braids-skin.webp'),
    hair: require('../../assets/players/w-braids-hair.webp'),
    shirt: require('../../assets/players/w-braids-shirt.webp'),
    iris: require('../../assets/players/w-braids-iris.webp'),
    light: require('../../assets/players/w-braids-light.webp'),
  },
  'w-curls': {
    skin: require('../../assets/players/w-curls-skin.webp'),
    hair: require('../../assets/players/w-curls-hair.webp'),
    shirt: require('../../assets/players/w-curls-shirt.webp'),
    iris: require('../../assets/players/w-curls-iris.webp'),
    light: require('../../assets/players/w-curls-light.webp'),
  },
  'w-buns': {
    skin: require('../../assets/players/w-buns-skin.webp'),
    hair: require('../../assets/players/w-buns-hair.webp'),
    shirt: require('../../assets/players/w-buns-shirt.webp'),
    iris: require('../../assets/players/w-buns-iris.webp'),
    light: require('../../assets/players/w-buns-light.webp'),
  },
  'w-cornrows': {
    skin: require('../../assets/players/w-cornrows-skin.webp'),
    hair: require('../../assets/players/w-cornrows-hair.webp'),
    shirt: require('../../assets/players/w-cornrows-shirt.webp'),
    iris: require('../../assets/players/w-cornrows-iris.webp'),
    light: require('../../assets/players/w-cornrows-light.webp'),
  },
  'w-curlytop': {
    skin: require('../../assets/players/w-curlytop-skin.webp'),
    hair: require('../../assets/players/w-curlytop-hair.webp'),
    shirt: require('../../assets/players/w-curlytop-shirt.webp'),
    iris: require('../../assets/players/w-curlytop-iris.webp'),
    light: require('../../assets/players/w-curlytop-light.webp'),
  },
  'w-mohawk': {
    skin: require('../../assets/players/w-mohawk-skin.webp'),
    hair: require('../../assets/players/w-mohawk-hair.webp'),
    shirt: require('../../assets/players/w-mohawk-shirt.webp'),
    iris: require('../../assets/players/w-mohawk-iris.webp'),
    light: require('../../assets/players/w-mohawk-light.webp'),
  },
  'm-straight': {
    skin: require('../../assets/players/m-straight-skin.webp'),
    hair: require('../../assets/players/m-straight-hair.webp'),
    shirt: require('../../assets/players/m-straight-shirt.webp'),
    iris: require('../../assets/players/m-straight-iris.webp'),
    light: require('../../assets/players/m-straight-light.webp'),
  },
  'm-ponytail': {
    skin: require('../../assets/players/m-ponytail-skin.webp'),
    hair: require('../../assets/players/m-ponytail-hair.webp'),
    shirt: require('../../assets/players/m-ponytail-shirt.webp'),
    iris: require('../../assets/players/m-ponytail-iris.webp'),
    light: require('../../assets/players/m-ponytail-light.webp'),
  },
  'm-braids': {
    skin: require('../../assets/players/m-braids-skin.webp'),
    hair: require('../../assets/players/m-braids-hair.webp'),
    shirt: require('../../assets/players/m-braids-shirt.webp'),
    iris: require('../../assets/players/m-braids-iris.webp'),
    light: require('../../assets/players/m-braids-light.webp'),
  },
  'm-curls': {
    skin: require('../../assets/players/m-curls-skin.webp'),
    hair: require('../../assets/players/m-curls-hair.webp'),
    shirt: require('../../assets/players/m-curls-shirt.webp'),
    iris: require('../../assets/players/m-curls-iris.webp'),
    light: require('../../assets/players/m-curls-light.webp'),
  },
  'm-buns': {
    skin: require('../../assets/players/m-buns-skin.webp'),
    hair: require('../../assets/players/m-buns-hair.webp'),
    shirt: require('../../assets/players/m-buns-shirt.webp'),
    iris: require('../../assets/players/m-buns-iris.webp'),
    light: require('../../assets/players/m-buns-light.webp'),
  },
  'm-cornrows': {
    skin: require('../../assets/players/m-cornrows-skin.webp'),
    hair: require('../../assets/players/m-cornrows-hair.webp'),
    shirt: require('../../assets/players/m-cornrows-shirt.webp'),
    iris: require('../../assets/players/m-cornrows-iris.webp'),
    light: require('../../assets/players/m-cornrows-light.webp'),
  },
  'm-curlytop': {
    skin: require('../../assets/players/m-curlytop-skin.webp'),
    hair: require('../../assets/players/m-curlytop-hair.webp'),
    shirt: require('../../assets/players/m-curlytop-shirt.webp'),
    iris: require('../../assets/players/m-curlytop-iris.webp'),
    light: require('../../assets/players/m-curlytop-light.webp'),
  },
  'm-mohawk': {
    skin: require('../../assets/players/m-mohawk-skin.webp'),
    hair: require('../../assets/players/m-mohawk-hair.webp'),
    shirt: require('../../assets/players/m-mohawk-shirt.webp'),
    iris: require('../../assets/players/m-mohawk-iris.webp'),
    light: require('../../assets/players/m-mohawk-light.webp'),
  },
};
export const BEARD = require('../../assets/players/beard.webp');
