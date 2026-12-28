// 99 more categories, written in a compact form. Pictures: assets/options/<id>/<item>.webp.
//
// A block is "@id|Name|pack|row|kind|cover", a line with its 12 answers ("id=Label; ..."),
// then questions as "what the player sees || what the others see", easiest first.
// Blocks with a kind have 6 questions of their own and borrow 6 from that kind's shared
// questions at the end of the text ("#food"). The other languages follow the same order
// (src/i18n/more.*.ts), so add new answers and questions in the same place everywhere.
import type { Deck, Prompt } from './decks.ts';

export interface Block {
  head: string[];
  answers: string[];
  asks: [pick: string, guess: string][];
}

export function readBlocks(text: string): { decks: Block[]; shared: Record<string, Block['asks']> } {
  const ask = (line: string) => line.split(' || ') as [string, string];
  const [body, ...rest] = text.trim().split('\n#');
  const decks = body!.slice(1).split('\n@').map((b) => {
    const [head, answers, ...asks] = b.split('\n');
    return { head: head!.split('|'), answers: answers!.split('; '), asks: asks.map(ask) };
  });
  const shared = Object.fromEntries(
    rest.map((b) => {
      const [kind, ...asks] = b.split('\n');
      return [kind!, asks.map(ask)];
    }),
  );
  return { decks, shared };
}

