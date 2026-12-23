// German deck text. See deckText.ts for the format.
import { deck, withItems, type DeckTexts } from './deckText.ts';

const BASE: DeckTexts = {
  colors: deck(
    'Farben',
    'cherry=Kirschrot; burgundy=Weinrot; coral=Koralle; orange=Orange; mustard=Senfgelb; yellow=Sonnengelb; lime=Limettengrün; forest=Waldgrün; sage=Salbeigrün; teal=Petrol; sky=Himmelblau; cobalt=Kobaltblau; navy=Marineblau; lavender=Lavendel; purple=Königslila; hotpink=Pink; blush=Zartrosa; black=Schwarz; white=Weiß; gray=Anthrazit; brown=Schokobraun; gold=Gold',
    `fav=Deine Lieblingsfarbe || Was ist {name}s Lieblingsfarbe?
wear=Die Farbe, die du am meisten trägst || Welche Farbe trägt {name} am meisten?
wall=Die Wandfarbe in deinem Schlafzimmer || Welche Wandfarbe würde {name} wählen?
car=Die Farbe deines Autos || Welche Autofarbe würde {name} wählen?
vibe=Die Farbe, die zu deinem Vibe passt || Welche Farbe ist {name}s Vibe?
hair=Die Haarfarbe, die du einen Monat testen würdest || Welche Haarfarbe würde {name} testen?`,
  ),
  pets: deck(
    'Haustiere',
    'golden=Golden Retriever; frenchie=Französische Bulldogge; husky=Husky; corgi=Corgi; dachshund=Dackel; pug=Mops; tabby=Getigerte Katze; blackcat=Schwarze Katze; persian=Flauschige weiße Katze; bunny=Kaninchen; hamster=Hamster; parrot=Papagei; goldfish=Goldfisch; turtle=Schildkröte; hedgehog=Igel; lizard=Bartagame',
    `adopt=Das Haustier, das du heute adoptieren würdest || Welches Haustier würde {name} heute adoptieren?
childhood=Das Haustier, das du als Kind wolltest || Welches Haustier wollte {name} als Kind?
match=Das Haustier, das zu deiner Persönlichkeit passt || Welches Haustier passt am besten zu {name}?
apartment=Das Haustier, das du gerade wirklich schaffen würdest || Welches Haustier würde {name} wirklich schaffen?
lastlife=Das Haustier, das du in einem früheren Leben warst || Welches Haustier war {name} in einem früheren Leben?
famous=Das Haustier, das du auf Instagram berühmt machen würdest || Welches Haustier würde {name} berühmt machen?`,
  ),
  flowers: deck(
    'Blumen',
    'rose=Rote Rose; sunflower=Sonnenblume; tulip=Tulpe; lily=Lilie; daisy=Gänseblümchen; orchid=Orchidee; peony=Pfingstrose; lavender=Lavendel; cherry=Kirschblüte; lotus=Lotus; hibiscus=Hibiskus; hydrangea=Hortensie; dahlia=Dahlie; poppy=Mohn; carnation=Nelke; wildflowers=Wildblumen',
    `fav=Deine Lieblingsblume || Was ist {name}s Lieblingsblume?
bouquet=Die Blumen, mit denen man dich überraschen soll || Mit welchen Blumen überrascht man {name}?
vibe=Die Blume, die zu deinem Vibe passt || Welche Blume ist {name}s Vibe?
garden=Die Blume, die deinen Garten füllen würde || Welche Blume füllt {name}s Garten?
tattoo=Die Blume, die du dir tätowieren lassen würdest || Welche Blume würde sich {name} tätowieren lassen?
wedding=Die Blume auf deiner Traumhochzeit || Welche Blume gibt es auf {name}s Traumhochzeit?`,
  ),
  sports: deck(
    'Sport',
    'basketball=Basketball; soccer=Fußball; football=American Football; baseball=Baseball; tennis=Tennis; golf=Golf; hockey=Eishockey; volleyball=Volleyball; boxing=Boxen; surfing=Surfen; skate=Skateboarden; snowboard=Snowboarden; swim=Schwimmen; bowling=Bowling; pickleball=Pickleball; racing=Motorsport',
    `watch=Der Sport, den du wirklich anschauen würdest || Welchen Sport würde {name} wirklich anschauen?
play=Der Sport, den du dieses Wochenende machen würdest || Welchen Sport macht {name} dieses Wochenende?
best=Der Sport, in dem du am besten wärst || In welchem Sport wäre {name} am besten?
pro=Der Sport, in dem du für einen Tag Profi wärst || In welchem Sport wäre {name} einen Tag Profi?
worst=Der Sport, in dem du am schlechtesten wärst || In welchem Sport wäre {name} am schlechtesten?
date=Der Sport, den du für ein Date wählen würdest || Welchen Sport würde {name} für ein Date wählen?`,
  ),
  fastfood: deck(
    'Fast Food',
    'burger=Cheeseburger; nuggets=Nuggets; chickensando=Chicken-Burger; burrito=Burrito; tacos=Tacos; pizza=Pizzastück; hotdog=Hotdog; bucket=Frittiertes Hähnchen; sub=Sub-Sandwich; chilifries=Chili-Cheese-Pommes; onionrings=Zwiebelringe; shake=Milchshake; tenders=Chicken Tenders; quesadilla=Quesadilla; teriyaki=Teriyaki-Bowl; wings=Scharfe Chicken Wings',
    `latenight=Deine Bestellung spät in der Nacht || Was bestellt {name} spät in der Nacht?
roadtrip=Deine Bestellung auf dem Roadtrip || Was bestellt {name} auf dem Roadtrip?
badday=Deine Trostbestellung nach einem miesen Tag || Was bestellt {name} nach einem miesen Tag?
share=Die Bestellung, die du nicht teilst || Was würde {name} nie teilen?
last=Deine letzte Mahlzeit vom Drive-in || Was wäre {name}s letzte Mahlzeit vom Drive-in?
hide=Die Bestellung, die du vor Freunden versteckst || Welche Bestellung versteckt {name} vor Freunden?`,
  ),
  breakfast: deck(
    'Frühstück',
    'pancakes=Pancakes; waffles=Waffeln; frenchtoast=Arme Ritter; benedict=Eggs Benedict; avotoast=Avocado-Toast; baconeggs=Eier mit Speck; burrito=Frühstücks-Burrito; bagel=Bagel; cereal=Müsli; parfait=Joghurt mit Granola; oatmeal=Haferbrei; croissant=Croissant; acai=Açaí-Bowl; chickenwaffles=Hähnchen mit Waffeln; omelette=Omelett; biscuits=Biscuits mit Soße',
    `weekday=Dein Frühstück unter der Woche || Was frühstückt {name} unter der Woche?
brunch=Deine Brunch-Bestellung || Was bestellt {name} beim Brunch?
hangover=Dein Katerfrühstück || Was ist {name}s Katerfrühstück?
diner=Deine Bestellung um 2 Uhr nachts || Was bestellt {name} um 2 Uhr nachts?
bed=Das Frühstück im Bett, das dich rumkriegt || Welches Frühstück im Bett kriegt {name} rum?
forever=Das einzige Frühstück, das du für immer essen würdest || Welches Frühstück würde {name} für immer essen?`,
  ),
  desserts: deck(
    'Desserts',
    'chococake=Schokoladenkuchen; cheesecake=Käsekuchen; sundae=Eisbecher; applepie=Apfelkuchen; tiramisu=Tiramisu; cookies=Cookies; brownie=Brownie; donut=Donut; macarons=Macarons; churros=Churros; bruleee=Crème brûlée; cupcake=Cupcake; bananasplit=Bananensplit; keylime=Limettenkuchen; mochi=Mochi; cinnamonroll=Zimtschnecke',
    `fav=Dein Lieblingsdessert || Was ist {name}s Lieblingsdessert?
birthday=Dein Geburtstagsdessert || Was ist {name}s Geburtstagsdessert?
restaurant=Das Dessert, das du auch satt bestellst || Was bestellt {name} auch satt noch?
midnight=Dein Mitternachtsheißhunger || Worauf hat {name} um Mitternacht Heißhunger?
steal=Das Dessert, das du von einem Teller klauen würdest || Welches Dessert würde {name} dir klauen?
vibe=Das Dessert, das zu deiner Persönlichkeit passt || Welches Dessert passt zu {name}?`,
  ),
  drinks: deck(
    'Getränke',
    'icedcoffee=Eiskaffee; boba=Bubble Tea; lemonade=Limonade; cola=Cola; sparkling=Sprudelwasser; oj=Orangensaft; energy=Energydrink; matcha=Matcha Latte; smoothie=Smoothie; hotchoc=Heiße Schokolade; margarita=Margarita; beer=Bier; wine=Rotwein; mojito=Mojito; pinacolada=Piña Colada; sweettea=Süßer Eistee',
    `order=Dein übliches Getränk || Was ist {name}s übliches Getränk?
summer=Dein Sommergetränk || Was ist {name}s Sommergetränk?
party=Was du auf einer Party in der Hand hast || Was hat {name} auf einer Party in der Hand?
stress=Dein Stressgetränk || Was ist {name}s Stressgetränk?
desert=Das einzige Getränk auf einer einsamen Insel || Welches Getränk nimmt {name} mit auf die Insel?
personality=Das Getränk, das zu deiner Persönlichkeit passt || Welches Getränk passt zu {name}?`,
  ),
  pizza: deck(
    'Pizzabeläge',
    'pepperoni=Peperoni-Salami; sausage=Wurst; mushroom=Champignons; pineapple=Ananas; bacon=Speck; olives=Schwarze Oliven; jalapeno=Jalapeños; onion=Zwiebeln; peppers=Paprika; spinach=Spinat; cheese=Extra Käse; bbqchicken=BBQ-Hähnchen; anchovies=Sardellen; margherita=Margherita; hothoney=Scharfer Honig; buffalo=Buffalo-Hähnchen',
    `musthave=Dein Pflichtbelag || Was ist {name}s Pflichtbelag?
order=Was du für die Gruppe bestellst || Was bestellt {name} für die Gruppe?
defend=Der Belag, den du in einem Streit verteidigen würdest || Welchen Belag würde {name} verteidigen?
secret=Der Belag, den du heimlich liebst || Welchen Belag liebt {name} heimlich?
cold=Die beste kalt am nächsten Morgen || Welche isst {name} kalt am nächsten Morgen?
personality=Die Pizza, die zu deiner Persönlichkeit passt || Welche Pizza passt zu {name}?`,
  ),
  coffee: deck(
    'Kaffeebestellung',
    'black=Schwarzer Kaffee; latte=Latte; cappuccino=Cappuccino; icedlatte=Iced Latte; coldbrew=Cold Brew; espresso=Espresso; americano=Americano; caramel=Karamell-Macchiato; mocha=Mokka; flatwhite=Flat White; frappe=Frappé; pumpkin=Pumpkin Spice Latte; vanilla=Vanille-Eiskaffee; affogato=Affogato; chai=Chai Latte; noCoffee=Kein Kaffee, danke',
    `usual=Dein üblicher Kaffee || Was ist {name}s üblicher Kaffee?
monday=Deine Bestellung am Montagmorgen || Was bestellt {name} am Montag?
treat=Deine Gönn-dir-Bestellung || Was bestellt {name}, um sich was zu gönnen?
date=Was du beim Kaffee-Date bestellst || Was bestellt {name} beim Kaffee-Date?
allnighter=Dein Treibstoff für die Nachtschicht || Was trinkt {name} für die Nachtschicht?
personality=Der Kaffee, der zu deiner Persönlichkeit passt || Welcher Kaffee passt zu {name}?`,
  ),
  datenight: deck(
    'Date Night',
    'candlelit=Dinner bei Kerzenschein; movies=Kino; bowling=Bowling; arcade=Spielhalle; picnic=Picknick; stargazing=Sterne gucken; minigolf=Minigolf; cooking=Zu Hause kochen; karaoke=Karaoke; comedy=Comedy-Club; rooftop=Rooftop-Bar; skating=Eislaufen; concert=Konzert; beachwalk=Strandspaziergang bei Sonnenuntergang; escape=Escape Room; drivein=Autokino',
    `first=Dein ideales erstes Date || Was ist {name}s ideales erstes Date?
tonight=Das Date heute Abend || Wohin geht {name} heute Abend?
anniversary=Dein Jahrestags-Date || Was ist {name}s Jahrestags-Date?
cheap=Das beste Date für unter 20 € || Was ist {name}s günstiges Date?
nervous=Das Date, das dich am nervösesten macht || Welches Date macht {name} nervös?
impress=Wohin du jemanden ausführst, um zu beeindrucken || Wohin geht {name}, um jemanden zu beeindrucken?`,
  ),
  cars: deck(
    'Traumauto',
    'convertible=Cabrio; sedan=Luxuslimousine; truck=Höhergelegter Pick-up; muscle=Muscle Car; camper=Campervan; electric=Elektroauto; offroad=Geländewagen; supercar=Supersportwagen; lowrider=Lowrider; minivan=Minivan; motorcycle=Motorrad; oldpickup=Oldtimer-Pick-up; suv=Luxus-SUV; tiny=Kleiner Stadtflitzer; tuner=Getuntes Coupé; golfcart=Golfwagen',
    `dream=Dein Traumauto || Was ist {name}s Traumauto?
roadtrip=Dein Roadtrip-Auto || Mit welchem Auto fährt {name} auf Roadtrip?
lottery=Das erste Auto nach einem Lottogewinn || Was kauft {name} nach einem Lottogewinn?
actually=Das Auto, das du wirklich jeden Tag fahren würdest || Was würde {name} wirklich fahren?
personality=Das Auto, das zu deiner Persönlichkeit passt || Welches Auto passt zu {name}?
apocalypse=Dein Fluchtauto in der Zombie-Apokalypse || Mit welchem Auto flieht {name} vor Zombies?`,
  ),
  travel: deck(
    'Reiseziel',
    'greece=Griechische Inseln; tokyo=Tokio; paris=Paris; bali=Bali; hawaii=Hawaii; alps=Schweizer Alpen; nyc=New York; iceland=Island; maldives=Malediven; rome=Rom; cancun=Cancún; dubai=Dubai; machupicchu=Machu Picchu; safari=Safari; london=London; vegas=Las Vegas',
    `next=Dein nächster Urlaub || Wohin geht {name}s nächster Urlaub?
dream=Dein Traumziel || Was ist {name}s Traumziel?
honeymoon=Deine Flitterwochen || Wo verbringt {name} die Flitterwochen?
friends=Die Reise mit deinen besten Freunden || Wohin reist {name} mit Freunden?
move=Wohin du morgen ziehen würdest || Wohin würde {name} morgen ziehen?
solo=Deine Solo-Reise || Wohin reist {name} allein?`,
  ),
  movies: deck(
    'Filmgenre',
    'horror=Horror; romcom=Liebeskomödie; action=Action; scifi=Science-Fiction; fantasy=Fantasy; comedy=Komödie; animated=Animation; mystery=Krimi; superhero=Superhelden; western=Western; musical=Musical; documentary=Doku; heist=Heist-Film; disaster=Katastrophenfilm; war=Kriegsfilm; drama=Drama',
    `fav=Dein Lieblingsfilmgenre || Was ist {name}s Lieblingsgenre?
friday=Was du am Freitagabend anmachst || Was macht {name} am Freitagabend an?
cry=Das Genre, bei dem du weinst || Bei welchem Genre weint {name}?
star=Das Genre, in dem du die Hauptrolle spielen würdest || In welchem Genre wäre {name} der Star?
life=Das Genre deines Lebens || Welches Genre ist {name}s Leben?
never=Das Genre, bei dem du einschläfst || Bei welchem Genre schläft {name} ein?`,
  ),
  music: deck(
    'Musikgenre',
    'pop=Pop; hiphop=Hip-Hop; rock=Rock; country=Country; edm=EDM; rnb=R&B; jazz=Jazz; classical=Klassik; reggaeton=Reggaeton; metal=Metal; indie=Indie; kpop=K-Pop; reggae=Reggae; punk=Punk; lofi=Lo-Fi; latin=Salsa',
    `fav=Dein Lieblingsgenre || Was ist {name}s Lieblingsgenre?
car=Was du im Auto voll aufdrehst || Was dreht {name} im Auto voll auf?
shower=Was du unter der Dusche singst || Was singt {name} unter der Dusche?
gym=Deine Workout-Playlist || Was ist {name}s Workout-Playlist?
guilty=Dein Guilty Pleasure || Was ist {name}s Guilty Pleasure?
band=Das Genre, das deine Band spielen würde || Was spielt {name}s Band?`,
  ),
  powers: deck(
    'Superkraft',
    'fly=Fliegen; invisible=Unsichtbarkeit; teleport=Teleportation; strength=Superstärke; time=Zeitreisen; mind=Gedankenlesen; speed=Supergeschwindigkeit; shapeshift=Gestaltwandeln; water=Unter Wasser atmen; heal=Heilen; fire=Feuer kontrollieren; weather=Wetter kontrollieren; xray=Röntgenblick; freeze=Zeit anhalten; animals=Mit Tieren sprechen; luck=Unendliches Glück',
    `pick=Die Superkraft, die du wählen würdest || Welche Kraft würde {name} wählen?
commute=Die Kraft für deinen Arbeitsweg || Welche Kraft würde {name} auf dem Arbeitsweg nutzen?
abuse=Die Kraft, die du am meisten missbrauchen würdest || Welche Kraft würde {name} missbrauchen?
villain=Deine Kraft als Bösewicht || Was ist {name}s Bösewicht-Kraft?
date=Die Kraft, die du beim ersten Date nutzen würdest || Welche Kraft würde {name} beim Date nutzen?
secret=Die Kraft, die du für immer geheim halten würdest || Welche Kraft würde {name} geheim halten?`,
  ),
  shoes: deck(
    'Schuhe',
    'whitesneaker=Weiße Sneaker; hightop=High-Top-Sneaker; running=Laufschuhe; cowboy=Cowboystiefel; combat=Springerstiefel; heels=High Heels; loafers=Loafer; slides=Badelatschen; flipflops=Flip-Flops; clogs=Schaumstoff-Clogs; chelsea=Chelsea Boots; skate=Skaterschuhe; hiking=Wanderschuhe; flats=Ballerinas; platform=Plateau-Sneaker; oxfords=Anzugschuhe',
    `everyday=Deine Alltagsschuhe || Was sind {name}s Alltagsschuhe?
closet=Die Schuhe, von denen du am meisten hast || Wovon hat {name} am meisten?
wedding=Was du zu einer Hochzeit tragen würdest || Was würde {name} zu einer Hochzeit tragen?
vacation=Das einzige Paar für den Urlaub || Welches Paar packt {name} ein?
never=Die Schuhe, in denen man dich nie sieht || Was würde {name} nie tragen?
personality=Die Schuhe, die zu deiner Persönlichkeit passen || Welche Schuhe passen zu {name}?`,
  ),
  sunday: deck(
    'Sonntagmorgen',
    'sleepin=Ausschlafen; market=Wochenmarkt; brunch=Brunch mit Freunden; run=Morgenlauf; yoga=Yoga; book=Kaffee und ein Buch; games=Videospiele; cartoons=Zeichentrick auf der Couch; hike=Wandern; beach=Strand; gym=Fitnessstudio; clean=Putzen; golf=Golf; garden=Gärtnern; bigbreakfast=Großes Frühstück kochen; fishing=Angeln',
    `ideal=Dein idealer Sonntagmorgen || Was ist {name}s idealer Sonntagmorgen?
actual=Wie dein Sonntagmorgen wirklich aussieht || Wie sieht {name}s Sonntag wirklich aus?
hungover=Dein Sonntag nach einer langen Nacht || Was macht {name} nach einer langen Nacht?
together=Der Sonntag, den du mit deinem Schatz willst || Welchen Sonntag will {name} mit dem Schatz?
retired=Dein Sonntag mit 70 || Wie sieht {name}s Sonntag mit 70 aus?
pretend=Was du erzählst, was du am Sonntag gemacht hast || Was erzählt {name} vom Sonntag?`,
  ),
  holidays: deck(
    'Feiertage',
    "christmas=Weihnachten; halloween=Halloween; thanksgiving=Thanksgiving; nye=Silvester; july4=4. Juli; valentines=Valentinstag; easter=Ostern; stpatricks=St. Patrick’s Day; birthday=Dein Geburtstag; hanukkah=Chanukka; diwali=Diwali; lunarny=Mondneujahr; mardigras=Karneval; dayofdead=Tag der Toten; superbowl=Super-Bowl-Sonntag; summer=Erster Sommertag",
    `fav=Dein Lieblingsfeiertag || Was ist {name}s Lieblingsfeiertag?
food=Der Feiertag mit dem besten Essen || Welcher Feiertag hat für {name} das beste Essen?
extra=Der Feiertag, für den du alles gibst || Für welchen Feiertag gibt {name} alles?
skip=Der Feiertag, auf den du verzichten könntest || Auf welchen Feiertag könnte {name} verzichten?
everyday=Der Feiertag, den du jede Woche willst || Welchen Feiertag will {name} jede Woche?
host=Der Feiertag, den du für alle ausrichten würdest || Welchen Feiertag würde {name} ausrichten?`,
  ),
  houses: deck(
    'Traumhaus',
    'modern=Modernes Glashaus; cabin=Blockhütte; beachhouse=Strandhaus; penthouse=Penthouse in der Stadt; farmhouse=Bauernhaus; victorian=Viktorianisches Haus; spanish=Spanische Villa; treehouse=Baumhaus; tiny=Tiny House; castle=Schloss; aframe=A-Frame-Hütte; bungalow=Bungalow; japanese=Japanisch minimalistisch; lakehouse=Haus am See; mansion=Villa; desert=Wüstenrefugium',
    `dream=Dein Traumhaus || Was ist {name}s Traumhaus?
vacation=Dein Ferienhaus || Was ist {name}s Ferienhaus?
raise=Wo du eine Familie großziehen würdest || Wo würde {name} eine Familie großziehen?
party=Das Haus, in dem du Partys feiern würdest || Wo würde {name} Partys feiern?
hide=Wo du dich vor der Welt verstecken würdest || Wo würde sich {name} vor der Welt verstecken?
personality=Das Haus, das zu deiner Persönlichkeit passt || Welches Haus passt zu {name}?`,
  ),
  dogs: deck(
    'Hunde',
    'golden=Golden Retriever; frenchie=Französische Bulldogge; husky=Husky; corgi=Corgi; dachshund=Dackel; pug=Mops; bernese=Berner Sennenhund; germanshep=Deutscher Schäferhund; yellowlab=Blonder Labrador; blacklab=Schwarzer Labrador; chocolab=Brauner Labrador; aussie=Australian Shepherd; poodle=Pudel; beagle=Beagle; bordercollie=Border Collie; rottweiler=Rottweiler; shihtzu=Shih Tzu; chihuahua=Chihuahua; pitbull=Pitbull; boxer=Boxer; doberman=Dobermann; greatdane=Deutsche Dogge; cavalier=Cavalier King Charles; pomeranian=Zwergspitz; goldendoodle=Goldendoodle; shiba=Shiba Inu; bulldog=Englische Bulldogge; yorkie=Yorkshire Terrier; samoyed=Samojede; bostonterrier=Boston Terrier',
    `adopt=Der Hund, den du heute adoptieren würdest || Welchen Hund würde {name} heute adoptieren?
walk=Der Hund für deinen Morgenspaziergang || Welchen Hund will {name} beim Spaziergang?
match=Der Hund, der zu deiner Persönlichkeit passt || Welcher Hund passt am besten zu {name}?
handle=Der Hund, mit dem du gerade klarkommen würdest || Mit welchem Hund käme {name} wirklich klar?
lastlife=Der Hund, der du in einem früheren Leben warst || Welcher Hund war {name} in einem früheren Leben?
famous=Der Hund, den du auf Instagram berühmt machen würdest || Welchen Hund würde {name} berühmt machen?`,
  ),
  cats: deck(
    'Katzen',
    'tabby=Rote Tigerkatze; blackcat=Schwarze Katze; persian=Flauschige weiße Katze; siamese=Siamkatze; mainecoon=Maine Coon; ragdoll=Ragdoll; bengal=Bengalkatze; sphynx=Sphynx; scottishfold=Scottish Fold; britishshort=Britisch Kurzhaar; russianblue=Russisch Blau; calico=Glückskatze; tuxedo=Smokingkatze; graytabby=Graue Tigerkatze; tortie=Schildpattkatze; abyssinian=Abessinier; norwegian=Norwegische Waldkatze; siberian=Sibirische Katze; devonrex=Devon Rex; exotic=Exotic Shorthair; birman=Heilige Birma; savannah=Savannah; himalayan=Himalaya-Katze; burmese=Burma-Katze; munchkin=Munchkin; snowshoe=Snowshoe; egyptianmau=Ägyptische Mau',
    `adopt=Die Katze, die du heute adoptieren würdest || Welche Katze würde {name} heute adoptieren?
lap=Die Katze, die du auf dem Schoß willst || Welche Katze will {name} auf dem Schoß?
match=Die Katze, die zu deiner Persönlichkeit passt || Welche Katze passt am besten zu {name}?
roommate=Die Katze, die du als Mitbewohner willst || Welche Katze will {name} als Mitbewohner?
lastlife=Die Katze, die du in einem früheren Leben warst || Welche Katze war {name} in einem früheren Leben?
famous=Die Katze, die du auf Instagram berühmt machen würdest || Welche Katze würde {name} berühmt machen?`,
  ),
  babies: deck(
    'Welpen und Kätzchen',
    'goldenpup=Golden-Welpe; huskypup=Husky-Welpe; frenchiepup=Frenchie-Welpe; corgipup=Corgi-Welpe; labpup=Schwarzer Labrador-Welpe; doxiepup=Dackel-Welpe; pugpup=Mops-Welpe; shepherdpup=Schäferhund-Welpe; bernesepup=Berner-Welpe; aussiepup=Aussie-Welpe; tabbykit=Rotes Kätzchen; blackkit=Schwarzes Kätzchen; siamesekit=Siam-Kätzchen; calicokit=Glückskätzchen; ragdollkit=Ragdoll-Kätzchen; coonkit=Maine-Coon-Kätzchen; persiankit=Perser-Kätzchen; foldkit=Scottish-Fold-Kätzchen; sphynxkit=Sphynx-Kätzchen; tuxkit=Smoking-Kätzchen',
    `adopt=Das Tier, das du sofort mitnehmen würdest || Welches würde {name} sofort mitnehmen?
cutest=Das süßeste von allen || Welches findet {name} am süßesten?
match=Das Tier mit deiner Energie || Welches hat die Energie von {name}?
cantsayno=Das Tier, dem du nie Nein sagen könntest || Welchem könnte {name} nie Nein sagen?
baby=Das Tier, das du als Baby warst || Welches war {name} als Baby?
famous=Das Tier, das du auf Instagram berühmt machen würdest || Welches würde {name} berühmt machen?`,
  ),
  smallpets: deck(
    'Kleintiere',
    'bunny=Hase; hamster=Hamster; parrot=Papagei; goldfish=Goldfisch; turtle=Schildkröte; hedgehog=Igel; lizard=Bartagame; guineapig=Meerschweinchen; ferret=Frettchen; chinchilla=Chinchilla; cockatiel=Nymphensittich; budgie=Wellensittich; betta=Kampffisch; gecko=Leopardgecko; python=Königspython; hermitcrab=Einsiedlerkrebs; axolotl=Axolotl; tarantula=Vogelspinne; treefrog=Laubfrosch; rat=Farbratte; minipig=Minischwein; chicken=Huhn; duck=Ente',
    `adopt=Das Kleintier, das du dir heute holen würdest || Welches Kleintier würde sich {name} heute holen?
childhood=Das Haustier, das du dir als Kind gewünscht hast || Welches Haustier wollte {name} als Kind?
alive=Das Tier, das du wirklich am Leben halten könntest || Welches Tier könnte {name} am Leben halten?
match=Das Tier, das zu deiner Persönlichkeit passt || Welches Tier passt am besten zu {name}?
work=Das Tier, das du mit zur Arbeit nehmen würdest || Welches Tier würde {name} mit zur Arbeit nehmen?
lastlife=Das Tier, das du in einem früheren Leben warst || Welches Tier war {name} in einem früheren Leben?`,
  ),
  wildpets: deck(
    'Wilde Haustiere',
    'capybara=Wasserschwein; sloth=Faultier; fennec=Wüstenfuchs; redpanda=Roter Panda; alpaca=Alpaka; owl=Eule; otter=Otter; raccoon=Waschbär; skunk=Stinktier; penguin=Pinguin; koala=Koala; kangaroo=Känguru; tigercub=Tigerbaby; monkey=Affe; minihorse=Minipferd; goat=Zwergziege; llama=Lama; flamingo=Flamingo',
    `adopt=Das wilde Tier, das du halten würdest, wenn es erlaubt wäre || Welches wilde Tier würde {name} halten?
cuddle=Das Tier, das du zuerst knuddeln würdest || Welches Tier würde {name} zuerst knuddeln?
spirit=Dein Seelentier || Welches ist das Seelentier von {name}?
match=Das Tier, das zu deiner Persönlichkeit passt || Welches Tier passt am besten zu {name}?
lastlife=Das Tier, das du in einem früheren Leben warst || Welches Tier war {name} in einem früheren Leben?
famous=Das Tier, das du auf Instagram berühmt machen würdest || Welches Tier würde {name} berühmt machen?`,
  ),
};

