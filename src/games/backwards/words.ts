// The words, by how hard they are to say backwards. English only: each has a spoken clip in assets/words.
// After changing one, run scripts/words.py, which makes the clips and clips.ts.
// They suit every age, so nothing about alcohol, and none sounds like another word.

/** One beat. Three or four sounds to copy. */
const SHORT = `
moon
burger
soup
lamp
ghost
snake
milk
frog
phone
sock
window
rocket
zombie
cheese
candy
dragon
mouse
goose
smile
wolf
spoon
glove
pillow
salmon
llama
panda
yoga
sushi
mango
zebra
robot
movie
music
money
ninja
coffee
bagel
taco
honey
pasta
selfie
tiger
tuna
yellow
cookie
lasagna
turtle
koala
ramen
emoji
`;

/** Two to four beats. */
const LONG = `
banana
pajamas
tornado
vampire
dinosaur
avocado
hamburger
spaghetti
mosquito
volcano
umbrella
elephant
flamingo
astronaut
karaoke
mermaid
unicorn
burrito
pancake
sunglasses
popcorn
skeleton
toothbrush
homework
tomato
sandwich
gorilla
penguin
octopus
helicopter
trampoline
broccoli
ice cream
raccoon
wedding
grilled cheese
pineapple
snowman
magician
butterfly
motorcycle
marshmallow
kangaroo
crocodile
backpack
roller coaster
newspaper
saxophone
watermelon
basketball
`;

/** Short phrases. */
const PHRASES = `
happy birthday
good morning
I love you
see you later
where is my phone
let me sleep
you are my best friend
pizza for breakfast
I need a hug
who ate my fries
call me maybe
no way
oh my gosh
I miss my dog
are we there yet
more cheese please
nice to meet you
thank you so much
what is your name
I am so hungry
five more minutes
dance with me
we are lost
send me the photo
my mom is calling
what time is it
monkey business
have a nice day
turn the music up
I forgot my homework
you snore so loud
long time no see
cool as ice
never say never
piece of cake
this is my song
do you like me
save me a seat
is this thing on
home sweet home
I saw a ghost
once upon a time
sorry I am late
the floor is lava
wash your hands
look at the moon
all you can eat
leave me alone
I am not a robot
sleep well
`;

const list = (s: string) => s.trim().split('\n');
export const LEVELS: readonly string[][] = [SHORT, LONG, PHRASES].map(list);

/** How many turns a level lasts for each speaker, before the next one. */
const LAPS = 2;
/** As many turns as a speaker can get in one game. */
export const MAX_LAPS = 10;
/** The most words a game can use: 7 speakers and one guesser. */
export const MAX_WORDS = 7 * MAX_LAPS;

function shuffled<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** What is kept in the phone's list of things played lately. */
export const playedKey = (word: string) => `backwards/${word}`;

/**
 * The words of a game in playing order, short ones first. `recent` is newest first: words played lately come last in their level.
 * Working together, two players take turns, so they count as two speakers.
 */
export function chooseWords(speakers: number, recent: readonly string[] = []): string[] {
  const age = new Map(recent.map((k, i) => [k, recent.length - i]));
  const [short, long, phrases] = LEVELS.map((l) => shuffled(l).sort((a, b) => (age.get(playedKey(a)) ?? 0) - (age.get(playedKey(b)) ?? 0)));
  const n = speakers * LAPS;
  return [...short!.slice(0, n), ...long!.slice(0, n), ...phrases!.slice(0, speakers * MAX_LAPS - 2 * n)];
}