const TEXT = `
@sushi|Sushi|foodie|food||rainbow
salmon=Salmon nigiri; spicytuna=Spicy tuna roll; california=California roll; dragon=Dragon roll; rainbow=Rainbow roll; tempura=Shrimp tempura roll; unagi=Eel nigiri; sashimi=Sashimi platter; handroll=Hand roll; tamago=Egg nigiri; philly=Salmon and cream cheese roll; edamame=Just edamame
Your go-to sushi order || What does {name} always order at sushi?
The piece you eat first || Which piece does {name} eat first?
The one you could eat every day || Which one could {name} eat every day?
What you grab off the conveyor belt || What does {name} grab off the conveyor belt?
The last piece you would fight over || Which last piece would {name} fight for?
What you order to impress a date || What does {name} order to impress a date?
What you would teach a beginner to try || What would {name} make a beginner try?
The one you would order twenty of || Which one would {name} order twenty of?
The sushi that matches your personality || Which sushi is {name}?
The one you pretend to like || Which one does {name} only pretend to like?
The one you would trust from a gas station || Which one would {name} trust from a gas station?
Your last sushi on Earth || What is {name}'s last sushi on Earth?
@burgers|Burgers|free|food||smash
smash=Smash burger; baconcheese=Bacon cheeseburger; mushroomswiss=Mushroom Swiss; bbqonion=BBQ and onion rings; veggieb=Veggie burger; chickenb=Crispy chicken burger; bluecheese=Blue cheese burger; hawaiianb=Teriyaki pineapple; spicyb=Jalapeño burger; pattymelt=Patty melt; eggb=Fried egg burger; plainb=Plain and simple
Your perfect burger || What is {name}'s perfect burger?
The burger you order at a new place || Which burger does {name} order at a new place?
What you make at a cookout || Which burger does {name} make at a cookout?
Your order when you are starving || What does {name} order when starving?
The one you would eat without napkins || Which one would {name} eat without napkins?
The burger you would put your name on || Which burger would be called The {name}?
The one you would order on a first date || Which burger would {name} order on a first date?
The one you regret, but only after || Which burger does {name} regret afterwards?
The burger that is basically you || Which burger is basically {name}?
The one you would drive two hours for || Which burger would {name} drive two hours for?
The one you would never let a friend order || Which burger would {name} stop you from ordering?
The burger you would eat at midnight, standing up || Which burger does {name} eat at midnight, standing up?
@icecream|Ice cream flavors|free|sweets||strawberryic
vanillabean=Vanilla bean; chocolateic=Double chocolate; strawberryic=Strawberry; mintchip=Mint chocolate chip; cookiedough=Cookie dough; cookiescream=Cookies and cream; pistachio=Pistachio; saltedcaramel=Salted caramel; coffeeic=Coffee; rockyroad=Rocky road; mangosorbet=Mango sorbet; cottoncandy=Cotton candy
Your favorite flavor || What is {name}'s favorite flavor?
What you order at a new ice cream shop || What does {name} order at a new ice cream shop?
The tub in your freezer || Which tub is in {name}'s freezer?
The flavor you loved as a kid || Which flavor did {name} love as a kid?
The flavor you eat straight from the tub || Which flavor does {name} eat straight from the tub?
What you want after a breakup || Which flavor does {name} need after a breakup?
The flavor you would share with a date || Which flavor would {name} share with a date?
The flavor you would never steal a bite of || Which flavor is safe from {name}?
The flavor that is your personality || Which flavor is {name}'s personality?
The flavor you judge people for || Which flavor does {name} judge people for?
The one you would eat for a whole year || Which flavor could {name} eat for a whole year?
Your guilty midnight scoop || What is {name}'s midnight scoop?
@candy|Candy|sweets|sweets||lollipop
gummybears=Gummy bears; sourworms=Sour worms; milkchoc=Milk chocolate bar; darkchoc=Dark chocolate; pbcups=Peanut butter cups; lollipop=Lollipop; licorice=Red licorice; jellybeans=Jelly beans; caramels=Soft caramels; cottoncandyc=Cotton candy; candycorn=Candy corn; marshmallow=Toasted marshmallow
Your favorite candy || What is {name}'s favorite candy?
What you buy at the gas station || Which candy does {name} buy at the gas station?
The first one gone from your Halloween bag || Which candy did {name} eat first on Halloween?
What you sneak into the movies || Which candy does {name} sneak into the movies?
The candy hidden in your desk || Which candy is hidden in {name}'s desk?
What you would trade anything for || Which candy would {name} trade anything for?
The candy that could buy your forgiveness || Which candy would make {name} forgive you?
The one you finish in one sitting || Which one does {name} finish in one sitting?
The candy that matches your mood in the morning || Which candy is {name} in the morning?
The candy you would ban || Which candy would {name} ban?
The candy you would be buried with || Which candy would {name} be buried with?
The one that describes your love life || Which candy is {name}'s love life?
@donuts|Donuts|sweets|sweets||pinkfrost
glazed=Classic glazed; chocsprinkle=Chocolate with sprinkles; pinkfrost=Pink frosted; bostoncream=Boston cream; jelly=Jelly filled; mapleb=Maple bacon; applefritter=Apple fritter; cinnsugar=Cinnamon sugar; oldfash=Old-fashioned; powdered=Powdered minis; cruller=French cruller; donutholes=Donut holes
The donut you grab first from the box || Which donut does {name} grab first?
Your order at the donut shop || What does {name} order at the donut shop?
The donut you bring to work || Which donut does {name} bring to work?
The one that goes with your coffee || Which donut goes with {name}'s coffee?
The donut you would hide from your family || Which donut does {name} hide from the family?
The one you would lick so nobody takes it || Which donut would {name} lick to keep?
The one you eat in the car || Which donut never makes it out of {name}'s car?
The one you would wait an hour in line for || Which donut would {name} wait an hour for?
The donut with your personality || Which donut has {name}'s personality?
The last donut you would ever pick || Which donut would {name} leave in the box?
The donut you would propose with || Which donut would {name} propose with?
The one you would eat ten of on a dare || Which donut would {name} eat ten of on a dare?
@snacks|Snacks|free|sweets||pretzels
popcornsn=Buttered popcorn; chipsalsa=Chips and salsa; stringcheese=String cheese; trailmix=Trail mix; pretzels=Soft pretzel; hummus=Hummus and pita; beefjerky=Beef jerky; applepb=Apple and peanut butter; granolabar=Granola bar; crackers=Cheese crackers; pickles=Pickles; coldpizza=Cold leftover pizza
Your favorite snack || What is {name}'s favorite snack?
What you eat while watching TV || What does {name} eat while watching TV?
Your afternoon slump snack || What is {name}'s afternoon snack?
What is always in your kitchen || Which snack is always in {name}'s kitchen?
What you eat at 2 in the morning || What does {name} eat at 2 in the morning?
The snack you never share || Which snack does {name} never share?
What you eat while deciding what to eat || What does {name} eat while deciding what to eat?
The snack you would bring to a deserted island || Which snack would {name} bring to a deserted island?
The snack that sums you up || Which snack sums up {name}?
Your emotional support snack || What is {name}'s emotional support snack?
What someone could bribe you with || Which snack could you bribe {name} with?
The snack you would marry || Which snack would {name} marry?
@sneakers|Sneakers|style|style||hightops
whitelow=Clean white low tops; chunky=Chunky dad shoes; hightops=Red high tops; canvas=Beat-up canvas; runners=Neon runners; slipons=Slip-ons; trailshoe=Trail runners; platform=Platform sneakers; velcro=Velcro straps; goldshoe=Gold statement pair; gumsole=Suede with gum sole; lightup=Light-up shoes
The pair you wear every day || Which pair does {name} wear every day?
The sneakers you would buy today || Which sneakers would {name} buy today?
What you wear to the airport || Which pair does {name} wear to the airport?
The pair you had in middle school || Which pair did {name} have in middle school?
The pair you would cry over if they got dirty || Which pair would {name} cry over?
What you would wear to a wedding if you could || Which sneakers would {name} wear to a wedding?
The pair you notice first on someone else || Which pair does {name} notice first on someone?
The pair you keep in the box || Which pair does {name} keep in the box?
The sneakers that walk like you || Which sneakers are {name} in shoe form?
The pair you would run from the police in || Which pair would {name} run from the police in?
The pair you would never be seen in || Which pair would {name} never be seen in?
The pair in your museum exhibit || Which pair is in the {name} museum?
@nails|Nails|style|style||redn
french=French tips; redn=Classic red; chrome=Chrome; almondnude=Nude almond; longacryl=Extra long acrylics; blackmatte=Matte black; floralnail=Tiny flowers; glitter=Full glitter; barenail=Bare and natural; rainbown=A color on each finger; animalprint=Leopard print; bitten=Bitten to nothing
Your nails right now, roughly || What do {name}'s nails look like right now?
What you would ask for at the salon || What would {name} ask for at the salon?
Your vacation nails || Which nails does {name} get for vacation?
The nails you like on other people || Which nails does {name} like on other people?
Your nails for a big date || Which nails would {name} get for a big date?
What you would wear to a job interview || Which nails would {name} wear to a job interview?
Your nails on your wedding day || Which nails does {name} have on their wedding day?
What you would get if a friend picked || What would friends pick for {name}?
The nails of your alter ego || Which nails does {name}'s alter ego have?
What you would get for 100 dollars on a dare || Which nails would {name} get on a dare?
The nails that say do not text me || Which nails does {name} wear when they are over it?
The nails you would have as a villain || Which nails would {name} have as a villain?
@hair|Hairstyles|style|style||pinkhair
messybun=Messy bun; beachwaves=Beach waves; buzzcut=Buzz cut; curlyfro=Big natural curls; boxbraids=Box braids; bob=Sharp bob; mullet=Mullet; pinkhair=Bright pink; slickback=Slicked back; fade=Clean fade; manbun=Man bun; spacebuns=Space buns
Your hair on a normal day || What is {name}'s hair like on a normal day?
The hairstyle you find most attractive || Which hairstyle does {name} find most attractive?
Your hair in your best photo || What is {name}'s hair like in their best photo?
Your lazy day hair || What is {name}'s lazy day hair?
The cut you almost got || Which haircut did {name} almost get?
Your breakup haircut || What is {name}'s breakup haircut?
The hair you wish you woke up with || Which hair does {name} wish they woke up with?
What you would let a friend do to your hair || Which hairstyle would {name} let you give them?
The hair that shows your true self || Which hair is the real {name}?
Your hair in ten years || What will {name}'s hair be in ten years?
What you would do for a million dollars, last || Which hairstyle would {name} refuse even for a million dollars?
Your hair in the movie about your life || What is {name}'s hair like in the movie about them?
@tattoos|Tattoos|style|style||roset
fineline=Tiny fine line; fullsleeve=Full sleeve; roset=Traditional rose; namet=Someone's name; butterfly=Butterfly; skullt=Skull; wave=Little wave; dragont=Huge dragon; matching=Matching tattoos; geometric=Geometric; petportrait=Your pet's face; notattoo=No tattoo, ever
The tattoo you would get today || Which tattoo would {name} get today?
The tattoo you like on others || Which tattoo does {name} like on others?
What you would have picked at 18 || Which tattoo would {name} have picked at 18?
The one your mom could live with || Which tattoo could {name}'s mom live with?
The tattoo you would regret in a week || Which tattoo would {name} regret in a week?
What you would get with your best friend || What would {name} get with a best friend?
What you would get in Vegas at 3 in the morning || Which tattoo would {name} get in Vegas at 3 in the morning?
The tattoo you would hide from your boss || Which tattoo would {name} hide from the boss?
The tattoo that tells your life story || Which tattoo tells {name}'s life story?
What you would get for love || Which tattoo would {name} get for love?
The one that would make you laugh at 80 || Which tattoo makes 80-year-old {name} laugh?
What you would let a stranger pick || What would a stranger pick for {name}?
@seacreatures|Sea creatures|wild|wild||seaturtle
dolphin=Dolphin; octopus=Octopus; seaturtle=Sea turtle; greatwhite=Great white shark; seahorse=Seahorse; jellyfish=Jellyfish; orca=Orca; clownfish=Clownfish; otter=Sea otter; manta=Manta ray; pufferfish=Pufferfish; crab=Crab
Your favorite sea creature || What is {name}'s favorite sea creature?
The one you want to swim with || Which one does {name} want to swim with?
The one you stare at in the aquarium || Which one does {name} stare at in the aquarium?
The one you would be scared to meet || Which one scares {name} the most?
The one you would adopt || Which one would {name} adopt?
Your underwater best friend || Who is {name}'s underwater best friend?
The one you would trust with a secret || Which one would {name} trust with a secret?
The one you would ride to work || Which one would {name} ride to work?
The sea creature you are most like || Which sea creature is {name}?
You when someone touches your food || Which one is {name} when someone touches their food?
You at a party || Which one is {name} at a party?
You before coffee || Which one is {name} before coffee?
@safari|Safari animals|wild|wild||lion
lion=Lion; elephant=Elephant; giraffe=Giraffe; zebra=Zebra; cheetah=Cheetah; hippo=Hippo; rhino=Rhino; meerkat=Meerkat; hyena=Hyena; leopard=Leopard; warthog=Warthog; gorilla=Gorilla
Your favorite safari animal || What is {name}'s favorite safari animal?
The one you most want to see for real || Which one does {name} most want to see for real?
The one you had as a stuffed toy || Which one was {name}'s stuffed toy?
The one you would take a selfie with || Which one would {name} take a selfie with?
The one you would raise from a baby || Which one would {name} raise from a baby?
Your bodyguard || Which one is {name}'s bodyguard?
The one you would race || Which one would {name} race?
The one that would eat you first || Which one would eat {name} first?
Your spirit animal || What is {name}'s spirit animal?
You when you are hungry || Which one is {name} when hungry?
You at the gym || Which one is {name} at the gym?
You in a group chat || Which one is {name} in the group chat?
@mythical|Mythical creatures|wild|wild||phoenix
dragonm=Dragon; unicorn=Unicorn; phoenix=Phoenix; mermaid=Mermaid; bigfoot=Bigfoot; kraken=Kraken; pegasus=Pegasus; werewolf=Werewolf; fairy=Fairy; yeti=Yeti; griffin=Griffin; ghost=Ghost
Your favorite mythical creature || What is {name}'s favorite mythical creature?
The one you wish was real || Which one does {name} wish was real?
The one you believed in as a kid || Which one did {name} believe in as a kid?
The one you would dress up as || Which one would {name} dress up as?
The one you would have as a pet || Which one would {name} have as a pet?
Your roommate for a year || Which one would {name} live with for a year?
The one you would go on a date with || Which one would {name} go on a date with?
The one you would call in a fight || Which one would {name} call in a fight?
The creature you secretly are || Which creature is {name}, secretly?
You when you are mad || Which one is {name} when mad?
The one you still kind of believe in || Which one does {name} still kind of believe in?
The one that would find you annoying || Which one would find {name} annoying?
@birds|Birds|wild|wild||parrot
owl=Owl; flamingo=Flamingo; parrot=Parrot; penguin=Penguin; eagle=Bald eagle; peacock=Peacock; hummingbird=Hummingbird; toucan=Toucan; pigeon=City pigeon; duck=Duck; seagull=Seagull; chicken=Chicken
Your favorite bird || What is {name}'s favorite bird?
The bird you would keep at home || Which bird would {name} keep at home?
The bird you would love to see today || Which bird would {name} love to see today?
The bird you would wear on a shirt || Which bird would {name} wear on a shirt?
The bird you would send with a message || Which bird would {name} send with a message?
Your wingman || Which bird is {name}'s wingman?
The bird that would steal your lunch || Which bird would steal {name}'s lunch?
The bird you would be for a day || Which bird would {name} be for a day?
The bird that walks like you || Which bird walks like {name}?
You on the dance floor || Which bird is {name} on the dance floor?
You when you wake up || Which bird is {name} when waking up?
The bird that gossips like you || Which bird gossips like {name}?
@rides|Theme park rides|free|out||ferris
coaster=Giant roller coaster; ferris=Ferris wheel; carousel=Carousel; bumper=Bumper cars; logflume=Log flume; droptower=Drop tower; haunted=Haunted house; swings=Flying swings; teacups=Spinning teacups; woodencoaster=Wooden coaster; gokarts=Go-karts; foodstand=Just the snacks
The ride you run to first || Which ride does {name} run to first?
Your favorite ride || What is {name}'s favorite ride?
The ride you loved as a kid || Which ride did {name} love as a kid?
The ride you would do twice in a row || Which ride would {name} do twice in a row?
The ride you would take a date on || Which ride would {name} take a date on?
The ride you wait for everyone else to finish || Which ride does {name} sit out?
The ride where you scream the loudest || Where does {name} scream the loudest?
The ride you would wait two hours for || Which ride would {name} wait two hours for?
The ride that is like dating you || Which ride is like dating {name}?
The ride that describes your week || Which ride describes {name}'s week?
The ride that would make you throw up || Which ride would make {name} throw up?
Where you would propose || Where would {name} propose?
@jobs|Dream job|free|know||astronaut
astronaut=Astronaut; chef=Chef; popstar=Pop star; veterinarian=Vet; pilot=Pilot; teacher=Teacher; gamer=Pro gamer; firefighter=Firefighter; doctor=Surgeon; farmer=Farmer; director=Movie director; beachbum=Surf shack owner
Your dream job || What is {name}'s dream job?
What you wanted to be at age 8 || What did {name} want to be at age 8?
The job you would try for a day || Which job would {name} try for a day?
The job your parents wish you had || Which job do {name}'s parents wish they had?
The job you would be fired from fastest || Which job would {name} be fired from fastest?
The job you would do for free || Which job would {name} do for free?
The job you would lie about at a reunion || Which job would {name} claim at a reunion?
The job you find most attractive || Which job does {name} find most attractive?
Your job in another life || What was {name}'s job in another life?
The job you would be weirdly good at || Which job would {name} be weirdly good at?
Your job in the apocalypse || What is {name}'s job in the apocalypse?
The job you would quit everything for || Which job would {name} quit everything for?
@boardgames|Game night|free|chill||darts
chess=Chess; cards=Card games; wordtiles=Word game with tiles; trivia=Trivia; charades=Charades; blocktower=Wobbly block tower; puzzle=Giant puzzle; dominoes=Dominoes; darts=Darts; checkers=Checkers; drawing=Drawing game; dicegame=Dice games
Your favorite thing at game night || What does {name} always want to play?
The game you win the most || Which game does {name} win the most?
What you play with family || What does {name} play with family?
The one you would skip || Which one would {name} skip?
The game you get way too competitive in || Where does {name} get way too competitive?
The one where you would flip the table || Which game makes {name} flip the table?
The one you cheat at || Which game does {name} cheat at?
Your couple's game || Which one does {name} play on a date?
The game that works like your brain || Which game works like {name}'s brain?
The game you would bet your rent on || Which game would {name} bet the rent on?
The game you explain worst || Which game does {name} explain worst?
The game that would end your relationship || Which game would end {name}'s relationship?
@videogames|Video games|chill|chill||fighting
shooter=First-person shooter; racing=Racing game; farming=Cozy farming game; platformer=Retro classic; sportsgame=Sports game; battle=Battle royale; puzzlegame=Puzzle game; rpg=Fantasy adventure; fighting=Fighting game; dancegame=Dance game; horror=Horror game; building=Block building
The kind of game you play most || What does {name} play most?
Your childhood game || What did {name} play as a kid?
What you play on your phone || What does {name} play to kill time?
What you would play with a friend || What does {name} pick to play with a friend?
The game you lose sleep over || Which game does {name} lose sleep over?
The one you yell at || Which game makes {name} yell?
The one you say you are bad at, and are || Which game is {name} truly bad at?
The one you would play on a first date || Which one would {name} play on a first date?
The game you would live in || Which game would {name} live in?
The one you would survive the shortest in || In which game would {name} last the shortest?
The game that is your daily life || Which game is {name}'s daily life?
The one you would go pro in || Which game would {name} go pro in?
@guilty|Guilty pleasures|free|know||scrolling
realitytv=Trashy reality TV; onlineshop=Online shopping at midnight; napping=Three-hour naps; scrolling=Scrolling in bed; drivethru=Secret drive-through; showersing=Singing in the shower; gossip=Gossip; canceling=Canceling plans; stalking=Looking up an ex; longbath=Hour-long baths; cheesymusic=Cheesy old hits; icingtub=Frosting from the tub
Your biggest guilty pleasure || What is {name}'s biggest guilty pleasure?
What you do when nobody is home || What does {name} do when nobody is home?
What you did this week || Which one did {name} do this week?
What you do after a long day || What does {name} do after a long day?
The one you would never admit at dinner || Which one would {name} never admit at dinner?
The one your partner caught you doing || Which one would {name} get caught doing?
The one you could not give up for a month || What could {name} not give up for a month?
The one that costs you the most money || Which one costs {name} the most money?
The one you are not even sorry about || Which one is {name} not even sorry about?
The one you judge others for, then do || What does {name} judge others for, then do?
What would be in your secret documentary || What is in the secret documentary about {name}?
Your Olympic event || Which one is {name}'s Olympic event?
@workout|Workout|chill|chill||boxing
runningw=Morning run; weights=Lifting weights; yoga=Yoga; spin=Spin class; swimw=Swimming laps; boxing=Boxing; hike=Long hike; pilates=Pilates; dancew=Dance class; climbingw=Climbing gym; walk=Just a walk; couchw=Thinking about it
Your kind of workout || What is {name}'s kind of workout?
What you would do with a friend || Which workout would {name} do with a friend?
Your New Year's resolution || Which one is {name}'s New Year's resolution?
What you did last, honestly || Which one did {name} do last?
The one you would quit after ten minutes || Which one would {name} quit after ten minutes?
The one you would do just for the outfit || Which one would {name} do just for the outfit?
The one you would do to meet someone || Which one would {name} do to meet someone?
The one that would leave you sore for a week || Which one would leave {name} sore for a week?
The workout that is your personality || Which workout is {name}'s personality?
The one you would teach || Which one would {name} teach?
The one you post about but never do || Which one does {name} post about but never do?
What you would do in a movie montage || What does {name} do in the training montage?
@pools|Pools|home|home||lagoon
infinity=Infinity pool; rooftop=Rooftop pool; lagoon=Lagoon with waterfall; lazyriver=Lazy river; kiddie=Plastic kiddie pool; indoorpool=Indoor pool; abovegr=Above-ground pool; lap=Lap pool; slidepool=Pool with a giant slide; cenote=Natural cenote; glasspool=Glass-bottom pool; beachpool=Pool with a sandy beach
Your dream pool || What is {name}'s dream pool?
The pool you want on vacation || Which pool does {name} want on vacation?
The one you would jump into today || Which one would {name} jump into today?
The pool from your childhood || Which pool is from {name}'s childhood?
The one for your birthday party || Which pool is for {name}'s birthday party?
Where you would read a book all day || Where would {name} read all day?
The pool that would get the most photos || Which pool would {name} take the most photos of?
The one you would be too scared to swim in || Which pool would scare {name}?
The pool that fits your bank account || Which pool fits {name}'s bank account?
The one you would build after winning the lottery || Which pool would {name} build after winning the lottery?
The pool that is your personality || Which pool is {name}'s personality?
Where you would push a friend in || Which pool would {name} push you into?
@toilets|Toilets|free|home||goldtoilet
goldtoilet=Solid gold toilet; smarttoilet=High-tech smart toilet; outhouse=Wooden outhouse; portapotty=Festival porta-potty; airplane=Airplane toilet; viewtoilet=Toilet with a view; pinkbath=Retro pink; jungle=Jungle bathroom; gasstation=Gas station; squat=Squat toilet; heated=Heated seat and slippers; throne=Actual throne
The toilet you want at home || Which toilet does {name} want at home?
The worst one you have used || Which is the worst one {name} has used?
The one you would take a photo of || Which one would {name} take a photo of?
The one you would never sit on || Which one would {name} never sit on?
Where you would scroll for an hour || Where would {name} scroll for an hour?
The one you would hold it for || Which one would make {name} hold it?
The one you would show off to guests || Which one would {name} show off to guests?
The one you would clean for 500 dollars || Which one would {name} clean for 500 dollars?
The toilet that matches your personality || Which toilet is {name}'s personality?
Where you do your best thinking || Where does {name} do their best thinking?
Where you would hide at a party || Where would {name} hide at a party?
The toilet in your palace || Which toilet is in {name}'s palace?
@appetizers|Appetizers|foodie|food|food|nachosl
mozzsticks=Mozzarella sticks; wings=Buffalo wings; nachosl=Loaded nachos; potatoskins=Potato skins; spinachdip=Spinach dip; calamari=Calamari; bloomonion=Fried onion blossom; bruschetta=Bruschetta; dumplings=Dumplings; sliders=Sliders; friedpickles=Fried pickles; breadbasket=The bread basket
What you order for the table || What does {name} order for the table?
What you eat before anyone else gets some || What does {name} eat before anyone else gets some?
The one that ruins your dinner || Which one ruins dinner for {name}?
What you secretly wanted as your whole meal || What does {name} secretly want as a whole meal?
The one you pretend is for sharing || Which one does {name} pretend is for sharing?
The one worth burning your mouth for || Which one would {name} burn their mouth for?
@pasta|Pasta|foodie|food|food|spagmeat
spagmeat=Spaghetti and meatballs; alfredo=Fettuccine alfredo; lasagna=Lasagna; carbonara=Carbonara; pesto=Pesto; macncheese=Mac and cheese; ravioli=Ravioli; vodka=Penne alla vodka; bolognese=Bolognese; gnocchi=Gnocchi; clams=Linguine with clams; butternoodles=Plain butter noodles
The pasta you cook best || Which pasta does {name} cook best?
What you order at an Italian place || Which pasta does {name} order at an Italian place?
What you make when the fridge is empty || What does {name} make when the fridge is empty?
The one you would wear a white shirt for || Which one would {name} risk a white shirt for?
The pasta that got you through a breakup || Which pasta gets {name} through a breakup?
The one your grandma would be proud of || Which one would make {name}'s grandma proud?
@sandwiches|Sandwiches|free|food|food|grilledcheese
grilledcheese=Grilled cheese; club=Turkey club; cheesesteak=Cheesesteak; blt=BLT; meatballsub=Meatball sub; pastrami=Pastrami on rye; banhmi=Banh mi; cuban=Cuban; pbj=PB&J; italiansub=Italian sub; chickensand=Fried chicken sandwich; tunamelt=Tuna melt
Your lunch today || What is {name} having for lunch?
What your mom packed for you || Which one did {name} get in the lunchbox?
What you make at 2 in the morning || Which one does {name} make at 2 in the morning?
The one you would open a shop for || Which one would {name} open a shop for?
The sandwich with your exact personality || Which sandwich has {name}'s exact personality?
The one you would steal from a coworker || Which one would {name} steal from the office fridge?
@steak|Steak order|foodie|food|food|ribeye
bluerare=Blue rare; rare=Rare; medrare=Medium rare; medium=Medium; welldone=Well done; filet=Filet mignon; tomahawk=Tomahawk; ribeye=Ribeye; steakfries=Steak and fries; steakeggs=Steak and eggs; peppercorn=Peppercorn sauce; cauliflower=Cauliflower steak
How you order it || How does {name} order steak?
What you order when someone else pays || What does {name} order when someone else pays?
What you grill to show off || What does {name} grill to show off?
The one that starts an argument at dinner || Which order of {name}'s starts an argument?
The order you judge people for || Which order does {name} judge people for?
What you say you want, but never finish || Which one does {name} order and never finish?
@cheese|Cheese|foodie|food|food|brie
cheddar=Cheddar; mozzarella=Mozzarella; brie=Brie; parmesan=Parmesan; bluecheese=Blue cheese; swiss=Swiss; gouda=Gouda; feta=Feta; goatcheese=Goat cheese; raclette=Raclette; fondue=Fondue; american=American cheese
What is always in your fridge || Which cheese is always in {name}'s fridge?
The first one you grab off a cheese board || Which one does {name} grab first off a cheese board?
The one you eat straight from the pack || Which one does {name} eat straight from the pack?
The one you put on absolutely everything || Which one does {name} put on everything?
The smelly one you defend || Which one would {name} defend no matter the smell?
The cheese that is most like you || Which cheese is most like {name}?
@tacos|Taco Tuesday|foodie|food|food|carneasada
carneasada=Carne asada; alpastor=Al pastor; bajafish=Baja fish; hardshell=Hard shell; birria=Birria; carnitas=Carnitas; shrimptaco=Shrimp; burrito=Burrito; quesadilla=Quesadilla; guac=Guacamole and chips; elote=Street corn; breakfasttaco=Breakfast taco
Your order at a taco truck || What does {name} order at a taco truck?
What you make on Taco Tuesday || What does {name} make on Taco Tuesday?
What you pay extra for || What does {name} happily pay extra for?
What you eat in the car before you get home || What does {name} finish in the car on the way home?
The one you could eat ten of || Which one could {name} eat ten of?
The one you would get tattooed || Which one would {name} get as a tattoo?
@takeout|Chinese takeout|foodie|food|food|orangechicken
orangechicken=Orange chicken; lomein=Lo mein; friedrice=Fried rice; eggrolls=Egg rolls; beefbroc=Beef and broccoli; potstickers=Potstickers; kungpao=Kung pao chicken; wonton=Wonton soup; crabrangoon=Crab rangoon; sweetsour=Sweet and sour pork; fortune=Fortune cookies; mapotofu=Mapo tofu
Your usual order || What is {name}'s usual order?
What you open first when the bag arrives || What does {name} open first?
What you eat cold the next morning || What does {name} eat cold the next morning?
What you order for a movie night || What does {name} order for a movie night?
The one you never let anyone share || Which one does {name} refuse to share?
The one you hide at the back of the fridge || Which one does {name} hide at the back of the fridge?
@thai|Thai food|foodie|food|food|padthai
padthai=Pad thai; greencurry=Green curry; tomyum=Tom yum soup; mangorice=Mango sticky rice; drunkennoodles=Drunken noodles; redcurry=Red curry; summerrolls=Summer rolls; satay=Chicken satay; papayasalad=Papaya salad; massaman=Massaman curry; basilchicken=Basil chicken; thaitea=Thai iced tea
What you always order || What does {name} always order?
What you would eat at a street market || What would {name} eat at a street market?
The one you order extra spicy || Which one does {name} order extra spicy?
What you order for a first timer || What does {name} order for a first timer?
The one that makes you cry, and you go back || Which one makes {name} cry, and go back for more?
The one you would fly to Bangkok for || Which one would {name} fly to Bangkok for?
@italian|Italian food|foodie|food|food|margheritap
margheritap=Margherita pizza; chickenparm=Chicken parmesan; risotto=Risotto; tiramisu=Tiramisu; caprese=Caprese salad; eggplantparm=Eggplant parmesan; arancini=Arancini; cannoli=Cannoli; focaccia=Focaccia; gelato=Gelato; minestrone=Minestrone; ossobuco=Osso buco
What you order in Rome || What does {name} order in Rome?
What you would learn to make from an Italian grandma || What would {name} learn from an Italian grandma?
What you order on a fancy night || What does {name} order on a fancy night?
The one you skip dinner for || Which one would {name} skip dinner for?
The one you would propose with || Which one would {name} hide a ring in?
The one you say with a bad Italian accent || Which one does {name} say in a bad Italian accent?
@brunch|Brunch|foodie|food|food|benedict
benedict=Eggs Benedict; avotoast=Avocado toast; pancakestack=Pancake stack; chickenwaffles=Chicken and waffles; frenchtoast=French toast; shakshuka=Shakshuka; huevos=Huevos rancheros; loxplatter=Smoked salmon bagel; acai=Acai bowl; biscuits=Biscuits and gravy; omelette=Omelette; croissantoj=Croissant and juice
Your brunch order || What is {name}'s brunch order?
What you make for someone you like || What does {name} cook for someone special?
The one you photograph first || Which one does {name} photograph first?
What you order after sleeping four hours || What does {name} order after four hours of sleep?
The one you wait an hour in line for || Which one would {name} wait an hour in line for?
The one your ex always ordered || Which one reminds {name} of an ex?
@seafood|Seafood|foodie|food|food|lobster
lobster=Lobster; garlicshrimp=Garlic shrimp; salmon=Grilled salmon; oysters=Oysters; crablegs=Crab legs; fishchips=Fish and chips; scallops=Scallops; mussels=Mussels; chowder=Clam chowder; seafoodboil=Seafood boil; tunasteak=Tuna steak; paella=Paella
What you order by the ocean || What does {name} order by the ocean?
What you order on your birthday || What does {name} order on a birthday?
What you would eat with your hands in public || What would {name} eat with bare hands in public?
The one you had to learn to like || Which one did {name} have to learn to like?
The one you would dive for yourself || Which one would {name} dive for?
The one you would never eat inland || Which one would {name} never eat far from the sea?
@soup|Soup|foodie|food|food|ramen
chickennoodle=Chicken noodle; tomatosoup=Tomato and grilled cheese; ramen=Ramen; frenchonion=French onion; broccheddar=Broccoli cheddar; pho=Pho; chili=Chili; butternut=Butternut squash; miso=Miso; tortillasoup=Tortilla soup; beefstew=Beef stew; splitpea=Split pea
What you want when you are sick || Which soup does {name} want when sick?
What you eat on the first cold day || Which soup does {name} have on the first cold day?
What you would bring a sad friend || Which soup would {name} bring a sad friend?
What you order in summer anyway || Which soup does {name} order even in summer?
The soup that fixes your life || Which soup fixes {name}'s life?
The one you argue is not a soup || Which one would {name} say is not a soup?
@bbq|Barbecue|foodie|food|food|ribs
brisket=Brisket; ribs=Ribs; pulledpork=Pulled pork; bbqchicken=Barbecue chicken; sausage=Smoked sausage; burntends=Burnt ends; corncob=Corn on the cob; bakedbeans=Baked beans; macside=Mac and cheese; cornbread=Cornbread; potatosalad=Potato salad; coleslaw=Coleslaw
What goes on your plate first || What goes on {name}'s plate first?
What you bring to the cookout || What does {name} bring to the cookout?
What you go back for || What does {name} go back for?
The one you guard at the grill || Which one does {name} guard at the grill?
The one that ruins your shirt || Which one ruins {name}'s shirt?
The side dish you respect more than the meat || Which one does {name} respect the most?
@fries|Fries|free|food|food|curly
shoestring=Shoestring; crinkle=Crinkle cut; curly=Curly; waffle=Waffle; steakcut=Thick cut; sweetpotato=Sweet potato; chilicheese=Chili cheese; poutine=Poutine; truffle=Truffle parmesan; tots=Tater tots; wedges=Wedges; milkshake=Dipped in a milkshake
Your favorite kind || Which fries does {name} love most?
What you order with a burger || Which fries does {name} order with a burger?
What you steal off someone's plate || Which fries does {name} steal from your plate?
What you eat in a parking lot || Which fries does {name} eat in a parking lot?
The fries you would start a fight about || Which fries would {name} start a fight about?
The fries with main character energy || Which fries have {name}'s energy?
@salads|Salad|foodie|food|food|caesar
caesar=Caesar; greek=Greek; cobb=Cobb; tomatomozz=Tomato and mozzarella; tacosalad=Taco salad; kale=Kale; sesamechicken=Sesame chicken; watermelonfeta=Watermelon and feta; wedge=Wedge; macaroni=Macaroni salad; fruitsalad=Fruit salad; plainlettuce=Plain lettuce
The salad you actually like || Which salad does {name} actually like?
Your sad desk lunch || Which one is {name}'s sad desk lunch?
What you order to feel healthy || Which one does {name} order to feel healthy?
What you order and then add fries || Which one does {name} order, then add fries?
The one you eat on day one of a diet || Which one does {name} eat on day one of a diet?
The one you say does not count as salad || Which one would {name} say is not a salad?
@bagels|Bagels|foodie|food|food|everything
everything=Everything; plainbagel=Plain; cinnamonraisin=Cinnamon raisin; sesame=Sesame; loxbagel=Smoked salmon; baconegg=Bacon, egg and cheese; blueberry=Blueberry; rainbow=Rainbow; jalapeno=Jalapeno cheddar; poppy=Poppy seed; avobagel=Avocado; pizzabagel=Pizza bagel
Your bagel order || What is {name}'s bagel order?
What you grab when you are late || Which bagel does {name} grab when late?
What you would order in New York || Which one would {name} order in New York?
The one that leaves crumbs in your bed || Which one leaves crumbs in {name}'s bed?
The bagel you find offensive || Which bagel does {name} find offensive?
The one you would wake up at 6 for || Which one would {name} wake up at 6 for?
@cookies|Cookies|sweets|sweets|food|macaron
chocchip=Chocolate chip; pbcookie=Peanut butter; oatmeal=Oatmeal raisin; sugarcookie=Frosted sugar; snickerdoodle=Snickerdoodle; sandwichcookie=Chocolate sandwich; whitemac=White chocolate macadamia; gingerbread=Gingerbread; macaron=Macarons; shortbread=Shortbread; doublechoc=Double chocolate; cookiedough=Raw cookie dough
The cookie you take first || Which cookie does {name} take first?
What you bake on a Sunday || Which cookie does {name} bake on a Sunday?
What you leave out for Santa || Which cookie does {name} leave out for Santa?
What you eat over the sink at night || Which one does {name} eat over the sink at night?
The one that broke your trust || Which cookie broke {name}'s trust?
The one you would hide from your own kids || Which one would {name} hide from their own kids?
@cakes|Cake|sweets|sweets|food|strawshort
chocolatecake=Chocolate; redvelvet=Red velvet; strawshort=Strawberry shortcake; carrotcake=Carrot cake; cheesecake=Cheesecake; funfetti=Birthday sprinkle; icecreamcake=Ice cream cake; lavacake=Lava cake; cupcake=Cupcake; lemoncake=Lemon loaf; blackforest=Black Forest; homemadecake=Wonky homemade
Your birthday cake || What is {name}'s birthday cake?
What you order for dessert || Which cake does {name} order for dessert?
Your wedding cake || Which one is {name}'s wedding cake?
What you eat straight from the box || Which cake does {name} eat straight from the box?
The one you would jump out of || Which cake would {name} jump out of?
The one you say you made yourself || Which one would {name} buy and claim to have baked?
@cereal|Cereal|free|sweets|food|fruityrings
fruityrings=Fruity rings; cornflakes=Corn flakes; cinnamonsquares=Cinnamon squares; chocpuffs=Chocolate puffs; oatrings=Plain oat rings; marshmallow=Marshmallow bits; frostedflakes=Frosted flakes; granola=Granola; shreddedwheat=Frosted wheat; pbpuffs=Peanut butter puffs; raisinbran=Raisin bran; dryfrombox=Dry from the box
Your favorite as a kid || Which one was {name}'s favorite as a kid?
What is in your kitchen now || Which one is in {name}'s kitchen now?
What you eat for dinner sometimes || Which one does {name} eat for dinner?
The one with the best leftover milk || Which one has the best leftover milk, says {name}?
The one that says you have given up || Which one means {name} has given up?
The one you would eat in the shower || Which one would {name} eat in the shower?
@chips|Chips|sweets|sweets|food|nachocheese
saltedchips=Classic salted; nachocheese=Nacho cheese; sourcream=Sour cream and onion; bbqchips=Barbecue; cheesepuffs=Cheese puffs; spicycurls=Spicy corn curls; kettle=Kettle cooked; bluecorn=Blue corn; stacked=Stacked chips; saltvinegar=Salt and vinegar; veggiestraws=Veggie straws; pretzels=Pretzels
Your bag at the gas station || Which bag does {name} buy at the gas station?
What you bring to a party || Which chips does {name} bring to a party?
The bag you finish by accident || Which bag does {name} finish by accident?
The one with dust you lick off your fingers || Which dust does {name} lick off their fingers?
The bag you hide when friends come over || Which bag does {name} hide from friends?
The chip that is a personality || Which chips are {name}'s whole personality?
@soda|Soda|sweets|sweets|food|orangesoda
cola=Cola; lemonlime=Lemon-lime; orangesoda=Orange; rootbeer=Root beer; grapesoda=Grape; cherrycola=Cherry cola; gingerale=Ginger ale; creamsoda=Cream soda; cancrack=Ice cold can; float=Root beer float; citrus=Neon citrus; sparkling=Sparkling water
What you get at the soda fountain || What does {name} get at the soda fountain?
What you drink with pizza || What does {name} drink with pizza?
What you ordered as a kid || What did {name} order as a kid?
What you drink on a plane || What does {name} drink on a plane?
The one you quit, but only for a week || Which one did {name} quit for a week?
The one that runs in your blood || Which one runs in {name}'s blood?
@smoothies|Smoothies|sweets|sweets|food|berrysm
strawbanana=Strawberry banana; greensmoothie=Green; mangosm=Mango; berrysm=Mixed berry; chocpb=Chocolate peanut butter; pinecoco=Pineapple coconut; bluesm=Blue spirulina; smoothiebowl=Smoothie bowl; proteinshake=Coffee protein; watermelonslush=Watermelon slush; avosm=Avocado; sunset=Sunset layers
Your order at a smoothie shop || Which one does {name} order at a smoothie shop?
What you blend at home || Which one does {name} blend at home?
What you drink after the gym || Which one does {name} drink after the gym?
The one that is really a milkshake || Which one does {name} pretend is healthy?
The one you would pay 14 dollars for || Which one would {name} pay 14 dollars for?
The one you order just for the color || Which one does {name} order just for the color?
@moviesnacks|Movie snacks|free|sweets|food|butterpopcorn
butterpopcorn=Buttered popcorn; cinemanachos=Nachos; bigsoda=Giant soda; hotdog=Hot dog; chocpeanuts=Chocolate peanuts; sourgummies=Sour gummies; chocraisins=Chocolate raisins; cinemapretzel=Soft pretzel; slush=Cherry slush; icecreambar=Ice cream bar; caramelcorn=Caramel popcorn; smuggled=Snacks you smuggled in
What you always get || What does {name} always get at the movies?
What you finish before the movie starts || What does {name} finish before the movie starts?
What you share, but not happily || What does {name} share, but not happily?
The loudest one in the quiet part || Which one does {name} eat in the quiet part?
The one worth missing a scene for || Which one would {name} miss a scene for?
What is still in your pocket the next day || What is still in {name}'s pocket the next day?
@roadsnacks|Road trip snacks|sweets|sweets|food|donutbox
jerky=Beef jerky; sunflower=Sunflower seeds; icedcoffee=Iced coffee; gashotdog=Gas station hot dog; gummycandy=Gummy candy; chipbag=Bag of chips; trailmix=Trail mix; drivethrufries=Drive-through fries; clementines=Clementines; bigslush=Giant slush; donutbox=Box of donuts; foilsandwich=Homemade sandwiches
What you buy at the first stop || What does {name} buy at the first stop?
What you eat before leaving the driveway || What does {name} eat before leaving the driveway?
What you feed the driver || What does {name} feed the driver?
What ends up all over the seats || What does {name} spill all over the seats?
The one that gets you left at a rest stop || Which one gets {name} left at a rest stop?
The one you would trust at hour nine || Which one keeps {name} going at hour nine?
@fruit|Fruit|sweets|sweets|food|watermelon
strawberries=Strawberries; mango=Mango; watermelon=Watermelon; banana=Bananas; pineapple=Pineapple; grapes=Grapes; blueberries=Blueberries; apple=Apple; passionfruit=Passion fruit; dragonfruit=Dragon fruit; cherries=Cherries; orange=Orange
What you grab from the bowl || Which fruit does {name} grab from the bowl?
What you eat all summer || Which fruit does {name} eat all summer?
What you would put on pizza || Which fruit would {name} put on pizza?
What goes bad in your kitchen every time || Which fruit always goes bad at {name}'s place?
The fruit you would be || Which fruit is {name}?
The one you would steal from a tree || Which one would {name} steal from a neighbor's tree?
@tea|Tea|sweets|sweets|food|matcha
blacktea=Black tea; greentea=Green tea; icedtea=Iced tea; boba=Bubble tea; matcha=Matcha latte; chamomile=Chamomile; chai=Masala chai; earlgrey=Earl Grey with milk; mint=Fresh mint; hibiscus=Hibiscus; peachtea=Peach iced tea; forgotten=The cup you forgot
Your cup of tea || What is {name}'s cup of tea?
What you drink before bed || What does {name} drink before bed?
What you order with friends || What does {name} order with friends?
What you drink when there is gossip || What does {name} drink when there is gossip?
The one you act fancy about || Which one makes {name} act fancy?
The one you would serve a tea hater || Which one would {name} serve a tea hater?
@jewelry|Jewelry|style|style|thing|diamondring
hoops=Gold hoops; silverchain=Thin silver chain; pearls=Pearls; goldchain=Chunky gold chain; stackedrings=Stacked rings; diamondring=Big diamond; beaded=Beaded bracelet; charm=Charm bracelet; locket=Heart locket; signet=Signet ring; anklet=Anklet; emerald=Statement necklace
What you never take off || What does {name} never take off?
What you wear on a night out || What does {name} wear on a night out?
What you want for an anniversary || What does {name} want for an anniversary?
What you would lose within a week || What would {name} lose within a week?
The one with a story you never tell || Which one has a story {name} never tells?
What you would pawn first || What would {name} pawn first?
@watches|Watches|style|style|thing|diver
dresswatch=Classic gold; diver=Diving watch; smartwatch=Smartwatch; digital=Chunky digital; vintagewatch=Vintage; minimal=Minimalist; skeletonw=Visible gears; pocketwatch=Pocket watch; field=Field watch; iced=Covered in diamonds; kidswatch=Kids watch; tanline=Just the tan line
What is on your wrist || What is on {name}'s wrist?
What you wear to an interview || Which one does {name} wear to an interview?
What you would hand down to your kids || Which one would {name} hand down?
The one you buy after a raise || Which one does {name} buy after a raise?
The one that means you are always late || Which one means {name} is always late?
The one you would check during a bad date || Which one does {name} check during a bad date?
@perfume|Signature scent|style|style|thing|rose
rose=Fresh roses; vanilla=Vanilla; oceanair=Ocean air; citrusp=Citrus; sandalwood=Sandalwood smoke; coconut=Coconut; lavender=Lavender; leather=Leather; laundry=Clean laundry; coffeebeans=Coffee; cutgrass=Cut grass; bakedcookies=Baked cookies
What you want to smell like || What does {name} want to smell like?
What your home smells like || What does {name}'s home smell like?
A smell that puts you in a good mood || Which smell puts {name} in a good mood?
What you wear to get noticed || Which scent does {name} wear to get noticed?
The smell of your childhood || Which smell is {name}'s childhood?
What you want an ex to smell on a stranger || Which scent makes people remember {name}?
@sunglasses|Sunglasses|style|style|thing|hearts
classicblack=Classic black; aviators=Aviators; roundwire=Round wire; oversized=Oversized; cateye=Cat eye; hearts=Heart shaped; sporty=Sporty wraparound; tinyretro=Tiny retro; tortoise=Tortoiseshell; mirrored=Mirrored; clearframe=Clear frame; neonplastic=Cheap neon plastic
Your everyday pair || What is {name}'s everyday pair?
What you wear at the beach || Which pair does {name} wear at the beach?
What you wear to look famous || Which pair does {name} wear to look famous?
What you hide behind after no sleep || Which pair does {name} hide behind after no sleep?
The pair you wear indoors || Which pair does {name} wear indoors?
The pair you sit on and break || Which pair does {name} sit on and break?
@pajamas|Pajamas|style|style|thing|xmaspjs
silkset=Silk set; flannel=Flannel set; bigtee=Big old T-shirt; onesie=Fuzzy onesie; sweats=Sweats and a hoodie; shortstank=Shorts and a tank; nightgown=Long nightgown; robe=Fluffy robe; stripes=Classic stripes; xmaspjs=Christmas pajamas; fuzzysocks=Just fuzzy socks; jeans=Yesterday's jeans
What you sleep in || What does {name} sleep in?
What you wear all Sunday || What does {name} wear all Sunday?
What you pack for a sleepover || What does {name} pack for a sleepover?
What you open the door in || What does {name} open the door in?
What you would wear to the store || Which one would {name} wear to the store?
What you wear when you live alone || Which one does {name} wear when nobody is home?
@winterwear|Winter outfit|style|style|thing|skisuit
puffer=Long puffer; camelcoat=Wool coat; knitsweater=Chunky sweater; skisuit=Ski suit; fakefur=Fluffy faux fur; denimfleece=Fleece-lined denim; parka=Parka; snowboots=Snow boots; scarfbeanie=Scarf and beanie; mittens=Thick mittens; toomany=Five layers; shortssnow=Shorts in the snow
What you wear on the first cold day || What does {name} wear on the first cold day?
What you live in from December to March || What does {name} live in all winter?
What you wear to a snowball fight || What does {name} wear to a snowball fight?
What you borrow and never give back || Which one does {name} borrow and never return?
What you would freeze in just to look good || What would {name} freeze in just to look good?
What you wear when you say you are not cold || What does {name} wear while saying "I'm not cold"?
@gymoutfits|Gym outfit|style|style|thing|eighties
matchingset=Matching set; tankshorts=Tank and shorts; tshirtbike=Big tee and bike shorts; allblack=All black; greysweats=Gray sweats; tennisskirt=Tennis skirt; runninggear=Running gear; jersey=Basketball jersey; eighties=80s aerobics; yogatones=Yoga set; tracksuit=Tracksuit; jeansgym=Jeans at the gym
What you work out in || What does {name} work out in?
What you wear on day one || What does {name} wear on the first day at the gym?
What you wear to the gym and then brunch || What does {name} wear to the gym and then brunch?
What you wear when your crush is there || What does {name} wear when a crush is at the gym?
What you buy instead of working out || What does {name} buy instead of working out?
What you would wear to a dance battle || What would {name} wear to a dance battle?
@hats|Hats|style|style|thing|cowboy
ballcap=Baseball cap; cowboy=Cowboy hat; beanie=Beanie; buckethat=Bucket hat; sunhat=Straw sun hat; beret=Beret; fedora=Fedora; trucker=Trucker hat; visor=Visor; trapper=Trapper hat; partyhat=Party hat; tophat=Top hat
What you wear on a bad hair day || Which hat does {name} wear on a bad hair day?
What you wear on vacation || Which hat does {name} wear on vacation?
What you buy as a souvenir || Which hat does {name} buy as a souvenir?
What you think you can pull off || Which hat does {name} think they can pull off?
What you would wear to court || Which hat would {name} wear to court?
What you wear in your villain era || Which hat does {name} wear in a villain era?
@bags|Bags|style|style|thing|leatherbag
leatherbag=Leather handbag; tote=Canvas tote; backpack=Backpack; crossbody=Crossbody; fanny=Fanny pack; duffel=Weekend duffel; clutch=Sparkly clutch; messenger=Messenger bag; strawbag=Beach bag; minibag=Tiny mini bag; drawstring=Drawstring bag; paperbag=Paper shopping bag
What you carry every day || What does {name} carry every day?
What you take on a trip || Which bag does {name} take on a trip?
What you take to a festival || Which bag does {name} take to a festival?
What has old receipts from 2019 in it || Which bag of {name}'s has old receipts in it?
What you would use as a weapon || Which bag would {name} use as a weapon?
What you grab if you are leaving forever || Which bag does {name} grab to leave town forever?
@fashioneras|Fashion era|style|style|thing|fifties
twenties=1920s flapper; fifties=1950s diner; sixties=1960s mod; seventies=1970s flares; eightiesf=1980s neon; nineties=1990s grunge; twothousands=2000s velour; streetwear=Streetwear; victorian=Victorian; renaissance=Renaissance; medieval=Medieval armor; future=The future
The era you would dress like || Which era would {name} dress like?
What you wear to a costume party || Which one does {name} wear to a costume party?
The era that fits your style now || Which era fits {name}'s style now?
The era your parents have photos of || Which era would {name} steal from old family photos?
The era you belong in || Which era does {name} really belong in?
What you would wear to your ex's wedding || What would {name} wear to an ex's wedding?
@weddings|Wedding style|home|home|place|beachwed
beachwed=Beach at sunset; ballroom=Grand ballroom; barn=Rustic barn; courthouse=Courthouse; garden=Garden; mountain=Mountain elopement; chapel=Late-night chapel; vineyard=Vineyard; castlewed=Castle; backyard=Backyard; boatwed=On a boat; snowywed=Snowy forest
Your dream wedding || What is {name}'s dream wedding?
The one you would love to be a guest at || Which wedding would {name} love to be a guest at?
Where you would dance until 4 || Where would {name} dance until 4 in the morning?
The one your mom would choose for you || Which one would {name}'s mom choose?
Where you would get cold feet || Where would {name} get cold feet?
Where you would marry someone you just met || Where would {name} marry someone after one week?
@hottubs|Hot tubs|home|home|place|clifftub
barrel=Barrel tub in the snow; clifftub=On an ocean cliff; rooftoptub=Rooftop at night; hotspring=Natural hot spring; backyardtub=Backyard with lights; hearttub=Heart-shaped tub; spawhirl=Spa whirlpool; decktub=Deck in the forest; inflatable=Inflatable; boattub=On a boat; woodfired=Wood fired by a lake; dometub=Under a glass dome
Where you would soak tonight || Where would {name} soak tonight?
The one you want at home || Which one does {name} want at home?
Where you would take your best friends || Which one does {name} pick for best friends?
Where you would stay until you are a raisin || Where would {name} stay until turning into a raisin?
Where you would confess something || Where would {name} confess something big?
Where you would drop your phone in || Where would {name} drop a phone in?
@desks|Desks|home|home|place|gamingdesk
whitedesk=Minimalist; gamingdesk=Gaming setup; messydesk=Beautiful mess; windowdesk=By the window; standing=Standing desk; cornerdesk=Tiny corner; antique=Antique; kitchentable=Kitchen table; pinkdesk=Pink and cute; artdesk=Artist table; boss=Big boss desk; beddesk=Laptop in bed
Where you get things done || Where does {name} get things done?
What your desk looks like today || What does {name}'s desk look like today?
The desk of your dreams || Which one is {name}'s dream desk?
Where you pretend to work || Where does {name} pretend to work?
Where you would write your life story || Where would {name} write a life story?
Where you cry before a deadline || Where does {name} cry before a deadline?
@mancaves|Hangout room|home|home|place|arcaderoom
homecinema=Home cinema; poolroom=Pool table; garage=Garage; arcaderoom=Arcade; musicroom=Music room; lounge=Leather lounge; sportsroom=Sports room; homegym=Home gym; workshop=Workshop; gameroom=Gaming room; cabinden=Cabin with a fire; cardroom=Card table
The room you would build first || Which room would {name} build first?
Where your friends would hang out || Where would {name}'s friends hang out?
Where you spend every weekend || Where would {name} spend every weekend?
Where nobody is allowed to talk to you || Where is nobody allowed to talk to {name}?
Where you hide from your family || Where does {name} hide from the family?
The room you would use twice, then never || Which room would {name} use twice, then never?
@bedrooms|Bedroom vibe|home|home|place|pinkroom
darkroom=Dark and moody; whiteroom=Bright and white; boho=Boho; cozylights=Cozy string lights; hotelroom=Hotel luxury; loft=Brick loft; pinkroom=Pink and loud; cottage=Cottage florals; ledroom=LED strip lights; skylight=Under a skylight; lowbed=Japanese low bed; clothesmess=Clothes on the chair
Your bedroom right now || What is {name}'s bedroom like right now?
Your dream bedroom || What is {name}'s dream bedroom?
Your bedroom at 15 || What was {name}'s bedroom like at 15?
The bedroom you would judge a date for || Which bedroom would {name} judge a date for?
Where you would sleep for a week straight || Where would {name} sleep for a week straight?
The room that tells the truth about you || Which room tells the truth about {name}?
@plants|House plants|home|home|thing|monstera
monstera=Monstera; succulent=Succulent; snakeplant=Snake plant; pothos=Pothos; cactus=Cactus; fiddle=Fiddle leaf fig; orchid=Orchid; bonsai=Bonsai; aloe=Aloe vera; flytrap=Venus flytrap; fern=Fern; deadplant=Already dead
The plant you would buy || Which plant would {name} buy?
The one that would survive with you || Which one would survive living with {name}?
The one you would give a friend || Which plant would {name} give a friend?
The one you would name || Which plant would {name} give a name?
The plant you would talk to || Which plant does {name} talk to?
The one that is you on a Monday || Which plant is {name} on a Monday?
@trees|Trees|wild|wild|thing|cherryblossom
cherryblossom=Cherry blossom; redwood=Giant redwood; palm=Palm tree; willow=Weeping willow; maple=Autumn maple; oak=Old oak; snowpine=Snowy pine; baobab=Baobab; birch=Birch; olivetree=Olive tree; lemontree=Lemon tree; baretree=Spooky bare tree
The tree you want in your yard || Which tree does {name} want in the yard?
The one you would nap under || Which tree would {name} nap under?
The one you would build a treehouse in || Which one would {name} build a treehouse in?
The one you would climb and get stuck in || Which tree would {name} get stuck in?
The tree with your energy || Which tree has {name}'s energy?
The one you would carve your initials in || Which one would {name} carve initials in?
@rocks|Rocks and crystals|wild|wild|thing|amethyst
amethyst=Amethyst; skipping=Skipping stone; diamond=Raw diamond; obsidian=Obsidian; sandstone=Sandstone arch; gold=Gold nugget; malachite=Malachite; agate=Agate slice; lava=Lava rock; marble=Marble block; fossil=Fossil; boulder=Mossy boulder
The one you would pick up and keep || Which rock would {name} pick up and keep?
The one you want on your shelf || Which one does {name} want on the shelf?
The one you would give as a gift || Which one would {name} give as a gift?
The one you believe has powers || Which one does {name} believe has powers?
The rock with your personality || Which rock has {name}'s personality?
The one you would have as a pet || Which one would {name} keep as a pet?
@monkeys|Monkeys and apes|wild|wild|animal|tamarin
chimp=Chimpanzee; orangutan=Orangutan; lemur=Lemur; marmoset=Pygmy marmoset; snowmonkey=Snow monkey; mandrill=Mandrill; capuchin=Capuchin; tamarin=Golden tamarin; proboscis=Proboscis monkey; howler=Howler monkey; baboon=Baby baboon; spidermonkey=Spider monkey
The one you like most || Which one does {name} like most?
The one that would steal your lunch || Which one would steal {name}'s lunch?
The one you would hire as a coworker || Which one would {name} hire as a coworker?
You before coffee || Which one is {name} before coffee?
You at a buffet || Which one is {name} at a buffet?
The one that would beat you in a fight || Which one would beat {name} in a fight?
@horses|Horses|wild|wild|animal|palomino
friesian=Black Friesian; whitehorse=White horse; palomino=Palomino; thoroughbred=Thoroughbred; appaloosa=Spotted Appaloosa; shetland=Shetland pony; clydesdale=Clydesdale; painthorse=Paint horse; mustang=Wild mustang; foal=Foal; arabian=Arabian; donkey=Donkey
The one you would ride || Which one would {name} ride?
The prettiest one || Which one does {name} find the prettiest?
The one you would bring to a parade || Which one would {name} bring to a parade?
The one that would throw you off || Which one would throw {name} off?
The one you are when you run late || Which one is {name} when running late?
The one you would ride into battle || Which one would {name} ride into battle?
@cows|Cows|free|wild|animal|highland
holstein=Classic black and white; highland=Highland cow; jersey=Jersey cow; angus=Black Angus; whitehorns=White with horns; calf=Baby calf; belted=Belted cow; longhorn=Longhorn; lying=Lying down; alpine=Mountain cow; buffalo=Water buffalo; beachcow=Cow on a beach
The cutest cow || Which cow does {name} find cutest?
The cow you would adopt || Which cow would {name} adopt?
The cow you would name after a friend || Which cow would {name} name after a friend?
You on a day off || Which cow is {name} on a day off?
The cow that gets you || Which cow really gets {name}?
The cow you would trust with a secret || Which cow would {name} trust with a secret?
@dinosaurs|Dinosaurs|free|wild|animal|trex
trex=T. rex; triceratops=Triceratops; stegosaurus=Stegosaurus; velociraptor=Velociraptor; brachiosaurus=Brachiosaurus; pteranodon=Pteranodon; plesiosaur=Plesiosaur; ankylosaurus=Ankylosaurus; spinosaurus=Spinosaurus; parasaur=Parasaurolophus; hatchling=Baby in an egg; skeleton=Just the skeleton
Your favorite as a kid || Which one was {name}'s favorite as a kid?
The one you would ride to school || Which one would {name} ride to school?
The one you would bring back || Which one would {name} bring back to life?
You when you are hungry || Which one is {name} when hungry?
The one that would eat you first || Which one would eat {name} first?
Your family at the dinner table || Which one is {name} at the family dinner table?
@cocktails|Cocktails|out|out|food|cosmo
margaritac=Margarita; espresso=Espresso martini; mojitoc=Mojito; oldfash=Old fashioned; cosmo=Cosmopolitan; orangespritz=Spritz; bloodymary=Bloody Mary; pinac=Piña colada; martini=Martini; negroni=Negroni; mule=Moscow mule; flaming=Flaming shot
Your usual at the bar || What is {name}'s usual at the bar?
What you order on vacation || What does {name} order on vacation?
What you order on a first date || What does {name} order on a first date?
The one that makes you text people || Which one makes {name} text people?
The one that is a mistake every time || Which one is a mistake for {name} every time?
The one you order to look mysterious || Which one does {name} order to look mysterious?
@wines|Wine|out|out|food|redwine
redwine=Red; whitewine=White; rosewine=Rosé; bubbles=Sparkling; orangewine=Orange wine; dessertwine=Dessert wine; sangriaw=Sangria; mulled=Mulled wine; boxed=Boxed wine; oldbottle=Dusty old bottle; picnicwine=Chilled at a picnic; grapejuice=Grape juice
What you pour yourself || What does {name} pour?
What you bring to dinner || What does {name} bring to dinner?
What you order to celebrate || What does {name} order to celebrate?
What you call "notes of grape" || Which one does {name} pretend to know a lot about?
What is really in your water bottle || Which one is really in {name}'s water bottle?
What you save for a day that never comes || Which one does {name} save for a day that never comes?
@nightlife|Night out|out|out|place|danceclub
danceclub=Dance club; cocktailbar=Cocktail lounge; pub=Pub; rooftopbar=Rooftop bar; jazz=Jazz club; bowlingn=Bowling; arcaden=Arcade; casino=Casino; bonfire=Beach bonfire; comedy=Comedy club; diner=Late-night diner; stayin=Staying in
Where you are on Friday || Where is {name} on Friday night?
Where your birthday ends || Where does {name}'s birthday end?
Where you take someone new || Where does {name} take someone new?
Where you lose your friends || Where does {name} lose everyone?
Where you would get kicked out || Where would {name} get kicked out?
Where you would meet the love of your life || Where would {name} meet the love of their life?
@concerts|Concerts|out|out|place|stadium
stadium=Stadium show; clubshow=Small club; festival=Festival; orchestra=Orchestra; djset=DJ set; jazztrio=Jazz trio; acoustic=Acoustic in a cafe; beachshow=On the beach; rooftopshow=On a rooftop; street=Street musician; warehouse=Warehouse rave; candle=By candlelight
The show you would go to tonight || Which show would {name} go to tonight?
Your best kind of night || Which one is {name}'s best kind of night?
Where you know every word || Where does {name} know every word?
Where you would lose your voice || Where would {name} lose their voice?
Where you would cry a little || Where would {name} cry a little?
Where you would get pulled on stage || Where would {name} get pulled on stage?
@hotels|Hotels|out|out|place|overwater
overwater=Overwater bungalow; cityhotel=City hotel; lodge=Mountain lodge; treehouse=Treehouse; icehotel=Ice hotel; motel=Roadside motel; castlehotel=Castle; deserttent=Desert tent; resort=Beach resort; capsule=Capsule hotel; hostel=Hostel bunk; hauntedhotel=Haunted mansion
Where you would check in today || Where would {name} check in today?
Where you would spend a honeymoon || Where would {name} spend a honeymoon?
Where you would go completely alone || Which one would {name} book alone?
Where you would steal the robe || Where would {name} steal the robe?
Where you would hide from the police || Where would {name} hide from the police?
Where you would leave after one hour || Where would {name} last one hour?
@airport|Airport habits|free|out|place|sleeping
sleeping=Sleeping on the seats; running=Running to the gate; coffeegate=Coffee and passport ready; airportmeal=Full airport meal; loungechair=In the lounge; planewatch=Watching planes; dutyfree=Duty-free shopping; outlet=Guarding the outlet; packingcubes=Packing cubes; overstuffed=Sitting on the suitcase; neckpillow=Neck pillow on early; fourhours=Four hours early
You at the airport || What is {name} like at the airport?
What you do first after security || What does {name} do first after security?
You on a 6 am flight || Which one is {name} on a 6 am flight?
What makes others travel without you || Which habit makes others travel without {name}?
You when the flight is delayed || Which one is {name} when the flight is delayed?
What you would do in an empty airport || Which one is {name} in an empty airport?
@firstdate|First date|out|out|place|carnival
candledinner=Candlelit dinner; coffeedate=Coffee; minigolf=Mini golf; beachwalk=Beach walk; picnic=Picnic; museum=Art museum; aquarium=Aquarium; bowlingd=Bowling; carnival=Carnival; hikedate=Hike; streetfood=Street food; arcaded=Arcade
Your perfect first date || What is {name}'s perfect first date?
The one you would plan || Which date would {name} plan?
What you would say yes to right away || Which one would {name} say yes to right away?
Where you would run out of things to say || Where would {name} run out of things to say?
Where you would fake an emergency call || Where would {name} fake an emergency call?
Where you would fall in love by accident || Where would {name} fall in love by accident?
@partythemes|Party theme|out|out|place|poolparty
luau=Luau; eightiesparty=80s; masquerade=Masquerade; poolparty=Pool party; gatsby=Black and gold; disco=Disco; teaparty=Garden tea party; western=Western; glow=Glow in the dark; casinonight=Casino night; costume=Costume party; sleepover=Sleepover
Your next birthday theme || What is {name}'s next birthday theme?
The party you would never miss || Which party would {name} never miss?
The one you would go all out for || Which one would {name} go all out for?
The one where you leave first || Which party would {name} leave first?
Where you embarrass yourself most || Where does {name} make the biggest scene?
The one where you wake up on the floor || Where does {name} wake up on the floor?
@dancemoves|Dance moves|out|out|place|flamenco
breakdance=Breakdance; salsa=Salsa; ballet=Ballet; tap=Tap; linedance=Line dance; hiphop=Hip-hop; waltz=Waltz; discopoint=The disco point; flamenco=Flamenco; jumping=Just jumping; limbo=Limbo; wall=Holding up the wall
You at a wedding || What does {name} dance at a wedding?
The one you would learn || Which one would {name} learn?
The one you can really do || Which one can {name} really do?
You when your song comes on || Which one is {name} when their song comes on?
The one that ends in the emergency room || Which one sends {name} to the emergency room?
What you do when nobody is watching || Which one does {name} do when nobody is watching?
@getaways|Weekend getaway|out|out|place|snowcabin
snowcabin=Snowy cabin; beachhouse=Beach house; campervan=Camper van; bigcity=Big city; skivillage=Ski village; winecountry=Wine country; desertdrive=Desert drive; houseboat=Houseboat; oldtown=Old town in Europe; spatrip=Spa retreat; amusement=Theme park; staycation=Staycation
Where you would go this weekend || Where would {name} go this weekend?
Where you would go with your best friend || Which one does {name} pick with a best friend?
Where you would leave your phone off || Where would {name} turn the phone off?
Where the group chat plan falls apart || Which trip of {name}'s never leaves the group chat?
Where you would decide never to go home || Where would {name} decide never to go home?
Where you would test a relationship || Where would {name} test a relationship?
@boats|Boats|out|out|thing|sailboat
yacht=Luxury yacht; sailboat=Sailboat; rowboat=Rowboat; speedboat=Speedboat; kayak=Kayak; jetski=Jet ski; cruise=Cruise ship; gondola=Gondola; pirateship=Pirate ship; canoe=Canoe; fishingboat=Fishing boat; flamingofloat=Flamingo float
The one you would take out today || Which one would {name} take out today?
The one for a summer with friends || Which one does {name} pick for a summer with friends?
The one you could actually drive || Which one could {name} actually drive?
The one you would tip over || Which one would {name} tip over?
The one you would name after yourself || Which boat would be called The {name}?
The one you would escape a country on || Which one would {name} escape a country on?
@weather|Weather|free|wild|place|lightning
sunny=Sunny; rain=Heavy rain; snow=Fresh snow; lightning=Lightning storm; fog=Thick fog; rainbowsky=Rainbow; windyfall=Windy fall day; sunsetsky=Sunset; tornado=Tornado; desertheat=Desert heat; aurora=Northern lights; overcast=Gray and quiet
Your perfect day || What is {name}'s perfect weather?
Your mood today || Which weather is {name}'s mood today?
The weather you sleep best in || Which weather does {name} sleep best in?
You in an argument || Which weather is {name} in an argument?
You, according to your best friend || Which weather is {name}, says their best friend?
You before breakfast || Which weather is {name} before breakfast?
@carinteriors|Car interior|out|out|thing|woodwheel
creamleather=Cream leather; redsport=Red sport seats; starceiling=Star ceiling; woodwheel=Vintage wood wheel; touchscreen=Giant touchscreen; benchseat=Truck bench seat; fuzzywheel=Pink fuzzy wheel; vanbed=Van with a bed; rollcage=Rally car; limo=Limousine; familycar=Family car; messycar=Rolling trash can
What your car looks like inside || What does {name}'s car look like inside?
The one you want || Which one does {name} want?
The one for a long road trip || Which one does {name} pick for a long road trip?
The one you would nap in || Which one would {name} nap in?
The one you would never let anyone eat in || Which one would {name} never let anyone eat in?
The one that explains you best || Which one explains {name} best?
@beachday|Beach day|free|out|place|surfing
bookbeach=Reading; surfing=Surfing; sandcastle=Sandcastle; volleyball=Volleyball; snorkel=Snorkeling; umbrella=Nap under an umbrella; cooler=Guarding the cooler; shells=Collecting shells; paddle=Paddleboarding; beachfire=Bonfire at dusk; dogwalk=Walking the dog; sunscreen=Reapplying sunscreen
What you do at the beach || What does {name} do at the beach?
What you do first || What does {name} do first at the beach?
What you do with your friends || What does {name} get everyone to do at the beach?
What you do for six hours straight || What does {name} do for six hours straight?
What you say you will do, but never do || What does {name} promise to do and never does?
What you do to impress a stranger || What does {name} do to impress a stranger?
@bucketlist|Bucket list|chill|know|place|balloon
skydive=Skydiving; balloon=Hot air balloon; auroratrip=Northern lights; pyramids=The pyramids; summit=Climb a mountain; whaleshark=Swim with a whale shark; safaritrip=Safari; bungee=Bungee jump; snowtrain=Train through the snow; roadtrip=Epic road trip; marathon=Run a marathon; rocket=Watch a rocket launch
What is on your list || What is on {name}'s bucket list?
What you would do this year || Which one would {name} do this year?
What you would do with your best friend || Which one does {name} save for a best friend?
What you would back out of at the last second || Which one would {name} back out of at the last second?
What you would do if you had one month left || Which one would {name} do with one month left?
What you would only do for a million dollars || Which one would {name} only do for a million dollars?
@tvshows|TV shows|free|chill|place|gameshow
realityisland=Island reality show; detective=Detective show; hospital=Hospital drama; cooking=Cooking contest; spaceship=Space series; sitcom=Sitcom; kingdom=Medieval kingdom; gameshow=Game show; nature=Nature documentary; courtroom=Courtroom drama; dating=Dating show; hauntedshow=Haunted house
What you are watching now || What is {name} watching now?
What you put on while you eat || What does {name} put on while eating?
What you watch with your family || What does {name} watch with the family?
What you watch, but never admit || What does {name} watch, but never admit?
The show you would be the star of || Which show would {name} star in?
The one where you get voted off first || Which show would {name} get kicked off first?
@cartoons|Cartoons|chill|chill|thing|frogninja
catmouse=Cat and mouse; grumpymonster=Grumpy sea monster; superheroes=Superhero team; dogdetective=Dog detective; robots=Fighting robots; princess=Sword princess; racecars=Race cars; dinofamily=Dinosaur family; alien=Lost alien; frogninja=Ninja frog; bearband=Bear band; ghosthunt=Ghost hunters
What you would watch on a Saturday morning || What does {name} watch on a Saturday morning?
The one little you would love || Which one would little {name} love?
The toy you would have begged for || Which toy would {name} have begged for?
The character you argue like || Which character does {name} argue like?
The one your group of friends would be || Which cartoon is {name}'s group of friends?
The one you would still watch at 80 || Which one would {name} still watch at 80?
@animated|Animated movies|chill|chill|thing|icekingdom
fairytale=Fairy tale; toystory=Toys come to life; icekingdom=Ice kingdom; lonelyrobot=Lonely robot; tinychef=Tiny chef; skyadventure=Adventure in the sky; dragonegg=Raise a dragon; underocean=Under the ocean; lamp=Magic lamp; lanterns=Lantern festival; oldcar=Little old car; witchcat=Young witch
The movie you would watch tonight || Which movie would {name} watch tonight?
The one you would show your kids || Which one would {name} show the kids?
The world you would live in || Which world would {name} live in?
The one that would make you cry || Which one would make {name} cry?
The story of your life || Which movie is the story of {name}'s life?
The one where you are the villain || In which movie is {name} the villain?
@books|Books|chill|chill|thing|poetry
romance=Romance; mystery=Mystery; fantasy=Fantasy; scifi=Science fiction; horrorbook=Horror; biography=Biography; cookbook=Cookbook; comics=Comics; classic=Thick classic; selfhelp=Self-help; poetry=Poetry; unread=The unread pile
What you are reading || What is {name} reading?
What you would take to the beach || Which book does {name} take to the beach?
What you would give a friend || Which book would {name} give a friend?
What you put on the shelf to look smart || Which one does {name} keep to look smart?
The section your life belongs in || Which section does {name}'s life belong in?
What you would write || Which kind of book would {name} write?
@podcasts|Podcasts|chill|chill|thing|comedypod
truecrime=True crime; twofriends=Two friends talking; comedypod=Comedy; sportspod=Sports; history=History; psychology=Psychology; money=Money; spooky=Scary stories; moviepod=Movie talk; wellness=Wellness; science=Science; sleepsounds=Sleep sounds
What you listen to in the car || What does {name} listen to in the car?
What you would tell a friend to hear || Which podcast does {name} recommend to everyone?
What you play while you clean || What does {name} play while cleaning?
The one you quote at parties || Which podcast does {name} quote at parties?
The one you would host || Which podcast would {name} host?
The one that would do an episode on you || Which podcast would do an episode on {name}?
@instruments|Instruments|free|chill|thing|electricg
acousticg=Acoustic guitar; piano=Piano; drums=Drums; violin=Violin; sax=Saxophone; electricg=Electric guitar; ukulele=Ukulele; harp=Harp; trumpet=Trumpet; bagpipes=Bagpipes; accordion=Accordion; kazoo=Kazoo
The one you would learn || Which one would {name} learn?
The one you played as a kid || Which one would {name} play in the school band?
What you play in our band || What does {name} play in our band?
The one your neighbors would hate || Which one would {name}'s neighbors hate?
The one you would play to win someone back || Which one would {name} play to win someone back?
Your personality as a sound || Which one sounds like {name}'s personality?
@spa|Spa day|chill|chill|place|facemask
hotstone=Hot stone massage; steam=Steam room; facemask=Face mask; mudbath=Mud bath; sauna=Sauna; footsoak=Foot soak; manicure=Manicure; icebath=Ice bath; scalp=Scalp massage; floatpool=Float pool; couples=Couples massage; robelounge=Robe and slippers
Your perfect treatment || Which treatment does {name} choose?
What you need after this week || What does {name} need after this week?
What you would do with a best friend || Which one does {name} pick for a day with a best friend?
Where you would fall asleep and snore || Where would {name} fall asleep and snore?
Where you would last 30 seconds || Where would {name} last 30 seconds?
What you would pretend to enjoy || Which one would {name} only pretend to enjoy?
@rainyday|Rainy day|free|chill|place|puddles
boardgame=Board games; bakecookies=Baking cookies; blanketfort=Blanket fort; couchmovie=Movie on the couch; windowread=Reading by the window; painting=Painting; puddles=Jumping in puddles; hotchoc=Hot chocolate; napr=A long nap; museumr=Museum; puzzler=A big puzzle; organize=Organizing the closet
Your plan when it rains || What does {name} do when it rains?
What you did as a kid || Which one did little {name} love on a rainy day?
What you do when plans get canceled || What does {name} do when plans get canceled?
What you start and never finish || Which one does {name} start and never finish?
What you would do until the power goes out || What does {name} do until the power goes out?
What you do instead of what you should do || What does {name} do instead of what they should do?
@cozynight|Cozy night in|free|chill|place|fireplace
fireplace=By the fireplace; movienight=Movie marathon; bubblebath=Bubble bath; homepizza=Homemade pizza; catnap=Blankets and a cat; booktea=Book and tea; takeoutnight=Takeout; gamerug=Board game on the rug; records=Playing records; soupnight=Soup on the stove; knitting=Knitting; earlybed=In bed by nine
Your perfect night in || What is {name}'s perfect night in?
What you are doing tonight || What is {name} doing tonight?
What you do with someone you love || Which one does {name} plan for two?
What you cancel plans for || What does {name} cancel plans for?
What makes you feel 80 years old || Which one makes {name} feel 80 years old?
What you do and call self-care || Which one does {name} call self-care?
@morning|Morning routine|free|know|place|slowbreakfast
snooze=Hitting snooze; coffeefirst=Coffee first; jog=A run at sunrise; shower=Long shower; phonebed=Phone in bed; makebed=Making the bed; journal=Journaling; rushedtoast=Toast on the run; dogwakes=The dog wakes you; stretch=Stretching; slowbreakfast=Slow breakfast; stillasleep=Still asleep at noon
Your first ten minutes || What does {name} do in the first ten minutes?
You on a Monday || What is {name}'s Monday morning?
You on vacation || What is {name}'s morning on vacation?
What you tell people you do || What does {name} claim to do every morning?
You after three alarms || What does {name} do after three alarms?
What a roommate would complain about || Which habit would {name}'s roommate complain about?
@halloween|Halloween costume|free|know|thing|sheetghost
sheetghost=Bedsheet ghost; witch=Witch; vampire=Vampire; zombie=Zombie; skeletonc=Skeleton; pirate=Pirate; superhero=Superhero; inflatdino=Inflatable dinosaur; astronautc=Astronaut; pumpkin=Pumpkin; catears=Cat ears; bananac=Banana
Your costume this year || What is {name}'s costume this year?
What you wore as a kid || What did little {name} wear for Halloween?
What you wear to win the contest || What does {name} wear to win the contest?
What you wear with ten minutes to get ready || What does {name} wear with ten minutes to get ready?
What you would wear to work on a normal day || Which one would {name} wear to work on a normal day?
What you are when the mask comes off || Which one is {name} deep down?
@christmas|Christmas traditions|free|know|place|snowman
treetrim=Decorating the tree; openpresents=Opening presents; bakegingerbread=Baking gingerbread; lightsdrive=Driving to see lights; cocoafire=Cocoa by the fire; matchingpjs=Matching pajamas; snowman=Building a snowman; iceskating=Ice skating; stockings=Stockings; bigdinner=The big dinner; wrapping=Wrapping gifts; caroling=Singing carols
Your favorite part || What is {name}'s favorite part of Christmas?
What you start in November || What does {name} start in November?
What you would do every day if you could || Which one would {name} do every day?
What always ends in a family argument || Which one ends in an argument at {name}'s house?
What you do badly, but with passion || Which one does {name} do badly, but with passion?
What you would skip and hope nobody notices || Which one would {name} skip in secret?
@gifts|Gifts|free|know|thing|puppy
bouquet=Flowers; jewelbox=Jewelry; letter=Handwritten letter; tickets=Concert tickets; photobook=Photo album; puppy=A puppy; newsneakers=New sneakers; tripbag=A surprise trip; bakedcake=Homemade cake; headphones=Headphones; knitscarf=Hand-knitted scarf; cash=Cash
What you want for your birthday || What does {name} want for a birthday?
What you give your best friend || What does {name} give a best friend?
What you give when you forgot || What does {name} give after forgetting?
What would make you cry || Which gift would make {name} cry?
What you would secretly return || Which gift would {name} secretly return?
What you give when you did something wrong || What does {name} give after messing up?
@campus|Campus life|free|know|place|gameday
library=Library; lawn=On the lawn; dorm=Dorm room; lecture=Lecture hall; campuscoffee=Coffee shop; gameday=Game day; campusgym=Gym; dininghall=Dining hall; artstudio=Art studio; sciencelab=Science lab; parkinglot=Parking lot with friends; treebench=Bench under a tree
Where to find you || Where do you find {name} on campus?
Where you make friends || Where does {name} make friends?
Where you are between classes || Where is {name} between classes?
Where you are when you should be in class || Where is {name} during class?
Where you would cry during finals || Where does {name} cry during finals?
Where you would fall for someone || Where would {name} fall for someone?
#food
What you would order right now || What would {name} order right now?
The one you could live without || Which one could {name} live without?
What you pick when you can't decide || What does {name} pick when it's hard to decide?
What you would order for everyone || What does {name} order for everyone?
The first one you ever loved || Which one did {name} love first?
What you want on a Sunday || What does {name} want on a Sunday?
What you want after a terrible day || What does {name} want after a terrible day?
The one you finish even when you are full || Which one does {name} finish even when full?
What you would bring a new neighbor || What would {name} bring a new neighbor?
The one you miss most when you travel || Which one does {name} miss most when traveling?
What you order to feel fancy || What does {name} order to feel fancy?
The one you would learn to make perfectly || Which one would {name} learn to make perfectly?
The one you would give up last || Which one would {name} give up last?
The one you would know blindfolded || Which one would {name} know blindfolded?
What you could have every day for a year || What could {name} have every day for a year?
What you would order for your worst enemy || What would {name} order for their worst enemy?
The one you would enter a contest for || Which one would {name} enter a contest for?
What you would want at 3 in the morning || What does {name} want at 3 in the morning?
#thing
What you would choose today || What would {name} choose today?
The one you like least || Which one does {name} like least?
What you would pick for your best friend || What would {name} pick for a best friend?
The one that catches your eye first || Which one catches {name}'s eye first?
What little you would have picked || What would little {name} have picked?
What your friends think you would pick || Which one do friends expect {name} to pick?
What you loved at 16 || Which one would {name} have loved at 16?
What you would pick on a brave day || What would {name} pick on a brave day?
The one you would tell everyone about || Which one would {name} tell everyone about?
What you would pick as a joke || What would {name} pick as a joke?
If you could only keep one || Which one would {name} keep if it could only be one?
The one that says the most about you || Which one says the most about {name}?
The one you would defend in an argument || Which one would {name} defend in an argument?
The one you would wear on a T-shirt || Which one would {name} wear on a T-shirt?
The one you will still love in 30 years || Which one will {name} still love in 30 years?
#place
What you would choose for today || What would {name} choose for today?
What sounds the least fun || Which one sounds the least fun to {name}?
What you would do with your friends || What would {name} choose with friends?
What looks the most fun || Which one looks the most fun to {name}?
What you would choose with your family || What would {name} choose with family?
The one you would post about || Which one would {name} post about?
What you would choose all by yourself || What would {name} choose all alone?
What you would pay extra for || What would {name} pay extra for?
What your friends think you would pick || Which one do friends expect {name} to pick?
What you would do on your birthday || What would {name} choose on a birthday?
What you could do every day for a month || What could {name} do every day for a month?
The one that says the most about you || Which one says the most about {name}?
The one that would make the best story || Which one would {name} turn into the best story?
What you would only do on a dare || What would {name} only do on a dare?
What you would do if nobody ever found out || What would {name} do if nobody ever found out?
#animal
The one you want to see up close || Which one does {name} want to see up close?
The one you would take a hundred photos of || Which one would {name} take a hundred photos of?
The one you would feed || Which one would {name} feed?
The one you could draw || Which one could {name} draw?
The one that would like you the most || Which one would like {name} the most?
The one you would name after yourself || Which one would {name} name after themselves?
The one that would follow you home || Which one would follow {name} home?
Your sidekick || Which one is {name}'s sidekick?
The one you would be for a day || Which one would {name} be for a day?
The one you would let drive your car || Which one would {name} let drive the car?
The one that looks like you || Which one looks like {name}?
The one that would be famous online || Which one would {name} make famous online?
`;