export const DECKS_DE = withItems(BASE, {
  colors: 'mint=Mint; peach=Pfirsich; turquoise=Türkis; maroon=Kastanienbraun; olive=Olivgrün; beige=Beige; silver=Silber; magenta=Magenta; emerald=Smaragdgrün; rust=Rostrot',
  flowers: 'plumeria=Frangipani; birdofparadise=Paradiesvogelblume; magnolia=Magnolie; gardenia=Gardenie; marigold=Ringelblume; iris=Iris; ranunculus=Ranunkel; protea=Königsprotea; babysbreath=Schleierkraut; succulent=Sukkulente',
  sports: 'padel=Padel; waterpolo=Wasserball; beachvolley=Beachvolleyball; spikeball=Spikeball; gymnastics=Turnen; cricket=Cricket; rugby=Rugby; lacrosse=Lacrosse; mma=MMA; track=Leichtathletik; cycling=Radsport; skiing=Skifahren; figureskating=Eiskunstlauf; climbing=Klettern; pingpong=Tischtennis; badminton=Badminton; softball=Softball; discgolf=Discgolf; horseriding=Reiten; wrestling=Ringen',
  fastfood: 'kebab=Kebab-Teller; gyro=Gyros; shawarma=Schawarma; falafel=Falafel im Pita; poke=Poke Bowl; ramen=Ramen; padthai=Pad Thai; orangechicken=Orangen-Hähnchen; fishchips=Fish and Chips; cheesesteak=Philly Cheesesteak; cornedog=Corn Dog; nachos=Überbackene Nachos; burritobowl=Burrito Bowl; banhmi=Bánh mì; sliders=Mini-Burger; mozzsticks=Mozzarella-Sticks; spammusubi=Spam Musubi; platelunch=Hawaiianischer Plate Lunch',
  breakfast: 'huevos=Huevos rancheros; shakshuka=Shakshuka; lox=Bagel mit Lachs; bfsando=Frühstückssandwich; chilaquiles=Chilaquiles; crepes=Crêpes; hashbrowns=Rösti; locomoco=Loco Moco; fullenglish=Englisches Frühstück; smoothiebowl=Smoothie Bowl; congee=Reisbrei; cinnamontoast=Toast mit Marmelade; dutchbaby=Dutch Baby; steakeggs=Steak mit Ei',
  desserts: 'gelato=Gelato; baklava=Baklava; pannacotta=Panna cotta; shortcake=Erdbeertörtchen; redvelvet=Red Velvet Cake; lavacake=Schokoküchlein mit flüssigem Kern; cobbler=Pfirsich-Cobbler; funnelcake=Funnel Cake; shaveice=Hawaiianisches Shave Ice; malasada=Malasadas; pecanpie=Pekannusskuchen; eclair=Éclair; cannoli=Cannoli; flan=Flan; tresleches=Tres Leches; fruittart=Obsttarte',
  drinks: 'espmartini=Espresso Martini; oldfashioned=Old Fashioned; kombucha=Kombucha; coconut=Kokoswasser; arnoldpalmer=Arnold Palmer; horchata=Horchata; rootbeer=Root Beer Float; thaitea=Thai Eistee; maitai=Mai Tai; sangria=Sangria; spritz=Aperol Spritz; seltzer=Hard Seltzer; whiskey=Whisky pur; champagne=Champagner; chocmilk=Kakao; icedtea=Eistee',
  pizza: 'hawaiian=Hawaii; meatlovers=Fleischliebhaber; supreme=Supreme; veggie=Gemüse; fourcheese=Vier Käse; white=Weiße Pizza; pesto=Pesto; cbr=Hähnchen, Bacon und Ranch; prosciutto=Prosciutto und Rucola; sausagepep=Wurst und Paprika; detroit=Detroit Style; deepdish=Chicago Deep Dish; nyslice=New York Slice; macncheese=Mac-and-Cheese-Pizza',
  coffee: 'matchalatte=Iced Matcha Latte; cortado=Cortado; oatlatte=Hafermilch-Latte; dirtychai=Dirty Chai; vietnamese=Vietnamesischer Eiskaffee; nitro=Nitro Cold Brew; brownsugar=Geshakter Espresso mit braunem Zucker; turkish=Türkischer Kaffee',
  datenight: 'wine=Weinprobe; pottery=Töpferkurs; sunsetsail=Segeln bei Sonnenuntergang; aquarium=Aquarium; amusement=Freizeitpark; hotspring=Heiße Quellen; sushidate=Sushi-Bar; bookstore=Buchladen und Kaffee',
  cars: 'jeep=Geländewagen; vintagebug=Retro-Kugelauto; jdm=Sportwagen aus den 90ern; vespa=Roller; limo=Limousine; hotrod=Hot Rod; cybertruck=Futuristischer Pick-up; dunebuggy=Strandbuggy',
  travel: 'amalfi=Amalfiküste; santorini=Santorini; bora=Bora Bora; seoul=Seoul; barcelona=Barcelona; banff=Banff; cappadocia=Kappadokien; kyoto=Kyoto; tulum=Tulum; norway=Norwegische Fjorde',
  movies: 'crime=True Crime; sports=Sportfilm; anime=Anime; period=Historienfilm; zombie=Zombie; spy=Agententhriller',
  music: 'afrobeats=Afrobeats; latinpop=Latin Pop; gospel=Gospel; folk=Folk; house=House; broadway=Musical; grunge=Grunge; islandreggae=Inselmusik',
  powers: 'clone=Dich klonen; tele=Telekinese; regen=Nie müde werden; languages=Alle Sprachen sprechen; plants=Pflanzen kontrollieren; electric=Blitze; portal=Portale; tiny=Schrumpfen',
  shoes: 'crocs=Clogs mit Anhängern; uggs=Lammfellstiefel; jordans=Retro-Basketballsneaker; birks=Korksandalen; vans=Karierte Slip-ons; docs=Lederstiefel; mules=Mules; rainboots=Gummistiefel',
  sunday: 'church=Kirche; surf=Surfen im Morgengrauen; pancakes=Pfannkuchen-Frühstück; dogpark=Hundepark; thrift=Secondhand-Shopping; football=Football im Fernsehen; crossword=Kreuzworträtsel und Kaffee; carwash=Auto waschen',
  holidays: 'mothersday=Muttertag; cincodemayo=Cinco de Mayo; oktoberfest=Oktoberfest; eid=Eid; graduation=Abschlussfeier',
  houses: 'brownstone=Brownstone; ranch=Ranchhaus; mediterranean=Mediterrane Villa; houseboat=Hausboot; container=Containerhaus; igloo=Glasiglu; plantation=Hawaiianischer Bungalow; loft=Industrie-Loft',
});
