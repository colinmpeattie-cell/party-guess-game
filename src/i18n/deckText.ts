export interface DeckText {
  name: string;
  items: Record<string, string>;
  prompts: Record<string, [pick: string, guess: string]>;
}
export type DeckTexts = Record<string, DeckText>;

/**
 * Compact form used by the language files: items are "id=Label; id=Label",
 * prompts are one per line, "id=pick || guess".
 */
export function deck(name: string, items: string, prompts: string): DeckText {
  const it: Record<string, string> = {};
  for (const part of items.split(';')) {
    const [id, label] = part.split('=');
    if (id && label) it[id.trim()] = label.trim();
  }
  const pr: DeckText['prompts'] = {};
  for (const line of prompts.split('\n')) {
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const [pick, guess] = line.slice(eq + 1).split('||');
    if (pick && guess) pr[line.slice(0, eq).trim()] = [pick.trim(), guess.trim()];
  }
  return { name, items: it, prompts: pr };
}

/** Adds more "id=Label; id=Label" items to decks that already have text. */
export function withItems(base: DeckTexts, extra: Record<string, string>): DeckTexts {
  for (const [id, items] of Object.entries(extra)) {
    const d = base[id];
    if (d) Object.assign(d.items, deck('', items, '').items);
  }
  return base;
}
