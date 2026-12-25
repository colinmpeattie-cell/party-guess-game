import { isShared, MORE, readBlocks } from '../game/moreDecks.ts';
import type { DeckText, DeckTexts } from './deckText.ts';

const at = (id: string) => id.charCodeAt(id.length - 1);

/** Text for the decks in src/game/moreDecks.ts, whose lines stand in the same order as the English ones. */
export function moreText(text: string): DeckTexts {
  const { decks, shared } = readBlocks(text);
  const blocks = new Map(decks.map((b) => [b.head[0], b]));
  const out: DeckTexts = {};
  for (const { deck } of MORE) {
    const b = blocks.get(deck.id);
    if (!b) continue;
    const prompts: DeckText['prompts'] = {};
    for (const { id } of deck.prompts) {
      const ask = isShared(id) ? shared[id.slice(0, -1)]?.[at(id) - at('A')] : b.asks[at(id) - at('a')];
      if (ask) prompts[id] = ask;
    }
    out[deck.id] = { name: b.head[1]!, items: Object.fromEntries(deck.items.map(([id], n) => [id, b.answers[n]!])), prompts };
  }
  return out;
}
