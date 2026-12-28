// What the made-up players of the test room say. Each line is words that belong together.
const TOGETHER = `
beach sand ocean summer vacation sunscreen surfing
snow winter skiing cold vacation mountain hot chocolate
pizza cheese dinner Italy tomato party
dog cat pet puppy park walk
music concert party guitar dancing summer
school book homework teacher pencil library
coffee breakfast morning milk mug pancakes
car road trip gas music highway vacation
birthday cake party candles balloon gift
movie popcorn night couch ghost cinema
football stadium grass team Sunday nachos
moon night star space rocket sleep
forest tree camping mountain bear tent
`
  .trim()
  .split('\n')
  .map((line) => line.replace('hot chocolate', 'hot_chocolate').replace('road trip', 'road_trip').split(' ').map((w) => w.replace('_', ' ')));

const ALL = [...new Set(TOGETHER.flat())];
const any = (words: string[]) => words[Math.floor(Math.random() * words.length)]!;

/** A word near the last ones said. `ok`: whether it may still be used. */
export function fakeWord(last: string[], ok: (word: string) => boolean): string {
  const said = last.map((w) => w.toLowerCase());
  const lines = TOGETHER.filter((line) => line.some((w) => said.includes(w.toLowerCase())));
  const near = [...new Set(lines.flat())].filter(ok);
  // The word that fits the most lines, so two of them often think of the same.
  const best = [...near].sort((a, b) => lines.filter((l) => l.includes(b)).length - lines.filter((l) => l.includes(a)).length)[0];
  if (best && Math.random() < 0.55) return best;
  const rest = ALL.filter(ok);
  // Every word can't run out: ten tries of three words use 30 at most.
  return any(near.length ? near : rest);
}
