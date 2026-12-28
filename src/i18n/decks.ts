// Deck text per language, keyed by deck id, item id and prompt id.
// English lives in src/game/decks.ts and src/game/moreDecks.ts. Prompts are [pick, guess]; `{name}` is the driver.
import type { Lang } from './core.ts';
import { DECKS_ES } from './decks.es.ts';
import { DECKS_PT } from './decks.pt.ts';
import { DECKS_FR } from './decks.fr.ts';
import { DECKS_DE } from './decks.de.ts';
import { MORE_DE } from './more.de.ts';
import { MORE_ES } from './more.es.ts';
import { MORE_FR } from './more.fr.ts';
import { MORE_PT } from './more.pt.ts';
import { moreText } from './moreText.ts';
import type { DeckTexts } from './deckText.ts';
export type { DeckText, DeckTexts } from './deckText.ts';

export const DECK_TEXT: Partial<Record<Lang, DeckTexts>> = {
  es: { ...DECKS_ES, ...moreText(MORE_ES) },
  pt: { ...DECKS_PT, ...moreText(MORE_PT) },
  fr: { ...DECKS_FR, ...moreText(MORE_FR) },
  de: { ...DECKS_DE, ...moreText(MORE_DE) },
};

