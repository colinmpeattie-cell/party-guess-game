// The 16 player icons.
export const ICONS: Record<string, number> = {
  cat: require('../../assets/icons/cat.png'),
  trex: require('../../assets/icons/trex.png'),
  unicorn: require('../../assets/icons/unicorn.png'),
  skeleton: require('../../assets/icons/skeleton.png'),
  flamingo: require('../../assets/icons/flamingo.png'),
  shark: require('../../assets/icons/shark.png'),
  bunny: require('../../assets/icons/bunny.png'),
  robot: require('../../assets/icons/robot.png'),
  fox: require('../../assets/icons/fox.png'),
  alien: require('../../assets/icons/alien.png'),
  swan: require('../../assets/icons/swan.png'),
  astronaut: require('../../assets/icons/astronaut.png'),
  butterfly: require('../../assets/icons/butterfly.png'),
  dragon: require('../../assets/icons/dragon.png'),
  cow: require('../../assets/icons/cow.png'),
  panda: require('../../assets/icons/panda.png'),
};
export const ICON_KEYS = Object.keys(ICONS);

/** Icons and portraits we no longer have; a profile saved with one gets its stand-in. */
const OLD: Record<string, string> = {
  m1: 'trex', m2: 'skeleton', m3: 'robot', m4: 'fox', m5: 'panda',
  w1: 'cat', w2: 'unicorn', w3: 'alien', w4: 'butterfly', w5: 'astronaut',
  wolf: 'fox', penguin: 'swan', octopus: 'alien', ninja: 'skeleton', frog: 'dragon', tiger: 'cat', gorilla: 'panda', lion: 'trex',
};
/** The icon to draw. Profiles saved before icons existed have none, and get the cat until they pick one. */
export const iconKey = (face: string | undefined): string => {
  const key = OLD[face ?? ''] ?? face ?? '';
  return key in ICONS ? key : 'cat';
};
