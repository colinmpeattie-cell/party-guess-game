// Ideas for what to ask, for players who go blank. Each works for any number from 1 to 100.
import { t } from '../../i18n/index.ts';

const IDEAS = [
  'Could I eat this many tacos?',
  'Would I invite this many people to my birthday?',
  'Could I do this many push-ups?',
  'Is this a good age to get married?',
  'Could I name this many countries?',
  'Would I pay this much for a haircut?',
  'Is this a normal number of unread texts?',
  'Could I hold my breath for this many seconds?',
  'Is this too many pairs of shoes?',
  'Would I wait this many minutes for a table?',
  'Is this a good score on a test?',
  'Could I own this many cats?',
  'Would I drive this fast on the highway?',
  'Is this how old I act?',
  'Is this a normal number of photos to take of one meal?',
  'Could I fit this many people in my home?',
];
export const IDEAS_SHOWN = 3;

/** Different ones each turn, the same on every phone. */
export const ideasFor = (turn: number): string[] => Array.from({ length: IDEAS_SHOWN }, (_, i) => t(IDEAS[(turn * IDEAS_SHOWN + i) % IDEAS.length]!));
