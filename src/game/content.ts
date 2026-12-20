// Beta question pack: 3 categories, 3 questions per round tier in each.
// Options are placeholders (color swatches and emoji cards) until the final
// Higgsfield image style is picked. Each question has exactly 4 options,
// shown numbered 1 to 4.

export type OptionArt =
  | { kind: 'swatch'; color: string; label: string }
  | { kind: 'emoji'; emoji: string; bg: string; label: string };

export interface Question {
  id: string;
  category: string;
  tier: 1 | 2 | 3;
  /** What the driver sees in the selection phase. */
  pick: string;
  /** What guessers see. `{name}` is the driver's name. */
  guess: string;
  options: [OptionArt, OptionArt, OptionArt, OptionArt];
}

const sw = (color: string, label: string): OptionArt => ({ kind: 'swatch', color, label });
const em = (emoji: string, bg: string, label: string): OptionArt => ({ kind: 'emoji', emoji, bg, label });

export const CATEGORIES = ['Colors', 'Food', 'Getaways'] as const;

export const QUESTIONS: Question[] = [
  // ── Colors ────────────────────────────────────────────────
  { id: 'col-1a', category: 'Colors', tier: 1, pick: 'Your favorite color', guess: "Which is {name}'s favorite color?",
    options: [sw('#E53935', 'Red'), sw('#1E63D6', 'Blue'), sw('#FB8C00', 'Orange'), sw('#FDD835', 'Yellow')] },
  { id: 'col-1b', category: 'Colors', tier: 1, pick: 'The color you wear most', guess: 'Which color does {name} wear most?',
    options: [sw('#111111', 'Black'), sw('#F5F5F5', 'White'), sw('#2E7D32', 'Green'), sw('#8E24AA', 'Purple')] },
  { id: 'col-1c', category: 'Colors', tier: 1, pick: 'Your bedroom wall color', guess: "Which wall color would {name} pick?",
    options: [sw('#ECE3D0', 'Cream'), sw('#3B4A5A', 'Slate'), sw('#9DBF9E', 'Sage'), sw('#C0392B', 'Brick')] },
  { id: 'col-2a', category: 'Colors', tier: 2, pick: 'Your car paint', guess: 'Which car paint did {name} pick?',
    options: [sw('#C0C0C0', 'Silver'), sw('#0B1F4B', 'Midnight'), sw('#B71C1C', 'Candy red'), sw('#F2F2EE', 'Pearl')] },
  { id: 'col-2b', category: 'Colors', tier: 2, pick: 'Your phone case', guess: "Which phone case is {name}'s?",
    options: [sw('#000000', 'Matte black'), sw('#F48FB1', 'Pink'), sw('#00BFA5', 'Teal'), sw('#C9A227', 'Gold')] },
  { id: 'col-2c', category: 'Colors', tier: 2, pick: 'Your sneaker color', guess: 'Which sneaker color did {name} pick?',
    options: [sw('#FFFFFF', 'All white'), sw('#212121', 'All black'), sw('#D84315', 'Rust'), sw('#5C6BC0', 'Indigo')] },
  { id: 'col-3a', category: 'Colors', tier: 3, pick: 'Your shade of blue', guess: 'Which shade of blue is {name}?',
    options: [sw('#0A1F44', 'Navy'), sw('#00897B', 'Teal'), sw('#81D4FA', 'Sky'), sw('#0047AB', 'Cobalt')] },
  { id: 'col-3b', category: 'Colors', tier: 3, pick: 'Your shade of red', guess: 'Which shade of red is {name}?',
    options: [sw('#7B1E2B', 'Burgundy'), sw('#FF3B30', 'Cherry'), sw('#E2725B', 'Terracotta'), sw('#FF6F61', 'Coral')] },
  { id: 'col-3c', category: 'Colors', tier: 3, pick: 'Your shade of green', guess: 'Which shade of green is {name}?',
    options: [sw('#1B5E20', 'Forest'), sw('#A5D610', 'Lime'), sw('#7FA37A', 'Sage'), sw('#00A86B', 'Jade')] },

  // ── Food ─────────────────────────────────────────────────
  { id: 'food-1a', category: 'Food', tier: 1, pick: 'Your go-to cuisine', guess: 'Which cuisine did {name} pick?',
    options: [em('🍝', '#B23A48', 'Italian'), em('🌮', '#E07A1F', 'Mexican'), em('🍣', '#1F6F8B', 'Japanese'), em('🍔', '#6B4226', 'Burgers')] },
  { id: 'food-1b', category: 'Food', tier: 1, pick: 'Your breakfast', guess: 'Which breakfast is {name}?',
    options: [em('🥞', '#C77D2E', 'Pancakes'), em('🍳', '#E0A800', 'Eggs'), em('🥣', '#4F7CAC', 'Cereal'), em('☕', '#5D4037', 'Just coffee')] },
  { id: 'food-1c', category: 'Food', tier: 1, pick: 'Your snack', guess: "Which snack is {name}'s?",
    options: [em('🍟', '#D32F2F', 'Fries'), em('🍫', '#5D4037', 'Chocolate'), em('🍿', '#F9A825', 'Popcorn'), em('🍎', '#388E3C', 'Fruit')] },
  { id: 'food-2a', category: 'Food', tier: 2, pick: 'Your pizza style', guess: 'Which pizza style did {name} pick?',
    options: [em('🍕', '#C62828', 'New York'), em('🥧', '#8D6E63', 'Deep dish'), em('🔥', '#E65100', 'Neapolitan'), em('🟥', '#AD1457', 'Detroit')] },
  { id: 'food-2b', category: 'Food', tier: 2, pick: 'Your dessert', guess: 'Which dessert did {name} pick?',
    options: [em('🍦', '#F06292', 'Ice cream'), em('🍰', '#BA68C8', 'Cake'), em('🍪', '#8D6E63', 'Cookies'), em('🥧', '#E0A800', 'Pie')] },
  { id: 'food-2c', category: 'Food', tier: 2, pick: 'Your drink order', guess: "Which drink is {name}'s order?",
    options: [em('🧋', '#8D6E63', 'Boba'), em('🍹', '#EC407A', 'Cocktail'), em('🍺', '#F9A825', 'Beer'), em('🥤', '#E53935', 'Soda')] },
  { id: 'food-3a', category: 'Food', tier: 3, pick: 'Your pizza topping combo', guess: "Which pizza is {name}'s?",
    options: [em('🍍', '#F9A825', 'Ham & pineapple'), em('🌶️', '#C62828', 'Pepperoni & hot honey'), em('🍄', '#6D4C41', 'Mushroom & truffle'), em('🌿', '#2E7D32', 'Margherita')] },
  { id: 'food-3b', category: 'Food', tier: 3, pick: 'Your sushi roll', guess: 'Which roll did {name} pick?',
    options: [em('🥑', '#558B2F', 'California'), em('🌶️', '#D84315', 'Spicy tuna'), em('🐉', '#00695C', 'Dragon'), em('🍤', '#EF6C00', 'Shrimp tempura')] },
  { id: 'food-3c', category: 'Food', tier: 3, pick: 'Your taco', guess: 'Which taco did {name} pick?',
    options: [em('🥩', '#6D4C41', 'Carne asada'), em('🐟', '#0277BD', 'Fish'), em('🐷', '#AD1457', 'Al pastor'), em('🥬', '#2E7D32', 'Veggie')] },

  // ── Getaways ─────────────────────────────────────────────
  { id: 'trip-1a', category: 'Getaways', tier: 1, pick: 'Your dream trip', guess: 'Which trip did {name} pick?',
    options: [em('🏖️', '#0288D1', 'Beach'), em('🏙️', '#455A64', 'City'), em('🏔️', '#2E7D32', 'Mountains'), em('🛳️', '#1565C0', 'Cruise')] },
  { id: 'trip-1b', category: 'Getaways', tier: 1, pick: 'Your perfect Saturday', guess: "Which Saturday is {name}'s?",
    options: [em('🎉', '#8E24AA', 'Party'), em('🛋️', '#6D4C41', 'Couch'), em('🥾', '#2E7D32', 'Outdoors'), em('🥂', '#D81B60', 'Brunch')] },
  { id: 'trip-1c', category: 'Getaways', tier: 1, pick: 'How you travel', guess: 'How does {name} like to travel?',
    options: [em('✈️', '#1565C0', 'Fly'), em('🚗', '#C62828', 'Road trip'), em('🚆', '#00695C', 'Train'), em('🏍️', '#424242', 'Motorbike')] },
  { id: 'trip-2a', category: 'Getaways', tier: 2, pick: 'Your beach', guess: 'Which beach did {name} pick?',
    options: [em('🌺', '#00897B', 'Hawaii'), em('🌵', '#F57C00', 'Cancun'), em('🛕', '#558B2F', 'Bali'), em('🏛️', '#1E88E5', 'Greece')] },
  { id: 'trip-2b', category: 'Getaways', tier: 2, pick: 'Where you stay', guess: 'Where would {name} stay?',
    options: [em('🏨', '#5E35B1', 'Fancy hotel'), em('🏡', '#6D4C41', 'Cozy rental'), em('⛺', '#2E7D32', 'Camping'), em('🛏️', '#00838F', 'Hostel')] },
  { id: 'trip-2c', category: 'Getaways', tier: 2, pick: 'Your vacation day', guess: "Which vacation day is {name}'s?",
    options: [em('🤿', '#0277BD', 'Snorkel'), em('🛍️', '#D81B60', 'Shopping'), em('🏛️', '#8D6E63', 'Museums'), em('😴', '#3949AB', 'Nap by the pool')] },
  { id: 'trip-3a', category: 'Getaways', tier: 3, pick: 'Your hotel pool', guess: 'Which pool did {name} pick?',
    options: [em('🌴', '#00897B', 'Jungle lagoon'), em('🌆', '#283593', 'Rooftop'), em('🌊', '#0288D1', 'Infinity edge'), em('🧊', '#4DD0E1', 'Ice plunge')] },
  { id: 'trip-3b', category: 'Getaways', tier: 3, pick: 'Your souvenir', guess: 'Which souvenir did {name} bring home?',
    options: [em('🧲', '#E53935', 'Fridge magnet'), em('👕', '#1E88E5', 'T-shirt'), em('🐚', '#F48FB1', 'Seashell'), em('📸', '#424242', 'Just photos')] },
  { id: 'trip-3c', category: 'Getaways', tier: 3, pick: 'Your airplane seat', guess: 'Which seat does {name} grab?',
    options: [em('🪟', '#1565C0', 'Window'), em('🚶', '#6D4C41', 'Aisle'), em('🦵', '#2E7D32', 'Exit row'), em('🥂', '#C9A227', 'First class')] },
];

const byId = new Map(QUESTIONS.map((q) => [q.id, q]));

export function getQuestion(id: string): Question {
  const q = byId.get(id);
  if (!q) throw new Error(`Unknown question ${id}`);
  return q;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 8 random questions per tier, round 1 first. */
export function pickGameQuestions(perRound = 8): string[] {
  const ids: string[] = [];
  for (const tier of [1, 2, 3] as const) {
    const pool = shuffle(QUESTIONS.filter((q) => q.tier === tier));
    if (pool.length < perRound) throw new Error(`Need ${perRound} tier ${tier} questions`);
    ids.push(...pool.slice(0, perRound).map((q) => q.id));
  }
  return ids;
}

export function guessText(q: Question, name: string): string {
  return q.guess.replace('{name}', name);
}
