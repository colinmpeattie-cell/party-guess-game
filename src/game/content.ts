// Beta question pack: 5 categories, 4 to 5 questions per round tier in each.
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

export const CATEGORIES = ['Colors', 'Food', 'Getaways', 'Pets', 'Flowers'] as const;
export type Category = (typeof CATEGORIES)[number];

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
  // ── Colors (more) ─────────────────────────────────────────
  { id: 'col-1d', category: 'Colors', tier: 1, pick: 'Your vibe color', guess: "Which color is {name}'s vibe?",
    options: [sw('#FF1744', 'Hot pink'), sw('#00C853', 'Electric green'), sw('#2962FF', 'Royal blue'), sw('#FFAB00', 'Sunshine')] },
  { id: 'col-1e', category: 'Colors', tier: 1, pick: 'Your bedsheets', guess: "Which bedsheets are {name}'s?",
    options: [sw('#FFFFFF', 'Crisp white'), sw('#37474F', 'Charcoal'), sw('#D7CCC8', 'Oatmeal'), sw('#1A237E', 'Navy')] },
  { id: 'col-2d', category: 'Colors', tier: 2, pick: 'Your nail polish', guess: 'Which nail polish would {name} pick?',
    options: [sw('#B71C1C', 'Classic red'), sw('#FCE4EC', 'Sheer pink'), sw('#212121', 'Black'), sw('#C0A16B', 'Champagne')] },
  { id: 'col-2e', category: 'Colors', tier: 2, pick: 'Your front door color', guess: "Which front door is {name}'s?",
    options: [sw('#1B5E20', 'Hunter green'), sw('#0D47A1', 'Navy'), sw('#F9A825', 'Mustard'), sw('#000000', 'Glossy black')] },
  { id: 'col-3d', category: 'Colors', tier: 3, pick: 'Your shade of pink', guess: 'Which shade of pink is {name}?',
    options: [sw('#F8BBD0', 'Blush'), sw('#FF4081', 'Bubblegum'), sw('#C2185B', 'Raspberry'), sw('#E8A0A0', 'Dusty rose')] },
  { id: 'col-3e', category: 'Colors', tier: 3, pick: 'Your shade of white', guess: 'Which white did {name} pick?',
    options: [sw('#FFFFFF', 'Pure white'), sw('#FFF8E7', 'Ivory'), sw('#F5F5F0', 'Eggshell'), sw('#EAEDED', 'Cool grey-white')] },

  // ── Food (more) ───────────────────────────────────────────
  { id: 'food-1d', category: 'Food', tier: 1, pick: 'Your comfort food', guess: "Which comfort food is {name}'s?",
    options: [em('🍜', '#E64A19', 'Ramen'), em('🧀', '#F9A825', 'Mac and cheese'), em('🍗', '#8D6E63', 'Fried chicken'), em('🍲', '#6D4C41', 'Soup')] },
  { id: 'food-1e', category: 'Food', tier: 1, pick: 'Your late-night order', guess: "What's {name}'s late-night order?",
    options: [em('🍕', '#C62828', 'Pizza'), em('🌯', '#EF6C00', 'Burrito'), em('🍩', '#EC407A', 'Donuts'), em('🥡', '#B71C1C', 'Chinese takeout')] },
  { id: 'food-2d', category: 'Food', tier: 2, pick: 'Your coffee order', guess: "What's {name}'s coffee order?",
    options: [em('☕', '#4E342E', 'Black coffee'), em('🥛', '#A1887F', 'Latte'), em('🧊', '#5D4037', 'Iced coffee'), em('🍵', '#558B2F', 'Matcha')] },
  { id: 'food-2e', category: 'Food', tier: 2, pick: 'Your burger', guess: "Which burger is {name}'s?",
    options: [em('🍔', '#6D4C41', 'Classic cheeseburger'), em('🥓', '#C62828', 'Bacon BBQ'), em('🥑', '#558B2F', 'Avocado'), em('🌱', '#2E7D32', 'Veggie')] },
  { id: 'food-3d', category: 'Food', tier: 3, pick: 'Your ice cream flavor', guess: 'Which flavor did {name} pick?',
    options: [em('🍫', '#4E342E', 'Chocolate'), em('🍓', '#E91E63', 'Strawberry'), em('🍪', '#8D6E63', 'Cookie dough'), em('🌿', '#43A047', 'Mint chip')] },
  { id: 'food-3e', category: 'Food', tier: 3, pick: 'How you like your steak', guess: 'How does {name} like their steak?',
    options: [em('🩸', '#B71C1C', 'Rare'), em('🥩', '#C62828', 'Medium rare'), em('🔥', '#8D6E63', 'Medium'), em('🪵', '#4E342E', 'Well done')] },

  // ── Getaways (more) ───────────────────────────────────────
  { id: 'trip-1d', category: 'Getaways', tier: 1, pick: 'Your dream city', guess: "Which city is {name}'s dream?",
    options: [em('🗼', '#5E35B1', 'Paris'), em('🗽', '#1565C0', 'New York'), em('🏯', '#C62828', 'Tokyo'), em('💂', '#37474F', 'London')] },
  { id: 'trip-1e', category: 'Getaways', tier: 1, pick: 'Your trip vibe', guess: "What's {name}'s trip vibe?",
    options: [em('🗺️', '#2E7D32', 'Adventure'), em('🧖', '#00897B', 'Relax'), em('🍷', '#880E4F', 'Food and wine'), em('🪩', '#6A1B9A', 'Nightlife')] },
  { id: 'trip-2d', category: 'Getaways', tier: 2, pick: 'Your mountain trip', guess: 'Which mountain trip did {name} pick?',
    options: [em('⛷️', '#1565C0', 'Ski'), em('🥾', '#2E7D32', 'Hike'), em('🛖', '#6D4C41', 'Cabin'), em('♨️', '#00838F', 'Hot springs')] },
  { id: 'trip-2e', category: 'Getaways', tier: 2, pick: 'Your road trip snack', guess: "Which road trip snack is {name}'s?",
    options: [em('🥨', '#8D6E63', 'Pretzels'), em('🍬', '#E91E63', 'Candy'), em('🥜', '#A1887F', 'Trail mix'), em('🥩', '#5D4037', 'Jerky')] },
  { id: 'trip-3d', category: 'Getaways', tier: 3, pick: 'Your hotel room view', guess: 'Which view did {name} pick?',
    options: [em('🌊', '#0277BD', 'Ocean'), em('🌃', '#283593', 'City lights'), em('🌲', '#2E7D32', 'Forest'), em('🏔️', '#546E7A', 'Mountain')] },
  { id: 'trip-3e', category: 'Getaways', tier: 3, pick: 'Your first vacation move', guess: "What's {name}'s first move on vacation?",
    options: [em('🍹', '#EC407A', 'Grab a drink'), em('🛏️', '#3949AB', 'Nap'), em('📍', '#E53935', 'Explore'), em('🏊', '#0288D1', 'Jump in the pool')] },

  // ── Pets ──────────────────────────────────────────────────
  { id: 'pet-1a', category: 'Pets', tier: 1, pick: 'Your dream pet', guess: "Which pet is {name}'s dream?",
    options: [em('🐶', '#8D6E63', 'Dog'), em('🐱', '#F9A825', 'Cat'), em('🐠', '#0288D1', 'Fish'), em('🚫', '#455A64', 'No pets')] },
  { id: 'pet-1b', category: 'Pets', tier: 1, pick: 'Your spirit animal', guess: "Which is {name}'s spirit animal?",
    options: [em('🦁', '#F57F17', 'Lion'), em('🦥', '#6D4C41', 'Sloth'), em('🦊', '#E65100', 'Fox'), em('🐬', '#0277BD', 'Dolphin')] },
  { id: 'pet-1c', category: 'Pets', tier: 1, pick: 'Your farm animal', guess: 'Which farm animal would {name} adopt?',
    options: [em('🐐', '#795548', 'Goat'), em('🐷', '#EC407A', 'Pig'), em('🐴', '#5D4037', 'Horse'), em('🐔', '#F9A825', 'Chicken')] },
  { id: 'pet-1d', category: 'Pets', tier: 1, pick: 'Your exotic pet', guess: 'Which exotic pet would {name} get?',
    options: [em('🦎', '#558B2F', 'Lizard'), em('🦜', '#E53935', 'Parrot'), em('🐍', '#33691E', 'Snake'), em('🐢', '#00796B', 'Turtle')] },
  { id: 'pet-2a', category: 'Pets', tier: 2, pick: 'Your dog size', guess: 'Which dog size is {name}?',
    options: [em('🐕‍🦺', '#A1887F', 'Tiny'), em('🐩', '#8E24AA', 'Small'), em('🐕', '#8D6E63', 'Medium'), em('🦮', '#5D4037', 'Huge')] },
  { id: 'pet-2b', category: 'Pets', tier: 2, pick: 'Your pet’s name style', guess: 'What would {name} name a pet?',
    options: [em('👨', '#1565C0', 'Human name'), em('🍪', '#8D6E63', 'Food name'), em('⭐', '#F9A825', 'Celebrity name'), em('🔤', '#455A64', 'Silly name')] },
  { id: 'pet-2c', category: 'Pets', tier: 2, pick: 'Where your pet sleeps', guess: "Where does {name}'s pet sleep?",
    options: [em('🛏️', '#3949AB', 'In my bed'), em('🧺', '#8D6E63', 'Own bed'), em('🛋️', '#6D4C41', 'Couch'), em('📦', '#A1887F', 'Wherever')] },
  { id: 'pet-2d', category: 'Pets', tier: 2, pick: 'Your cat', guess: "Which cat is {name}'s?",
    options: [em('🐈‍⬛', '#212121', 'Black cat'), em('🐈', '#EF6C00', 'Orange tabby'), em('🤍', '#B0BEC5', 'Fluffy white'), em('🦁', '#8D6E63', 'Maine coon')] },
  { id: 'pet-3a', category: 'Pets', tier: 3, pick: 'Your puppy', guess: 'Which puppy did {name} pick?',
    options: [em('🐶', '#F9A825', 'Golden retriever'), em('🐾', '#6D4C41', 'Dachshund'), em('🦴', '#455A64', 'Husky'), em('🐽', '#A1887F', 'French bulldog')] },
  { id: 'pet-3b', category: 'Pets', tier: 3, pick: 'Your pet outfit', guess: "Which outfit would {name}'s pet wear?",
    options: [em('🧥', '#C62828', 'Raincoat'), em('🎀', '#EC407A', 'Bow'), em('🧶', '#5E35B1', 'Sweater'), em('🙅', '#455A64', 'No clothes ever')] },
  { id: 'pet-3c', category: 'Pets', tier: 3, pick: 'Your pet’s toy', guess: "Which toy is {name}'s pet's favorite?",
    options: [em('🎾', '#C0CA33', 'Tennis ball'), em('🧸', '#8D6E63', 'Plush'), em('🦴', '#BCAAA4', 'Chew bone'), em('🪶', '#7E57C2', 'Feather wand')] },
  { id: 'pet-3d', category: 'Pets', tier: 3, pick: 'Your pet’s personality', guess: "What's {name}'s pet like?",
    options: [em('⚡', '#F9A825', 'Hyper'), em('😴', '#3949AB', 'Lazy'), em('👑', '#C9A227', 'Diva'), em('🤪', '#00897B', 'Goofball')] },

  // ── Flowers ───────────────────────────────────────────────
  { id: 'flw-1a', category: 'Flowers', tier: 1, pick: 'Your favorite flower', guess: "Which is {name}'s favorite flower?",
    options: [em('🌹', '#B71C1C', 'Rose'), em('🌻', '#F9A825', 'Sunflower'), em('🌷', '#EC407A', 'Tulip'), em('🌸', '#F48FB1', 'Cherry blossom')] },
  { id: 'flw-1b', category: 'Flowers', tier: 1, pick: 'Your plant', guess: "Which plant is {name}'s?",
    options: [em('🌵', '#558B2F', 'Cactus'), em('🌿', '#2E7D32', 'Fern'), em('🪴', '#33691E', 'Monstera'), em('🥀', '#5D4037', 'I kill plants')] },
  { id: 'flw-1c', category: 'Flowers', tier: 1, pick: 'Your garden', guess: "Which garden is {name}'s?",
    options: [em('🌼', '#F9A825', 'Wildflowers'), em('🍅', '#C62828', 'Veggies'), em('🪨', '#78909C', 'Zen rocks'), em('🌳', '#2E7D32', 'Big trees')] },
  { id: 'flw-1d', category: 'Flowers', tier: 1, pick: 'Flowers on a date', guess: 'Which flowers would {name} want on a date?',
    options: [em('💐', '#E91E63', 'Big bouquet'), em('🌹', '#B71C1C', 'Single rose'), em('🪴', '#558B2F', 'A plant'), em('🍫', '#4E342E', 'Chocolate instead')] },
  { id: 'flw-2a', category: 'Flowers', tier: 2, pick: 'Your rose color', guess: 'Which rose color did {name} pick?',
    options: [sw('#B71C1C', 'Red'), sw('#F8BBD0', 'Pink'), sw('#FFF8E1', 'White'), sw('#FFD54F', 'Yellow')] },
  { id: 'flw-2b', category: 'Flowers', tier: 2, pick: 'Your bouquet style', guess: "Which bouquet is {name}'s?",
    options: [em('💐', '#EC407A', 'Colorful mix'), em('🤍', '#B0BEC5', 'All white'), em('🌾', '#A1887F', 'Dried flowers'), em('🌻', '#F9A825', 'All sunflowers')] },
  { id: 'flw-2c', category: 'Flowers', tier: 2, pick: 'Your flower scent', guess: 'Which scent did {name} pick?',
    options: [em('💜', '#7E57C2', 'Lavender'), em('🌹', '#C62828', 'Rose'), em('🤍', '#CFD8DC', 'Jasmine'), em('🍊', '#EF6C00', 'Orange blossom')] },
  { id: 'flw-2d', category: 'Flowers', tier: 2, pick: 'Your houseplant spot', guess: "Where are {name}'s plants?",
    options: [em('🪟', '#0288D1', 'Windowsill'), em('🛁', '#00838F', 'Bathroom'), em('🏡', '#558B2F', 'Balcony'), em('🚫', '#455A64', 'No plants')] },
  { id: 'flw-3a', category: 'Flowers', tier: 3, pick: 'Your tulip', guess: 'Which tulip did {name} pick?',
    options: [sw('#D50000', 'Red tulip'), sw('#AA00FF', 'Purple tulip'), sw('#FFD600', 'Yellow tulip'), sw('#FF80AB', 'Pink tulip')] },
  { id: 'flw-3b', category: 'Flowers', tier: 3, pick: 'Your wedding flower', guess: 'Which wedding flower would {name} pick?',
    options: [em('🌸', '#F48FB1', 'Peony'), em('🤍', '#ECEFF1', 'Calla lily'), em('🌹', '#C62828', 'Garden rose'), em('💠', '#5C6BC0', 'Hydrangea')] },
  { id: 'flw-3c', category: 'Flowers', tier: 3, pick: 'Your sunflower', guess: 'Which sunflower is {name}?',
    options: [em('🌻', '#F9A825', 'Classic giant'), em('🌼', '#FFB300', 'Mini'), em('🧡', '#E65100', 'Red sunset'), em('🍋', '#FFF176', 'Lemon pale')] },
  { id: 'flw-3d', category: 'Flowers', tier: 3, pick: 'Your lily', guess: 'Which lily did {name} pick?',
    options: [em('🤍', '#F5F5F5', 'White lily'), em('🧡', '#FB8C00', 'Tiger lily'), em('💗', '#EC407A', 'Stargazer'), em('🪷', '#F8BBD0', 'Lotus')] },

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

