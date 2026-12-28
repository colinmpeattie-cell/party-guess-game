import type { Prompt } from '../../game/decks.ts';

/** How One Has to Go asks. These work with every deck, and are translated like screen text. */
export const DROPS: readonly Prompt[] = [
  { id: 'drop1', tier: 1, pick: 'One has to go. Which?', guess: 'One has to go. Which would {name} drop?' },
  { id: 'drop2', tier: 1, pick: 'Which could you live without?', guess: 'Which could {name} live without?' },
  { id: 'drop3', tier: 1, pick: 'You can never have one of these again. Which?', guess: '{name} can never have one of these again. Which?' },
];

export const isDrop = (promptId: string | undefined): boolean => DROPS.some((p) => p.id === promptId);