const { decks, shared } = readBlocks(TEXT);

/** A shared question keeps its id in every category ("foodC"), so a game asks it once. */
export const isShared = (promptId: string): boolean => /^(food|thing|place|animal)[A-Z]$/.test(promptId);

const own = 'abcdefghijkl';
/** How many categories of a kind came before, so each borrows different shared questions. */
const turns: Record<string, number> = {};

export interface More {
  deck: Deck;
  /** '' when it is free. */
  pack: string;
  row: string;
  cover: string;
}

export const MORE: readonly More[] = decks.map(({ head, answers, asks }) => {
  const [id, name, pack, row, kind, cover] = head as [string, string, string, string, string, string];
  const perRound = asks.length / 3;
  const prompts: Prompt[] = asks.map(([pick, guess], n) => ({ id: own[n]!, tier: (Math.floor(n / perRound) + 1) as Prompt['tier'], pick, guess }));
  if (kind) {
    const all = shared[kind]!;
    const each = all.length / 3;
    const turn = (turns[kind] = (turns[kind] ?? -1) + 1) * 2;
    for (const tier of [1, 2, 3] as const) {
      for (const k of [0, 1]) {
        const n = (tier - 1) * each + ((turn + k) % each);
        prompts.push({ id: `${kind}${String.fromCharCode(65 + n)}`, tier, pick: all[n]![0], guess: all[n]![1] });
      }
    }
  }
  const items = answers.map((a) => [...a.split('='), ''] as unknown as Deck['items'][number]);
  return { deck: { id, name, look: 'object', items, prompts }, pack: pack === 'free' ? '' : pack, row, cover: `${id}/${cover}` };
});