/**
 * 8 questions per tier, round 1 first. Prefers the chosen categories and
 * questions this phone hasn't used recently; tops up from other categories
 * if the chosen ones run short.
 */
export function pickGameQuestions(categories: readonly string[] = CATEGORIES, recent: readonly string[] = [], perRound = 8): string[] {
  const chosen = new Set(categories.length ? categories : CATEGORIES);
  const seen = new Set(recent);
  const ids: string[] = [];
  for (const tier of [1, 2, 3] as const) {
    const all = QUESTIONS.filter((q) => q.tier === tier);
    const ranked = [
      ...shuffle(all.filter((q) => chosen.has(q.category) && !seen.has(q.id))),
      ...shuffle(all.filter((q) => chosen.has(q.category) && seen.has(q.id))),
      ...shuffle(all.filter((q) => !chosen.has(q.category) && !seen.has(q.id))),
      ...shuffle(all.filter((q) => !chosen.has(q.category) && seen.has(q.id))),
    ];
    if (ranked.length < perRound) throw new Error(`Need ${perRound} tier ${tier} questions`);
    ids.push(...ranked.slice(0, perRound).map((q) => q.id));
  }
  return ids;
}

/** How many questions per round the chosen categories can fill on their own. */
export function questionsAvailable(categories: readonly string[]): number {
  const chosen = new Set(categories);
  return Math.min(...([1, 2, 3] as const).map((t) => QUESTIONS.filter((q) => q.tier === t && chosen.has(q.category)).length));
}

export function guessText(q: Question, name: string): string {
  return q.guess.replace('{name}', name);
}
