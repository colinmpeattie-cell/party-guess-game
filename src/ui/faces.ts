// The 16 player icons.
export const ICONS: Record<string, number> = {
  trex: require('../../assets/icons/trex.png'),
  skeleton: require('../../assets/icons/skeleton.png'),
  shark: require('../../assets/icons/shark.png'),
  robot: require('../../assets/icons/robot.png'),
  alien: require('../../assets/icons/alien.png'),
  astronaut: require('../../assets/icons/astronaut.png'),
  ninja: require('../../assets/icons/ninja.png'),
  frog: require('../../assets/icons/frog.png'),
  wolf: require('../../assets/icons/wolf.png'),
  tiger: require('../../assets/icons/tiger.png'),
  gorilla: require('../../assets/icons/gorilla.png'),
  penguin: require('../../assets/icons/penguin.png'),
  octopus: require('../../assets/icons/octopus.png'),
  dragon: require('../../assets/icons/dragon.png'),
  lion: require('../../assets/icons/lion.png'),
  panda: require('../../assets/icons/panda.png'),
};
export const ICON_KEYS = Object.keys(ICONS);

/** Profiles saved before 2026-12-23 hold one of ten portraits; each now stands for an icon. */
const OLD: Record<string, string> = {
  m1: 'trex', m2: 'skeleton', m3: 'robot', m4: 'wolf', m5: 'gorilla',
  w1: 'tiger', w2: 'lion', w3: 'alien', w4: 'octopus', w5: 'astronaut',
};
export const iconKey = (face: string | undefined): string | undefined => {
  const key = face && (OLD[face] ?? face);
  return key && key in ICONS ? key : undefined;
};
