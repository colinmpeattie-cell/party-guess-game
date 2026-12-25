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
hair=Die Haarfarbe, die du einen Monat testen würdest || Welche Haarfarbe würde {name} testen?
phonecase=Die Farbe deiner Handyhülle || Welche Farbe hat {name}s Handyhülle?
nails=Die Farbe für deine Nägel oder Sneaker || In welcher Farbe würde {name} Nägel oder Sneaker bemalen?
balloons=Die Farbe der Ballons auf deiner Geburtstagsparty || Welche Farbe haben die Ballons an {name}s Geburtstag?
bottle=Die Farbe deiner Trinkflasche || Welche Trinkflaschenfarbe würde {name} kaufen?
hoodie=Die Hoodie-Farbe, die du Freunden klauen würdest || Welche Hoodie-Farbe würde {name} dir klauen?
crayon=Die Farbe, nach der du in der Stiftebox zuerst greifst || Welchen Buntstift nimmt {name} zuerst?
couch=Die Sofafarbe, auf die du dich wirklich festlegst || Auf welche Sofafarbe würde {name} sich festlegen?
powerful=Die Farbe, mit der du im Meeting mächtig wirkst || Welche Farbe trägt {name}, um sich mächtig zu fühlen?
door=Die Farbe deiner Traumhaustür || Welche Farbe hat {name}s Traumhaustür?
looksbest=Die Farbe, die dir laut allen am besten steht || Welche Farbe steht {name} laut allen am besten?
suitcase=Die Kofferfarbe, die du am Flughafen sofort erkennst || Welche Farbe hat {name}s Koffer?
weddingparty=Die Farbe, die deine ganze Hochzeitsgesellschaft trägt || Welche Farbe trägt {name}s Hochzeitsgesellschaft?
mondaymood=Die Farbe deiner Laune am Montag um 9 Uhr || Welche Farbe hat {name}s Montagmorgenlaune?
lovelife=Die Farbe deines Liebeslebens gerade || Welche Farbe hat {name}s Liebesleben gerade?
exsays=Die Farbe, mit der dein Ex dich beschreiben würde || Welche Farbe wäre {name} laut Ex?
ban=Die Farbe, die du vom Planeten verbannen würdest || Welche Farbe würde {name} vom Planeten verbannen?
redflag=Die Farbe des Warnsignals, das du ständig ignorierst || Welche Farbe hat {name}s größtes Warnsignal?
aura=Die Farbe deiner Aura nach drei Drinks || Welche Farbe hat {name}s Aura nach drei Drinks?`,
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
wedding=Die Blume auf deiner Traumhochzeit || Welche Blume gibt es auf {name}s Traumhochzeit?
table=Die Blume, die auf deinem Küchentisch stünde || Welche Blume steht auf {name}s Küchentisch?
smell=Die Blume, an der du riechen würdest || An welcher Blume würde {name} riechen?
photo=Die Blume, die du beim Spaziergang fotografierst || Welche Blume würde {name} beim Spaziergang fotografieren?
mom=Die Blume, die du deiner Mutter schenken würdest || Welche Blume würde {name} der eigenen Mutter schenken?
wallpaper=Die Blume als dein Handyhintergrund || Welche Blume ist {name}s Handyhintergrund?
perfume=Die Blume, die du als Parfüm wählen würdest || Welche Blume würde {name} als Parfüm tragen?
forgive=Die Blumen, für die du jemandem verzeihen würdest || Bei welchen Blumen würde {name} dir verzeihen?
daughter=Die Blume, nach der du eine Tochter benennen würdest || Nach welcher Blume würde {name} eine Tochter benennen?
kill=Die Pflanze, die du in einer Woche umbringst || Welche würde {name} in einer Woche umbringen?
festival=Die Blume, die du auf einem Festival im Haar trägst || Welche Blume würde {name} auf einem Festival tragen?
crush=Die Blume, die du deinem Crush ohne Namen schickst || Welche Blume würde {name} einem Crush anonym schicken?
badweek=Die Blume, die du dir nach einer miesen Woche kaufst || Welche Blume kauft sich {name} nach einer miesen Woche?
funeral=Die Blume, die du auf deiner Beerdigung willst || Welche Blume will {name} auf der eigenen Beerdigung?
maintenance=Die Blume, die so pflegeintensiv ist wie du || Welche Blume ist so pflegeintensiv wie {name}?
valentine=Die Blume, die du am Valentinstag nie bekommen willst || Welche Blume würde {name} am Valentinstag hassen?
ex=Die Blume, die dein Ex verdient || Welche Blume würde {name} an Ex-Partner schicken?
groupphoto=Die Blume, die du auf einem Gruppenfoto bist || Welche Blume ist {name} auf einem Gruppenfoto?
neighbor=Die Blume, die du aus Nachbars Garten klauen würdest || Welche Blume würde {name} aus Nachbars Garten klauen?`,
  ),
  sports: deck(
    'Sport',
    'basketball=Basketball; soccer=Fußball; football=American Football; baseball=Baseball; tennis=Tennis; golf=Golf; hockey=Eishockey; volleyball=Volleyball; boxing=Boxen; surfing=Surfen; skate=Skateboarden; snowboard=Snowboarden; swim=Schwimmen; bowling=Bowling; pickleball=Pickleball; racing=Motorsport',
    `watch=Der Sport, den du wirklich anschauen würdest || Welchen Sport würde {name} wirklich anschauen?
play=Der Sport, den du dieses Wochenende machen würdest || Welchen Sport macht {name} dieses Wochenende?
best=Der Sport, in dem du am besten wärst || In welchem Sport wäre {name} am besten?
pro=Der Sport, in dem du für einen Tag Profi wärst || In welchem Sport wäre {name} einen Tag Profi?
worst=Der Sport, in dem du am schlechtesten wärst || In welchem Sport wäre {name} am schlechtesten?
date=Der Sport, den du für ein Date wählen würdest || Welchen Sport würde {name} für ein Date wählen?
school=Der Sport, in dem du in der Schule am besten warst || In welchem Sport war {name} in der Schule am besten?
vacation=Der Sport, den du am ersten Urlaubstag machen würdest || Welchen Sport würde {name} am ersten Urlaubstag machen?
freetickets=Das Spiel, zu dem du mit Freikarten gehen würdest || Wohin würde {name} mit Freikarten gehen?
outfit=Der Sport mit dem besten Outfit || Welcher Sport hat laut {name} das beste Outfit?
weekly=Der Sport, den du jede Woche mit Freunden machen würdest || Welchen Sport würde {name} jede Woche mit Freunden machen?
olympics=Der olympische Wettkampf, den du nie verpasst || Welchen würde {name} im Fernsehen nie verpassen?
meetpeople=Der Sport, den du nur anfängst, um Leute kennenzulernen || Welchen Sport würde {name} anfangen, um Leute kennenzulernen?
crush=Der Sport, mit dem du deinen Crush beeindrucken würdest || Mit welchem Sport würde {name} einen Crush beeindrucken?
fakeinjury=Der Sport, vor dem du dich mit einer Fake-Verletzung drückst || Bei welchem Sport würde {name} eine Verletzung vortäuschen?
expert=Der Sport, über den du wie ein Profi redest || Über welchen Sport redet {name} wie ein Profi?
gear=Der Sport, für den du alles kaufst und dann aufhörst || Für welchen Sport würde {name} alles kaufen und dann aufhören?
kid=Der Sport, den dein Kind machen müsste || Welchen Sport müsste {name}s Kind machen?
hospital=Der Sport, der dich ins Krankenhaus bringt || Welcher Sport würde {name} ins Krankenhaus bringen?
ejected=Der Sport, bei dem du wegen Meckerns vom Platz fliegst || Bei welchem Sport würde {name} wegen Meckerns rausfliegen?
beatfriends=Der Sport, in dem du alle deine Freunde schlägst || In welchem Sport könnte {name} dich schlagen?
cry=Der Sport, bei dem du nach einer Niederlage weinst || Bei welchem Sport würde {name} nach einer Niederlage weinen?
at80=Der Sport, den du mit 80 noch machen würdest || Welchen Sport macht {name} mit 80 noch?
enemy=Der Sport, in dem du gegen deinen Erzfeind antrittst || In welchem Sport würde {name} gegen einen Feind antreten?`,
  ),
  fastfood: deck(
    'Fast Food',
    'burger=Cheeseburger; nuggets=Nuggets; chickensando=Chicken-Burger; burrito=Burrito; tacos=Tacos; pizza=Pizzastück; hotdog=Hotdog; bucket=Frittiertes Hähnchen; sub=Sub-Sandwich; chilifries=Chili-Cheese-Pommes; onionrings=Zwiebelringe; shake=Milchshake; tenders=Chicken Tenders; quesadilla=Quesadilla; teriyaki=Teriyaki-Bowl; wings=Scharfe Chicken Wings',
    `latenight=Deine Bestellung spät in der Nacht || Was bestellt {name} spät in der Nacht?
roadtrip=Deine Bestellung auf dem Roadtrip || Was bestellt {name} auf dem Roadtrip?
badday=Deine Trostbestellung nach einem miesen Tag || Was bestellt {name} nach einem miesen Tag?
share=Die Bestellung, die du nicht teilst || Was würde {name} nie teilen?
last=Deine letzte Mahlzeit vom Drive-in || Was wäre {name}s letzte Mahlzeit vom Drive-in?
hide=Die Bestellung, die du vor Freunden versteckst || Welche Bestellung versteckt {name} vor Freunden?
paying=Was du bestellst, wenn jemand anders zahlt || Was bestellt {name}, wenn du zahlst?
lunch=Dein schnelles Mittagessen an einem vollen Tag || Was isst {name} mittags an einem vollen Tag?
car=Was du im Auto isst, bevor du zu Hause bist || Was isst {name} noch im Auto auf dem Heimweg?
beach=Was du nach dem Strand bestellst || Was bestellt {name} nach dem Strand?
airport=Was du um 6 Uhr morgens am Flughafen essen würdest || Was würde {name} um 6 Uhr morgens am Flughafen essen?
biggame=Was du beim großen Spiel willst || Was isst {name} beim großen Spiel?
threeam=Was du um 3 Uhr nachts nach dem Feiern bestellst || Was bestellt {name} um 3 Uhr nachts nach dem Feiern?
hour=Wofür du eine Stunde fahren würdest || Für welches Essen würde {name} eine Stunde fahren?
firstdate=Was du beim ersten Date bestellst, um nicht zu kleckern || Was bestellt {name} beim ersten Date?
diet=Was du isst, sobald deine Diät vorbei ist || Was isst {name}, sobald die Diät vorbei ist?
everytime=Was du am selben Ort jedes Mal bestellst || Was bestellt {name} jedes einzelne Mal?
sendback=Was du zurückgeben würdest, wenn es falsch kommt || Was würde {name} zurückgeben, wenn es falsch ist?
parkinglot=Was du weinend auf einem Parkplatz essen würdest || Was isst {name} weinend auf einem Parkplatz?
lastbite=Wofür du mit Freunden um den letzten Bissen kämpfst || Um den letzten Bissen wovon würde {name} mit dir kämpfen?
floor=Was du vom Boden essen würdest, wenn es keiner sieht || Was würde {name} vom Boden essen, wenn es keiner sieht?
daily=Was du für Geld ein Jahr lang täglich essen würdest || Was würde {name} für Geld ein Jahr lang täglich essen?
menuname=Was auf der Karte nach dir benannt wäre || Welches Gericht auf der Karte sollte {name} heißen?
regret=Was du immer bereust und immer wieder bestellst || Was bereut {name} und bestellt es wieder?`,
  ),
  breakfast: deck(
    'Frühstück',
    'pancakes=Pancakes; waffles=Waffeln; frenchtoast=Arme Ritter; benedict=Eggs Benedict; avotoast=Avocado-Toast; baconeggs=Eier mit Speck; burrito=Frühstücks-Burrito; bagel=Bagel; cereal=Müsli; parfait=Joghurt mit Granola; oatmeal=Haferbrei; croissant=Croissant; acai=Açaí-Bowl; chickenwaffles=Hähnchen mit Waffeln; omelette=Omelett; biscuits=Biscuits mit Soße',
    `weekday=Dein Frühstück unter der Woche || Was frühstückt {name} unter der Woche?
brunch=Deine Brunch-Bestellung || Was bestellt {name} beim Brunch?
hangover=Dein Katerfrühstück || Was ist {name}s Katerfrühstück?
diner=Deine Bestellung um 2 Uhr nachts || Was bestellt {name} um 2 Uhr nachts?
bed=Das Frühstück im Bett, das dich rumkriegt || Welches Frühstück im Bett kriegt {name} rum?
forever=Das einzige Frühstück, das du für immer essen würdest || Welches Frühstück würde {name} für immer essen?
buffet=Dein erster Teller am Hotelbuffet || Was liegt auf {name}s erstem Teller am Hotelbuffet?
late=Was du im Stehen isst, wenn du spät dran bist || Was isst {name} im Stehen, wenn es spät ist?
birthday=Dein Geburtstagsfrühstück || Was ist {name}s Geburtstagsfrühstück?
childhood=Was du als Kind jeden Morgen gegessen hast || Was hat {name} als Kind jeden Morgen gegessen?
snowday=Dein Frühstück an einem Schneetag || Was ist {name}s Frühstück an einem Schneetag?
sleepover=Was du Freunden nach einer Übernachtung machst || Was würde {name} dir nach einer Übernachtung machen?
dinner=Was du abends isst, wenn du nicht kochen willst || Welches Frühstück isst {name} abends?
healthy=Was du bestellst, um gesund zu wirken || Was bestellt {name}, um gesund zu wirken?
famousdiner=Was du bestellst, wenn das Diner dafür berühmt ist || Was nimmt {name} in einem berühmten Diner?
showoff=Was du kochst, wenn du angeben willst || Was kocht {name} zum Angeben?
wakeup=Wofür du früh aufstehen würdest || Für welches Frühstück würde {name} früh aufstehen?
unfinished=Das Frühstück, das du bestellst und nie schaffst || Was bestellt {name} und schafft es nie?
morningafter=Was du jemandem am Morgen danach machst || Was macht {name} am Morgen danach?
liferightnow=Das Frühstück, das dein Leben gerade beschreibt || Welches Frühstück ist {name}s Leben gerade?
burn=Was du beim ersten Versuch anbrennen lässt || Was würde {name} beim ersten Versuch anbrennen lassen?
inlaws=Was du den Schwiegereltern servierst, um zu glänzen || Was serviert {name}, um die Schwiegereltern zu beeindrucken?
ban=Das Frühstück, das du vom Tisch verbannst || Welches Frühstück würde {name} verbannen?
problems=Was du isst, wenn du vor Problemen flüchtest || Was isst {name} auf der Flucht vor Problemen?`,
  ),
  desserts: deck(
    'Desserts',
    'chococake=Schokoladenkuchen; cheesecake=Käsekuchen; sundae=Eisbecher; applepie=Apfelkuchen; tiramisu=Tiramisu; cookies=Cookies; brownie=Brownie; donut=Donut; macarons=Macarons; churros=Churros; bruleee=Crème brûlée; cupcake=Cupcake; bananasplit=Bananensplit; keylime=Limettenkuchen; mochi=Mochi; cinnamonroll=Zimtschnecke',
    `fav=Dein Lieblingsdessert || Was ist {name}s Lieblingsdessert?
birthday=Dein Geburtstagsdessert || Was ist {name}s Geburtstagsdessert?
restaurant=Das Dessert, das du auch satt bestellst || Was bestellt {name} auch satt noch?
midnight=Dein Mitternachtsheißhunger || Worauf hat {name} um Mitternacht Heißhunger?
steal=Das Dessert, das du von einem Teller klauen würdest || Welches Dessert würde {name} dir klauen?
vibe=Das Dessert, das zu deiner Persönlichkeit passt || Welches Dessert passt zu {name}?
truck=Was du am Eiswagen oder beim Bäcker nimmst || Was nimmt {name}, wenn jedes Dessert gut aussieht?
movienight=Was du beim Filmabend willst || Was will {name} beim Filmabend?
grandma=Das Dessert, das Oma für dich machen soll || Welches Dessert wünscht sich {name} von Oma?
bring=Das Dessert, das du zu einer Party mitbringst || Welches Dessert bringt {name} zu einer Party mit?
hotday=Das Dessert, das du an einem heißen Tag isst || Was isst {name} an einem heißen Tag?
snowyday=Das Dessert, das du an einem Schneetag isst || Was isst {name} an einem Schneetag?
breakup=Das Dessert, das du nach einer Trennung isst || Was ist {name}s Trennungsdessert?
share=Das Dessert, das du teilen willst und dann nicht teilst || Welches Dessert verspricht {name} zu teilen und tut es nicht?
bake=Das Dessert, das du für jemanden backen lernen würdest || Welches Dessert würde {name} für jemanden backen lernen?
weddingcake=Das Dessert, das du statt Hochzeitstorte servierst || Was serviert {name} statt einer Hochzeitstorte?
breakfast=Das Dessert, das du zum Frühstück essen würdest || Welches Dessert würde {name} zum Frühstück essen?
fridge=Das Dessert, das du hinten im Kühlschrank versteckst || Was versteckt {name} hinten im Kühlschrank?
dating=Das Dessert, das du in einem Datingprofil wärst || Welches Dessert wäre {name} in einem Datingprofil?
diet=Das Dessert, das deine Diät in einer Sekunde beendet || Welches Dessert beendet {name}s Diät in einer Sekunde?
bathroom=Das Dessert, das du im Bad isst, damit keiner was will || Was würde {name} im Bad essen, um nicht zu teilen?
sellout=Das Dessert, für das du Freunde verraten würdest || Für welches Dessert würde {name} dich verraten?
pretend=Das Dessert, bei dem du nur so tust, als magst du es || Bei welchem Dessert tut {name} nur so, als wäre es lecker?
funeral=Das Dessert, das es auf deiner Trauerfeier geben soll || Welches Dessert will {name} auf der eigenen Trauerfeier?`,
  ),
  drinks: deck(
    'Getränke',
    'icedcoffee=Eiskaffee; boba=Bubble Tea; lemonade=Limonade; cola=Cola; sparkling=Sprudelwasser; oj=Orangensaft; energy=Energydrink; matcha=Matcha Latte; smoothie=Smoothie; hotchoc=Heiße Schokolade; margarita=Margarita; beer=Bier; wine=Rotwein; mojito=Mojito; pinacolada=Piña Colada; sweettea=Süßer Eistee',
    `order=Dein übliches Getränk || Was ist {name}s übliches Getränk?
summer=Dein Sommergetränk || Was ist {name}s Sommergetränk?
party=Was du auf einer Party in der Hand hast || Was hat {name} auf einer Party in der Hand?
stress=Dein Stressgetränk || Was ist {name}s Stressgetränk?
desert=Das einzige Getränk auf einer einsamen Insel || Welches Getränk nimmt {name} mit auf die Insel?
personality=Das Getränk, das zu deiner Persönlichkeit passt || Welches Getränk passt zu {name}?
gasstation=Was du an der Tankstelle mitnimmst || Was nimmt {name} an der Tankstelle mit?
pool=Was du am Pool bestellst || Was bestellt {name} am Pool?
burger=Was du zu einem Burger trinkst || Was trinkt {name} zu einem Burger?
home=Was du willst, sobald du nach Hause kommst || Was will {name} sofort nach dem Heimkommen?
plane=Was du im Flugzeug trinkst || Was trinkt {name} im Flugzeug?
fridge=Was du immer im Kühlschrank hast || Was ist immer in {name}s Kühlschrank?
fancy=Was du bestellst, um schick zu wirken || Was bestellt {name}, um schick zu wirken?
firstdate=Was du beim ersten Date bestellst || Was bestellt {name} beim ersten Date?
twenty=Wofür du 20 Dollar zahlen würdest || Für welches Getränk würde {name} 20 Dollar zahlen?
sick=Was du trinkst, wenn du krank auf dem Sofa liegst || Was trinkt {name} bei einer Erkältung?
driver=Was du bestellst, wenn du noch fahren musst || Was bestellt {name} als Fahrdienst?
stranger=Was du jemand Fremdem an der Bar bestellst || Was würde {name} jemand Fremdem an der Bar ausgeben?
baddecision=Was du vor einer schlechten Entscheidung in der Hand hast || Was hat {name} vor einer schlechten Entscheidung in der Hand?
textex=Was du trinkst, bevor du deinem Ex schreibst || Was trinkt {name} vor einer Nachricht an Ex-Partner?
spill=Was du auf ein weißes Sofa kippen würdest || Was würde {name} auf ein weißes Sofa kippen?
neveragain=Das Getränk, das du nie wieder anrührst || Welches Getränk rührt {name} nie wieder an?
twoam=Das Getränk mit deiner Energie um 2 Uhr nachts || Welches Getränk ist {name} um 2 Uhr nachts?
giveup=Was du als Letztes aufgeben würdest || Welches Getränk würde {name} als Letztes aufgeben?`,
  ),
  pizza: deck(
    'Pizzabeläge',
    'pepperoni=Peperoni-Salami; sausage=Wurst; mushroom=Champignons; pineapple=Ananas; bacon=Speck; olives=Schwarze Oliven; jalapeno=Jalapeños; onion=Zwiebeln; peppers=Paprika; spinach=Spinat; cheese=Extra Käse; bbqchicken=BBQ-Hähnchen; anchovies=Sardellen; margherita=Margherita; hothoney=Scharfer Honig; buffalo=Buffalo-Hähnchen',
    `musthave=Dein Pflichtbelag || Was ist {name}s Pflichtbelag?
order=Was du für die Gruppe bestellst || Was bestellt {name} für die Gruppe?
defend=Der Belag, den du in einem Streit verteidigen würdest || Welchen Belag würde {name} verteidigen?
secret=Der Belag, den du heimlich liebst || Welchen Belag liebt {name} heimlich?
cold=Die beste kalt am nächsten Morgen || Welche isst {name} kalt am nächsten Morgen?
personality=Die Pizza, die zu deiner Persönlichkeit passt || Welche Pizza passt zu {name}?
first=Der Belag, den du mit Freunden zuerst bestellst || Welchen Belag will {name} zuerst?
frozen=Der Belag, den du auf Tiefkühlpizza legst || Welchen Belag legt {name} auf eine Tiefkühlpizza?
kid=Der Belag, den du als Kind geliebt hast || Welchen Belag hat {name} als Kind geliebt?
double=Der Belag, den du doppelt nimmst || Welchen Belag würde {name} doppelt nehmen?
garlicbread=Der Belag, den du auf Knoblauchbrot legen würdest || Welchen Belag würde {name} auf Knoblauchbrot legen?
gamenight=Der Belag, der beim Spieleabend sein muss || Welchen Belag will {name} beim Spieleabend?
pretend=Der Belag, den du nur magst, um kultiviert zu wirken || Bei welchem Belag tut {name} nur so, als wäre er lecker?
pickoff=Der Belag, den du runternimmst und liegen lässt || Welchen Belag pult {name} runter?
firstdate=Der Belag, den du beim ersten Date zum Teilen bestellst || Welchen Belag bestellt {name} beim ersten Date?
extra=Der Belag, für den du immer extra zahlst || Für welchen Belag zahlt {name} immer extra?
defend2=Der Belag, den du im Gruppenchat verteidigst || Welchen Belag würde {name} im Gruppenchat verteidigen?
cold2=Der Belag, den du am nächsten Morgen kalt isst || Welchen Belag isst {name} am nächsten Morgen kalt?
friendship=Der Belag, der eine Freundschaft beenden würde || Welcher Belag würde eine Freundschaft mit {name} beenden?
bag=Der Belag, den du nachts direkt aus der Tüte isst || Welchen Belag isst {name} nachts direkt aus der Tüte?
personality2=Der Belag, der im Grunde deine Persönlichkeit ist || Welcher Belag ist {name}s Persönlichkeit?
trick=Der Belag, den du einem Feind unterjubeln würdest || Welchen Belag würde {name} einem Feind unterjubeln?
marry=Der Belag, den du heiraten würdest || Welchen Belag würde {name} heiraten?
giveup=Der Belag, den du für 1.000 Dollar für immer aufgibst || Welchen Belag würde {name} für 1.000 Dollar für immer aufgeben?`,
  ),
  coffee: deck(
    'Kaffeebestellung',
    'black=Schwarzer Kaffee; latte=Latte; cappuccino=Cappuccino; icedlatte=Iced Latte; coldbrew=Cold Brew; espresso=Espresso; americano=Americano; caramel=Karamell-Macchiato; mocha=Mokka; flatwhite=Flat White; frappe=Frappé; pumpkin=Pumpkin Spice Latte; vanilla=Vanille-Eiskaffee; affogato=Affogato; chai=Chai Latte; noCoffee=Kein Kaffee, danke',
    `usual=Dein üblicher Kaffee || Was ist {name}s üblicher Kaffee?
monday=Deine Bestellung am Montagmorgen || Was bestellt {name} am Montag?
treat=Deine Gönn-dir-Bestellung || Was bestellt {name}, um sich was zu gönnen?
date=Was du beim Kaffee-Date bestellst || Was bestellt {name} beim Kaffee-Date?
allnighter=Dein Treibstoff für die Nachtschicht || Was trinkt {name} für die Nachtschicht?
personality=Der Kaffee, der zu deiner Persönlichkeit passt || Welcher Kaffee passt zu {name}?
monday2=Deine Bestellung an einem Montagmorgen || Was bestellt {name} an einem Montagmorgen?
hotday=Deine Bestellung an einem heißen Nachmittag || Was bestellt {name} an einem heißen Nachmittag?
airport=Dein Flughafenkaffee || Was ist {name}s Flughafenkaffee?
roadtrip=Was du für einen Roadtrip bestellst || Was bestellt {name} für einen Roadtrip?
learn=Was du zu Hause selbst machen lernen würdest || Was würde {name} zu Hause selbst machen lernen?
paying=Was du nimmst, wenn Freunde dich einladen || Was bestellt {name}, wenn du zahlst?
together=Was du bestellst, um organisiert zu wirken || Was bestellt {name}, um organisiert zu wirken?
barista=Was du bestellst, wenn ein süßer Barista zuschaut || Was bestellt {name} bei einem süßen Barista?
line=Wofür du 30 Minuten anstehen würdest || Wofür würde {name} 30 Minuten anstehen?
tired=Was du nach vier Stunden Schlaf bestellst || Was bestellt {name} nach vier Stunden Schlaf?
photo=Was du nur fürs Foto bestellst || Was bestellt {name} nur fürs Foto?
sendback=Was du zurückgeben würdest, wenn es falsch gemacht ist || Was würde {name} zurückgeben, wenn es falsch ist?
shaking=Wovon du mittags zittern würdest || Wovon würde {name} mittags zittern?
teased=Die Bestellung, für die dich Freunde auslachen || Für welche Bestellung lachst du {name} aus?
judge=Die Bestellung, für die du ein Date verurteilst || Für welche Bestellung würde {name} ein Date verurteilen?
quitjob=Was du trinkst, bevor du kündigst || Was trinkt {name} vor einer Kündigung?
before8=Der Kaffee, der du vor 8 Uhr bist || Welcher Kaffee ist {name} vor 8 Uhr?
spill=Der Kaffee, den du über deinen Chef kippst || Welchen Kaffee würde {name} über den Chef kippen?`,
  ),
  datenight: deck(
    'Date Night',
    'candlelit=Dinner bei Kerzenschein; movies=Kino; bowling=Bowling; arcade=Spielhalle; picnic=Picknick; stargazing=Sterne gucken; minigolf=Minigolf; cooking=Zu Hause kochen; karaoke=Karaoke; comedy=Comedy-Club; rooftop=Rooftop-Bar; skating=Eislaufen; concert=Konzert; beachwalk=Strandspaziergang bei Sonnenuntergang; escape=Escape Room; drivein=Autokino',
    `first=Dein ideales erstes Date || Was ist {name}s ideales erstes Date?
tonight=Das Date heute Abend || Wohin geht {name} heute Abend?
anniversary=Dein Jahrestags-Date || Was ist {name}s Jahrestags-Date?
cheap=Das beste Date für unter 20 € || Was ist {name}s günstiges Date?
nervous=Das Date, das dich am nervösesten macht || Welches Date macht {name} nervös?
impress=Wohin du jemanden ausführst, um zu beeindrucken || Wohin geht {name}, um jemanden zu beeindrucken?
friday=Dein idealer Freitagabend mit jemandem, den du magst || Was ist {name}s ideales Date am Freitagabend?
shortnotice=Das Date, das du mit einem Tag Vorlauf planst || Welches Date würde {name} mit einem Tag Vorlauf planen?
winter=Das Date, das du im Winter machen würdest || Welches Date würde {name} im Winter wählen?
summer=Das Date, das du im Sommer machen würdest || Welches Date würde {name} im Sommer wählen?
bestfriend=Das Date, das du lieber mit besten Freunden machst || Welches Date würde {name} mit besten Freunden machen?
post=Das Date, das du posten würdest || Welches Date würde {name} posten?
stranger=Das erste Date, das du von jemand Fremdem annimmst || Zu welchem ersten Date würde {name} bei Fremden Ja sagen?
hidenerves=Das Date, mit dem du deine Nervosität versteckst || Welches Date wählt {name} bei Nervosität?
anniversary2=Das Date, das du für einen Jahrestag planst || Welches Date plant {name} für einen Jahrestag?
fall=Das Date, bei dem du dich verlieben würdest || Bei welchem Date würde sich {name} verlieben?
fight=Das Date nach einem großen Streit || Welches Date würde {name} nach einem großen Streit planen?
dressup=Das Date, für das du dich am meisten schick machst || Für welches Date macht sich {name} am schicksten?
escape=Das Date, das du durchs Badfenster verlässt || Aus welchem Date würde {name} durchs Badfenster fliehen?
embarrass=Das Date, bei dem du dich blamierst || Bei welchem Date würde sich {name} blamieren?
cancel=Das Date, das du eine Stunde vorher absagst || Welches Date würde {name} eine Stunde vorher absagen?
ex=Das Date, bei dem du deinem Ex begegnest || Wo würde {name} Ex-Partnern begegnen?
lie=Das Date, bei dem du nur so tust, als war es schön || Bei welchem Date würde {name} über den Spaß lügen?
propose=Das Date, bei dem du den Antrag machst || Bei welchem Date würde {name} den Antrag machen?`,
  ),
  cars: deck(
    'Traumauto',
    'convertible=Cabrio; sedan=Luxuslimousine; truck=Höhergelegter Pick-up; muscle=Muscle Car; camper=Campervan; electric=Elektroauto; offroad=Geländewagen; supercar=Supersportwagen; lowrider=Lowrider; minivan=Minivan; motorcycle=Motorrad; oldpickup=Oldtimer-Pick-up; suv=Luxus-SUV; tiny=Kleiner Stadtflitzer; tuner=Getuntes Coupé; golfcart=Golfwagen',
    `dream=Dein Traumauto || Was ist {name}s Traumauto?
roadtrip=Dein Roadtrip-Auto || Mit welchem Auto fährt {name} auf Roadtrip?
lottery=Das erste Auto nach einem Lottogewinn || Was kauft {name} nach einem Lottogewinn?
actually=Das Auto, das du wirklich jeden Tag fahren würdest || Was würde {name} wirklich fahren?
personality=Das Auto, das zu deiner Persönlichkeit passt || Welches Auto passt zu {name}?
apocalypse=Dein Fluchtauto in der Zombie-Apokalypse || Mit welchem Auto flieht {name} vor Zombies?
roadtrip2=Das Auto, mit dem du quer durchs Land fährst || Mit welchem Auto würde {name} quer durchs Land fahren?
rental=Das Auto, das du im Urlaub mieten willst || Welches Auto würde {name} im Urlaub mieten?
toy=Das Auto, das du als Poster oder Spielzeug hattest || Welches Auto hatte {name} als Spielzeug?
beach=Das Auto, mit dem du an den Strand fährst || Mit welchem Auto fährt {name} an den Strand?
actually2=Das Auto, das du jeden Tag fahren würdest || Welches Auto würde {name} jeden Tag fahren?
pickup=Das Auto, mit dem du deine Freunde abholst || Mit welchem Auto holt {name} dich ab?
reunion=Das Auto, mit dem du zum Klassentreffen kommst || Mit welchem Auto kommt {name} zum Klassentreffen?
firstdate=Das Auto, mit dem du zum ersten Date fährst || Mit welchem Auto fährt {name} zum ersten Date?
midlife=Das Auto, das du in der Midlife-Crisis kaufst || Welches Auto ist {name}s Midlife-Crisis?
park=Das Auto, das du dich nicht zu parken traust || Welches Auto würde {name} sich nicht zu parken trauen?
teenager=Das Auto, das dein Teenager bekäme || Welches Auto würde {name} einem Teenager geben?
livein=Das Auto, in dem du einen Monat wohnen würdest || In welchem Auto würde {name} einen Monat wohnen?
speeding=Das Auto, in dem du die meisten Strafzettel kassierst || In welchem Auto wird {name} am öftesten geblitzt?
wedding=Das Auto, mit dem du von deiner Hochzeit fliehst || Mit welchem Auto würde {name} von einer Hochzeit fliehen?
text=Das Auto, das so fährt, wie du schreibst || Welches Auto hat {name}s Energie?
crash=Das Auto, das du in der ersten Woche schrottest || Welches Auto würde {name} in der ersten Woche schrotten?
neverdead=Das Auto, in dem man dich nie sehen würde || In welchem Auto würde man {name} nie sehen?
cry=Das Auto, in dem du nach der Arbeit weinst || In welchem Auto würde {name} nach der Arbeit weinen?`,
  ),
  travel: deck(
    'Reiseziel',
    'greece=Griechische Inseln; tokyo=Tokio; paris=Paris; bali=Bali; hawaii=Hawaii; alps=Schweizer Alpen; nyc=New York; iceland=Island; maldives=Malediven; rome=Rom; cancun=Cancún; dubai=Dubai; machupicchu=Machu Picchu; safari=Safari; london=London; vegas=Las Vegas',
    `next=Dein nächster Urlaub || Wohin geht {name}s nächster Urlaub?
dream=Dein Traumziel || Was ist {name}s Traumziel?
honeymoon=Deine Flitterwochen || Wo verbringt {name} die Flitterwochen?
friends=Die Reise mit deinen besten Freunden || Wohin reist {name} mit Freunden?
move=Wohin du morgen ziehen würdest || Wohin würde {name} morgen ziehen?
solo=Deine Solo-Reise || Wohin reist {name} allein?
free=Die Reise, die du buchst, wenn Flüge heute gratis wären || Wohin würde {name} heute gratis fliegen?
postcard=Der Ort, von dem du eine Postkarte schickst || Von wo würde {name} dir eine Postkarte schicken?
food=Der Ort, an den du wegen des Essens reist || Wohin würde {name} wegen des Essens reisen?
parents=Der Ort, an den du deine Eltern mitnimmst || Wohin würde {name} die Eltern mitnehmen?
friends2=Der Ort, an den du mit besten Freunden reist || Wohin würde {name} mit besten Freunden reisen?
visionboard=Der Ort auf deinem Vision Board || Welcher Ort ist auf {name}s Vision Board?
solo2=Der Ort, an den du allein reist || Wohin würde {name} allein reisen?
year=Der Ort, an den du für ein Jahr ziehst || Wohin würde {name} für ein Jahr ziehen?
partner=Der Ort, mit dem du deinen Schatz überraschst || Mit welcher Reise würde {name} den eigenen Schatz überraschen?
getover=Der Ort, an dem du über jemanden hinwegkommst || Wohin reist {name}, um über jemanden hinwegzukommen?
romance=Der Ort für deine Urlaubsromanze || Wo hätte {name} eine Urlaubsromanze?
lastday=Der Ort für deinen letzten Urlaubstag im Jahr || Wo verbringt {name} den letzten Urlaubstag des Jahres?
hide=Der Ort, an dem du untertauchen würdest || Wo würde {name} untertauchen?
passport=Der Ort, an dem du deinen Pass verlierst || Wo würde {name} den Pass verlieren?
tattoo=Der Ort, von dem du mit Tattoo zurückkommst || Von welcher Reise kommt {name} mit Tattoo zurück?
complain=Der Ort, an dem du am meisten meckerst || Wo würde {name} am meisten meckern?
neverback=Der Ort, von dem du nie zurückkommst || Von welcher Reise würde {name} nie zurückkommen?
savings=Der Ort, an dem du alle Ersparnisse ausgibst || Wo würde {name} alle Ersparnisse ausgeben?`,
  ),
  movies: deck(
    'Filmgenre',
    'horror=Horror; romcom=Liebeskomödie; action=Action; scifi=Science-Fiction; fantasy=Fantasy; comedy=Komödie; animated=Animation; mystery=Krimi; superhero=Superhelden; western=Western; musical=Musical; documentary=Doku; heist=Heist-Film; disaster=Katastrophenfilm; war=Kriegsfilm; drama=Drama',
    `fav=Dein Lieblingsfilmgenre || Was ist {name}s Lieblingsgenre?
friday=Was du am Freitagabend anmachst || Was macht {name} am Freitagabend an?
cry=Das Genre, bei dem du weinst || Bei welchem Genre weint {name}?
star=Das Genre, in dem du die Hauptrolle spielen würdest || In welchem Genre wäre {name} der Star?
life=Das Genre deines Lebens || Welches Genre ist {name}s Leben?
never=Das Genre, bei dem du einschläfst || Bei welchem Genre schläft {name} ein?
sick=Was du anmachst, wenn du krank zu Hause bist || Was schaut {name} krank zu Hause?
flight=Was du auf einem langen Flug schaust || Was schaut {name} auf einem langen Flug?
opening=Was du am Premierenabend im Kino siehst || Was würde {name} am Premierenabend sehen?
family=Was du mit der Familie schaust || Was schaut {name} mit der Familie?
tentimes=Was du zehnmal schauen könntest || Welche Art Film könnte {name} zehnmal schauen?
sleepover=Was du für eine Pyjamaparty aussuchst || Was würde {name} für eine Pyjamaparty aussuchen?
never2=Was du zum Einschlafen anmachst || Was macht {name} zum Einschlafen an?
firstdate=Was du für ein erstes Kinodate aussuchst || Was sucht {name} für ein erstes Kinodate aus?
claim=Was du angeblich liebst, aber nie schaust || Was liebt {name} angeblich, schaut es aber nie?
cry2=Was dich immer zum Weinen bringt || Welche Art Film bringt {name} immer zum Weinen?
shush=Wobei niemand reden darf || Bei welchem Film würde {name} dich anzischen?
write=Was du als Drehbuchautor schreiben würdest || Welche Art Film würde {name} schreiben?
dating=Das Genre deiner Dating-Vergangenheit || Welches Genre ist {name}s Dating-Vergangenheit?
diefirst=Die Art Film, in der du zuerst stirbst || In welcher Art Film würde {name} zuerst sterben?
villain=Die Art Film, in der du der Bösewicht bist || In welcher Art Film ist {name} der Bösewicht?
gatherings=Das Genre deiner Familientreffen || Welches Genre sind {name}s Familientreffen?
deny=Was du schaust und dann abstreitest || Was schaut {name} und streitet es ab?
vacation=Das Genre deines letzten Urlaubs || Welches Genre war {name}s letzter Urlaub?`,
  ),
  music: deck(
    'Musikgenre',
    'pop=Pop; hiphop=Hip-Hop; rock=Rock; country=Country; edm=EDM; rnb=R&B; jazz=Jazz; classical=Klassik; reggaeton=Reggaeton; metal=Metal; indie=Indie; kpop=K-Pop; reggae=Reggae; punk=Punk; lofi=Lo-Fi; latin=Salsa',
    `fav=Dein Lieblingsgenre || Was ist {name}s Lieblingsgenre?
car=Was du im Auto voll aufdrehst || Was dreht {name} im Auto voll auf?
shower=Was du unter der Dusche singst || Was singt {name} unter der Dusche?
gym=Deine Workout-Playlist || Was ist {name}s Workout-Playlist?
guilty=Dein Guilty Pleasure || Was ist {name}s Guilty Pleasure?
band=Das Genre, das deine Band spielen würde || Was spielt {name}s Band?
cooking=Was du beim Kochen hörst || Was hört {name} beim Kochen?
morning=Was du morgens als Erstes hörst || Was hört {name} morgens als Erstes?
speaker=Was du anmachst, wenn du die Box bekommst || Was macht {name} auf der Box an?
gym2=Was du im Fitnessstudio hörst || Was hört {name} im Fitnessstudio?
parents=Was deine Eltern im Auto gehört haben || Was haben {name}s Eltern im Auto gehört?
live=Was du morgen live sehen würdest || Was würde {name} morgen live sehen?
impress=Womit du im Auto jemanden beeindruckst || Womit beeindruckt {name} jemanden im Auto?
wedding=Was auf deiner Hochzeit laufen soll || Was soll auf {name}s Hochzeit laufen?
cleaning=Was du beim Putzen hörst || Was hört {name} beim Putzen?
skip=Was du jedes Mal überspringst || Was überspringt {name} jedes Mal?
instrument=Was du auf einem Instrument lernen würdest || Was würde {name} auf einem Instrument lernen?
oneam=Was du um 1 Uhr nachts im Dunkeln hörst || Was hört {name} um 1 Uhr nachts im Dunkeln?
heartbroken=Was du hörst, um absichtlich Herzschmerz zu haben || Was hört {name} für absichtlichen Herzschmerz?
aux=Womit du die Musikauswahl verlierst || Womit würde {name} die Musikauswahl verlieren?
dance=Wozu du vor Fremden tanzen würdest || Wozu würde {name} vor Fremden tanzen?
hide=Was du in deinem Hörverlauf versteckst || Was versteckt {name} im Hörverlauf?
funeral=Was auf deiner Beerdigung laufen soll || Was soll auf {name}s Beerdigung laufen?
argument=Was im Streit in deinem Kopf läuft || Was läuft im Streit in {name}s Kopf?`,
  ),
  powers: deck(
    'Superkraft',
    'fly=Fliegen; invisible=Unsichtbarkeit; teleport=Teleportation; strength=Superstärke; time=Zeitreisen; mind=Gedankenlesen; speed=Supergeschwindigkeit; shapeshift=Gestaltwandeln; water=Unter Wasser atmen; heal=Heilen; fire=Feuer kontrollieren; weather=Wetter kontrollieren; xray=Röntgenblick; freeze=Zeit anhalten; animals=Mit Tieren sprechen; luck=Unendliches Glück',
    `pick=Die Superkraft, die du wählen würdest || Welche Kraft würde {name} wählen?
commute=Die Kraft für deinen Arbeitsweg || Welche Kraft würde {name} auf dem Arbeitsweg nutzen?
abuse=Die Kraft, die du am meisten missbrauchen würdest || Welche Kraft würde {name} missbrauchen?
villain=Deine Kraft als Bösewicht || Was ist {name}s Bösewicht-Kraft?
date=Die Kraft, die du beim ersten Date nutzen würdest || Welche Kraft würde {name} beim Date nutzen?
secret=Die Kraft, die du für immer geheim halten würdest || Welche Kraft würde {name} geheim halten?
commute2=Die Kraft, die du auf dem Arbeitsweg nutzt || Welche Kraft würde {name} auf dem Arbeitsweg nutzen?
kid=Die Kraft, die du dir als Kind gewünscht hast || Welche Kraft hat sich {name} als Kind gewünscht?
vacation=Die Kraft, die du im Urlaub nutzt || Welche Kraft würde {name} im Urlaub nutzen?
party=Die Kraft, mit der du auf einer Party angibst || Mit welcher Kraft würde {name} auf einer Party angeben?
oneday=Die Kraft, die du nur einen Tag willst || Welche Kraft würde {name} für einen Tag wollen?
chores=Die Kraft, mit der du dich vor Hausarbeit drückst || Mit welcher Kraft würde sich {name} vor Hausarbeit drücken?
wedding=Die Kraft, mit der du einer öden Hochzeit entkommst || Mit welcher Kraft würde {name} einer öden Hochzeit entkommen?
partner=Die Kraft, die du vor deinem Schatz geheim hältst || Welche Kraft würde {name} vor dem eigenen Schatz verstecken?
rich=Die Kraft, mit der du reich wirst || Mit welcher Kraft würde {name} reich werden?
arguments=Die Kraft, mit der du jeden Streit gewinnst || Mit welcher Kraft würde {name} jeden Streit gewinnen?
regret=Die Kraft, die du bereuen würdest || Welche Kraft würde {name} bereuen?
prank=Die Kraft, mit der du deinen Freunden Streiche spielst || Mit welcher Kraft würde {name} dir einen Streich spielen?
evil=Die Kraft, die dich böse machen würde || Welche Kraft würde {name} böse machen?
ex=Die Kraft, die du bei deinem Ex einsetzt || Welche Kraft würde {name} bei Ex-Partnern einsetzen?
arrested=Die Kraft, für die du zuerst verhaftet wirst || Für welche Kraft wird {name} zuerst verhaftet?
waste=Die Kraft, die du aus dem dümmsten Grund nutzt || Welche Kraft würde {name} für Quatsch verschwenden?
already=Die Kraft, die du scheinbar schon hast || Welche Kraft hat {name} scheinbar schon?
trust=Die Kraft, die dir niemand anvertrauen sollte || Welche Kraft sollte niemand {name} anvertrauen?`,
  ),
  shoes: deck(
    'Schuhe',
    'whitesneaker=Weiße Sneaker; hightop=High-Top-Sneaker; running=Laufschuhe; cowboy=Cowboystiefel; combat=Springerstiefel; heels=High Heels; loafers=Loafer; slides=Badelatschen; flipflops=Flip-Flops; clogs=Schaumstoff-Clogs; chelsea=Chelsea Boots; skate=Skaterschuhe; hiking=Wanderschuhe; flats=Ballerinas; platform=Plateau-Sneaker; oxfords=Anzugschuhe',
    `everyday=Deine Alltagsschuhe || Was sind {name}s Alltagsschuhe?
closet=Die Schuhe, von denen du am meisten hast || Wovon hat {name} am meisten?
wedding=Was du zu einer Hochzeit tragen würdest || Was würde {name} zu einer Hochzeit tragen?
vacation=Das einzige Paar für den Urlaub || Welches Paar packt {name} ein?
never=Die Schuhe, in denen man dich nie sieht || Was würde {name} nie tragen?
personality=Die Schuhe, die zu deiner Persönlichkeit passen || Welche Schuhe passen zu {name}?
door=Die Schuhe, die gerade an deiner Haustür stehen || Welche Schuhe stehen an {name}s Haustür?
trip=Die Schuhe, die du auf jede Reise mitnimmst || Welche Schuhe nimmt {name} auf jede Reise mit?
summer=Die Schuhe, die du den ganzen Sommer trägst || Welche Schuhe trägt {name} den ganzen Sommer?
twocolors=Die Schuhe, die du in zwei Farben kaufen würdest || Welche Schuhe würde {name} in zwei Farben kaufen?
highschool=Die Schuhe, die du in der Schulzeit am meisten getragen hast || Welche Schuhe hat {name} in der Schulzeit ständig getragen?
errands=Die Schuhe, die du für Besorgungen trägst || Welche Schuhe trägt {name} für Besorgungen?
firstdate=Die Schuhe, die du beim ersten Date trägst || Welche Schuhe trägt {name} beim ersten Date?
unworn=Die Schuhe, die du kaufst und nie trägst || Welche Schuhe kauft {name} und trägt sie nie?
ownwedding=Die Schuhe, die du auf deiner Hochzeit trägst || Welche Schuhe trägt {name} auf der eigenen Hochzeit?
paycheck=Die Schuhe, für die du ein ganzes Gehalt ausgibst || Für welche Schuhe würde {name} ein Gehalt ausgeben?
interview=Die Schuhe, die du beim Vorstellungsgespräch trägst || Welche Schuhe trägt {name} beim Vorstellungsgespräch?
hurt=Die Schuhe, die du behältst, obwohl sie wehtun || Welche Schuhe behält {name}, obwohl sie wehtun?
judge=Die Schuhe, für die du ein Date verurteilst || Für welche Schuhe würde {name} ein Date verurteilen?
lose=Die Schuhe, die du beim Feiern verlierst || Welche Schuhe würde {name} beim Feiern verlieren?
buried=Die Schuhe, in denen du begraben wirst || In welchen Schuhen würde man {name} begraben?
police=Die Schuhe, in denen du vor der Polizei fliehst || Welche Schuhe trägt {name} bei einer Verfolgungsjagd?
stairs=Die Schuhe, in denen du die Treppe runterfällst || In welchen Schuhen würde {name} die Treppe runterfallen?
breakup=Die Schuhe, wegen denen du Schluss machst || Wegen welcher Schuhe würde {name} Schluss machen?`,
  ),
  sunday: deck(
    'Sonntagmorgen',
    'sleepin=Ausschlafen; market=Wochenmarkt; brunch=Brunch mit Freunden; run=Morgenlauf; yoga=Yoga; book=Kaffee und ein Buch; games=Videospiele; cartoons=Zeichentrick auf der Couch; hike=Wandern; beach=Strand; gym=Fitnessstudio; clean=Putzen; golf=Golf; garden=Gärtnern; bigbreakfast=Großes Frühstück kochen; fishing=Angeln',
    `ideal=Dein idealer Sonntagmorgen || Was ist {name}s idealer Sonntagmorgen?
actual=Wie dein Sonntagmorgen wirklich aussieht || Wie sieht {name}s Sonntag wirklich aus?
hungover=Dein Sonntag nach einer langen Nacht || Was macht {name} nach einer langen Nacht?
together=Der Sonntag, den du mit deinem Schatz willst || Welchen Sonntag will {name} mit dem Schatz?
retired=Dein Sonntag mit 70 || Wie sieht {name}s Sonntag mit 70 aus?
pretend=Was du erzählst, was du am Sonntag gemacht hast || Was erzählt {name} vom Sonntag?
rainy=Dein Sonntag, wenn es regnet || Was macht {name} an einem Regensonntag?
sunny=Dein Sonntag bei perfektem Wetter || Was macht {name} an einem sonnigen Sonntag?
kid=Was du als Kind sonntags gemacht hast || Was hat {name} als Kind sonntags gemacht?
dayoff=Was du mit einem überraschend freien Tag machst || Was würde {name} mit einem überraschend freien Tag machen?
visit=Was du mit Besuch von außerhalb machst || Was würde {name} mit dir als Besuch machen?
lookforward=Worauf du dich die ganze Woche freust || Worauf freut sich {name} die ganze Woche?
hungover2=Dein Sonntag nach einem wilden Samstag || Was macht {name} nach einem wilden Samstag?
monday=Was du machst, um nicht an Montag zu denken || Was macht {name}, um nicht an Montag zu denken?
plannever=Was du ankündigst und dann nicht machst || Was plant {name} für Sonntag und macht es nie?
someonenew=Der Sonntag, den du mit jemand Neuem willst || Was macht {name} sonntags mit jemand Neuem?
post=Was du postest, um produktiv zu wirken || Was würde {name} posten, um produktiv zu wirken?
deadphone=Was du machst, wenn dein Handy leer ist || Was würde {name} mit leerem Handyakku machen?
pretend2=Worüber du lügen würdest || Worüber würde {name} am Sonntag lügen?
lottery=Was du nach einem Lottogewinn am Samstag machst || Was macht {name} am Sonntag nach dem Lottogewinn?
breakup=Was du machst, um über eine Trennung wegzukommen || Was macht {name} am Sonntag nach einer Trennung?
trouble=Was dir Ärger einbringen würde || Welcher Sonntagsplan bringt {name} Ärger ein?
terrible=Worin du furchtbar schlecht wärst || Worin wäre {name} furchtbar schlecht?
retired2=Was du mit 80 jeden Sonntag machst || Was macht {name} mit 80 jeden Sonntag?`,
  ),
  holidays: deck(
    'Feiertage',
    "christmas=Weihnachten; halloween=Halloween; thanksgiving=Thanksgiving; nye=Silvester; july4=4. Juli; valentines=Valentinstag; easter=Ostern; stpatricks=St. Patrick’s Day; birthday=Dein Geburtstag; hanukkah=Chanukka; diwali=Diwali; lunarny=Mondneujahr; mardigras=Karneval; dayofdead=Tag der Toten; superbowl=Super-Bowl-Sonntag; summer=Erster Sommertag",
    `fav=Dein Lieblingsfeiertag || Was ist {name}s Lieblingsfeiertag?
food=Der Feiertag mit dem besten Essen || Welcher Feiertag hat für {name} das beste Essen?
extra=Der Feiertag, für den du alles gibst || Für welchen Feiertag gibt {name} alles?
skip=Der Feiertag, auf den du verzichten könntest || Auf welchen Feiertag könnte {name} verzichten?
everyday=Der Feiertag, den du jede Woche willst || Welchen Feiertag will {name} jede Woche?
host=Der Feiertag, den du für alle ausrichten würdest || Welchen Feiertag würde {name} ausrichten?
countdown=Der Feiertag, auf den du die Tage zählst || Auf welchen Feiertag zählt {name} die Tage?
music=Der Feiertag mit der besten Musik || Welcher Feiertag hat laut {name} die beste Musik?
kid=Der Feiertag, den du als Kind am meisten geliebt hast || Welchen Feiertag hat {name} als Kind am meisten geliebt?
decorate=Der Feiertag, für den du das ganze Haus schmückst || Für welchen Feiertag schmückt {name} das ganze Haus?
week=Der Feiertag, der eine ganze Woche dauern sollte || Welchen Feiertag würde {name} auf eine Woche ausdehnen?
camera=Der Feiertag mit den besten Fotos auf deinem Handy || Welcher Feiertag füllt {name}s Fotogalerie?
bringhome=Der Feiertag, an dem du jemanden der Familie vorstellst || An welchem Feiertag würde {name} jemanden mit nach Hause bringen?
overspend=Der Feiertag, für den du immer zu viel ausgibst || Für welchen Feiertag gibt {name} zu viel aus?
friends=Der Feiertag, den du lieber mit Freunden verbringst || Welchen Feiertag würde {name} lieber mit Freunden verbringen?
late=Der Feiertag, den du durch Zuspätkommen ruinierst || An welchem Feiertag käme {name} zu spät?
dressup=Der Feiertag, für den du dich am schicksten machst || Für welchen Feiertag macht sich {name} am schicksten?
world=Der Feiertag, für den du um die Welt reisen würdest || Für welchen Feiertag würde {name} um die Welt reisen?
fight=Der Feiertag, der am ehesten im Streit endet || Welcher Feiertag endet für {name} im Streit?
regret=Der Feiertag, den du beim Aufwachen bereust || Welchen Feiertag bereut {name} beim Aufwachen?
cancel=Der Feiertag, den du für immer streichen würdest || Welchen Feiertag würde {name} für immer streichen?
dumped=Der Feiertag, an dem mit dir Schluss gemacht wird || An welchem Feiertag würde man mit {name} Schluss machen?
forget=Der Feiertag, den du bis zur letzten Minute vergisst || Welchen Feiertag vergisst {name} bis zur letzten Minute?
callsick=Der Feiertag, nach dem du dich krankmeldest || Nach welchem Feiertag meldet sich {name} krank?`,
  ),
  houses: deck(
    'Traumhaus',
    'modern=Modernes Glashaus; cabin=Blockhütte; beachhouse=Strandhaus; penthouse=Penthouse in der Stadt; farmhouse=Bauernhaus; victorian=Viktorianisches Haus; spanish=Spanische Villa; treehouse=Baumhaus; tiny=Tiny House; castle=Schloss; aframe=A-Frame-Hütte; bungalow=Bungalow; japanese=Japanisch minimalistisch; lakehouse=Haus am See; mansion=Villa; desert=Wüstenrefugium',
    `dream=Dein Traumhaus || Was ist {name}s Traumhaus?
vacation=Dein Ferienhaus || Was ist {name}s Ferienhaus?
raise=Wo du eine Familie großziehen würdest || Wo würde {name} eine Familie großziehen?
party=Das Haus, in dem du Partys feiern würdest || Wo würde {name} Partys feiern?
hide=Wo du dich vor der Welt verstecken würdest || Wo würde sich {name} vor der Welt verstecken?
personality=Das Haus, das zu deiner Persönlichkeit passt || Welches Haus passt zu {name}?
kid=Das Haus, das du als Kind gemalt hast || Von welchem Haus hat {name} als Kind geträumt?
weekend=Das Haus, das du mit Freunden übers Wochenende mietest || Welches Haus würde {name} mit Freunden übers Wochenende mieten?
summer=Das Haus, in dem du den Sommer verbringst || Wo verbringt {name} den Sommer?
winter=Das Haus, in dem du den Winter verbringst || Wo verbringt {name} den Winter?
party2=Das Haus, in dem du eine Party schmeißt || In welchem Haus würde {name} eine Party schmeißen?
stopcar=Das Haus, für das du das Auto anhältst || Für welches Haus würde {name} das Auto anhalten?
raise2=Das Haus, in dem du eine Familie großziehst || In welchem Haus würde {name} eine Familie großziehen?
bestfriend=Das Haus, das du mit besten Freunden kaufst || Welches Haus würde {name} mit besten Freunden kaufen?
clean=Das Haus, das du nie sauber halten könntest || Welches Haus könnte {name} nie sauber halten?
debt=Das Haus, für das du dich verschulden würdest || Für welches Haus würde {name} sich verschulden?
retire=Das Haus, in dem du in Rente gehst || In welchem Haus verbringt {name} die Rente?
datehome=Das Haus, in das du ein Date mitbringst || In welches Haus würde {name} ein Date mitbringen?
ghost=Das Haus, in dem du garantiert einen Geist siehst || In welchem Haus würde {name} einen Geist sehen?
zombie=Das Haus, in dem du die Zombie-Apokalypse überlebst || Wo übersteht {name} eine Zombie-Apokalypse?
ex=Das Haus, mit dem du deinen Ex eifersüchtig machst || Welches Haus würde {name} kaufen, um Ex-Partner eifersüchtig zu machen?
crazy=Das Haus, in dem du allein nach einer Woche durchdrehst || In welchem Haus würde {name} allein nach einer Woche durchdrehen?
neighbors=Das Haus, in dem dich die Nachbarn hassen würden || Wo würden die Nachbarn {name} hassen?
haunt=Das Haus, in dem du spuken würdest || In welchem Haus würde {name} spuken?`,
  ),
  dogs: deck(
    'Hunde',
    'golden=Golden Retriever; frenchie=Französische Bulldogge; husky=Husky; corgi=Corgi; dachshund=Dackel; pug=Mops; bernese=Berner Sennenhund; germanshep=Deutscher Schäferhund; yellowlab=Blonder Labrador; blacklab=Schwarzer Labrador; chocolab=Brauner Labrador; aussie=Australian Shepherd; poodle=Pudel; beagle=Beagle; bordercollie=Border Collie; rottweiler=Rottweiler; shihtzu=Shih Tzu; chihuahua=Chihuahua; pitbull=Pitbull; boxer=Boxer; doberman=Dobermann; greatdane=Deutsche Dogge; cavalier=Cavalier King Charles; pomeranian=Zwergspitz; goldendoodle=Goldendoodle; shiba=Shiba Inu; bulldog=Englische Bulldogge; yorkie=Yorkshire Terrier; samoyed=Samojede; bostonterrier=Boston Terrier',
    `adopt=Der Hund, den du heute adoptieren würdest || Welchen Hund würde {name} heute adoptieren?
walk=Der Hund für deinen Morgenspaziergang || Welchen Hund will {name} beim Spaziergang?
match=Der Hund, der zu deiner Persönlichkeit passt || Welcher Hund passt am besten zu {name}?
handle=Der Hund, mit dem du gerade klarkommen würdest || Mit welchem Hund käme {name} wirklich klar?
lastlife=Der Hund, der du in einem früheren Leben warst || Welcher Hund war {name} in einem früheren Leben?
famous=Der Hund, den du auf Instagram berühmt machen würdest || Welchen Hund würde {name} berühmt machen?
street=Der Hund, den du auf der Straße streicheln würdest || Welchen Hund würde {name} auf der Straße streicheln?
bed=Der Hund, der in deinem Bett schlafen dürfte || Welcher Hund darf in {name}s Bett schlafen?
beach=Der Hund, den du an den Strand mitnehmen würdest || Welchen Hund würde {name} an den Strand mitnehmen?
ageten=Der Hund, den du mit zehn wolltest || Um welchen Hund hat {name} mit zehn gebettelt?
halloween=Der Hund, den du an Halloween verkleiden würdest || Welchen Hund würde {name} an Halloween verkleiden?
follow=Der Hund, dem du online folgen würdest || Welchem Hund würde {name} online folgen?
guard=Der Hund, dem du dein Haus anvertrauen würdest || Welchem Hund würde {name} das Haus anvertrauen?
firstdate=Der Hund, den du zum ersten Date mitbringen würdest || Welchen Hund würde {name} zum ersten Date mitbringen?
shoes=Der Hund, der deine besten Schuhe zerkauen dürfte || Welcher Hund dürfte {name}s beste Schuhe zerkauen?
office=Der Hund, den du jeden Tag ins Büro mitnehmen würdest || Welchen Hund würde {name} ins Büro mitnehmen?
babytalk=Der Hund, mit dem du öffentlich in Babysprache redest || Mit welchem Hund redet {name} öffentlich in Babysprache?
running=Der Hund, mit dem du joggen gehen würdest || Mit welchem Hund geht {name} joggen?
face=Der Hund, der vor dem Kaffee genau dein Gesicht hat || Welcher Hund sieht aus wie {name} vor dem Kaffee?
leftfor=Der Hund, für den man dich verlassen würde || Für welchen Hund würde man {name} verlassen?
doorbell=Der Hund, der du bist, wenn es klingelt || Welcher Hund ist {name}, wenn es klingelt?
money=Der Hund, dem du dein Geld vererben würdest || Welchem Hund würde {name} Geld vererben?
judge=Der Hund, der deine Dates verurteilen würde || Welcher Hund würde {name}s Dates verurteilen?
party=Der Hund, der sich auf Partys benimmt wie du || Welcher Hund benimmt sich auf Partys wie {name}?`,
  ),
  cats: deck(
    'Katzen',
    'tabby=Rote Tigerkatze; blackcat=Schwarze Katze; persian=Flauschige weiße Katze; siamese=Siamkatze; mainecoon=Maine Coon; ragdoll=Ragdoll; bengal=Bengalkatze; sphynx=Sphynx; scottishfold=Scottish Fold; britishshort=Britisch Kurzhaar; russianblue=Russisch Blau; calico=Glückskatze; tuxedo=Smokingkatze; graytabby=Graue Tigerkatze; tortie=Schildpattkatze; abyssinian=Abessinier; norwegian=Norwegische Waldkatze; siberian=Sibirische Katze; devonrex=Devon Rex; exotic=Exotic Shorthair; birman=Heilige Birma; savannah=Savannah; himalayan=Himalaya-Katze; burmese=Burma-Katze; munchkin=Munchkin; snowshoe=Snowshoe; egyptianmau=Ägyptische Mau',
    `adopt=Die Katze, die du heute adoptieren würdest || Welche Katze würde {name} heute adoptieren?
lap=Die Katze, die du auf dem Schoß willst || Welche Katze will {name} auf dem Schoß?
match=Die Katze, die zu deiner Persönlichkeit passt || Welche Katze passt am besten zu {name}?
roommate=Die Katze, die du als Mitbewohner willst || Welche Katze will {name} als Mitbewohner?
lastlife=Die Katze, die du in einem früheren Leben warst || Welche Katze war {name} in einem früheren Leben?
famous=Die Katze, die du auf Instagram berühmt machen würdest || Welche Katze würde {name} berühmt machen?
sleepface=Die Katze, die auf deinem Gesicht schlafen dürfte || Welche Katze dürfte auf {name}s Gesicht schlafen?
photo=Die Katze, die du im Urlaub fotografieren würdest || Welche Katze würde {name} im Urlaub fotografieren?
window=Die Katze, die du an deinem Fenster willst || Welche Katze will {name} am Fenster haben?
sweater=Die Katze, der du einen winzigen Pulli kaufen würdest || Welcher Katze würde {name} einen winzigen Pulli kaufen?
rainy=Die Katze, die du an einem verregneten Sonntag willst || Welche Katze will {name} an einem verregneten Sonntag?
mascot=Die Katze, die dein Café-Maskottchen wäre || Welche Katze würde {name} als Café-Maskottchen nehmen?
couch=Die Katze, der du das zerkratzte Sofa verzeihst || Welcher Katze würde {name} ein ruiniertes Sofa verzeihen?
secret=Die Katze, der du ein Geheimnis anvertrauen würdest || Welcher Katze würde {name} ein Geheimnis anvertrauen?
call=Die Katze, die im Videocall auf deinem Laptop sitzen dürfte || Welche Katze darf {name}s Videocall stören?
cancel=Die Katze, für die du nicht ausgehen würdest || Für welche Katze würde {name} den Abend absagen?
household=Die Katze, die deinen Haushalt führen würde || Welche Katze würde {name}s Haushalt führen?
impress=Die Katze, mit der du ein Date beeindrucken würdest || Mit welcher Katze würde {name} ein Date beeindrucken?
restingface=Die Katze, die genau dein Ruhegesicht hat || Welche Katze hat {name}s Ruhegesicht?
ignores=Die Katze, die Nachrichten ignoriert wie du || Welche Katze ignoriert Nachrichten wie {name}?
wakeup=Die Katze, als die du morgen aufwachen würdest || Als welche Katze würde {name} aufwachen?
plot=Die Katze, die am ehesten etwas gegen dich plant || Welche Katze würde etwas gegen {name} planen?
hatesdates=Die Katze, die alle deine Dates hassen würde || Welche Katze würde alle Dates von {name} hassen?
fiveat60=Die Katze, von der du mit 60 fünf hättest || Von welcher Katze hat {name} mit 60 fünf?`,
  ),
  babies: deck(
    'Welpen und Kätzchen',
    'goldenpup=Golden-Welpe; huskypup=Husky-Welpe; frenchiepup=Frenchie-Welpe; corgipup=Corgi-Welpe; labpup=Schwarzer Labrador-Welpe; doxiepup=Dackel-Welpe; pugpup=Mops-Welpe; shepherdpup=Schäferhund-Welpe; bernesepup=Berner-Welpe; aussiepup=Aussie-Welpe; tabbykit=Rotes Kätzchen; blackkit=Schwarzes Kätzchen; siamesekit=Siam-Kätzchen; calicokit=Glückskätzchen; ragdollkit=Ragdoll-Kätzchen; coonkit=Maine-Coon-Kätzchen; persiankit=Perser-Kätzchen; foldkit=Scottish-Fold-Kätzchen; sphynxkit=Sphynx-Kätzchen; tuxkit=Smoking-Kätzchen',
    `adopt=Das Tier, das du sofort mitnehmen würdest || Welches würde {name} sofort mitnehmen?
cutest=Das süßeste von allen || Welches findet {name} am süßesten?
match=Das Tier mit deiner Energie || Welches hat die Energie von {name}?
cantsayno=Das Tier, dem du nie Nein sagen könntest || Welchem könnte {name} nie Nein sagen?
baby=Das Tier, das du als Baby warst || Welches war {name} als Baby?
famous=Das Tier, das du auf Instagram berühmt machen würdest || Welches würde {name} berühmt machen?
asleep=Das Kleine, das auf deiner Brust einschlafen soll || Welches soll auf {name}s Brust einschlafen?
lockscreen=Das Kleine auf deinem Sperrbildschirm || Welches ist auf {name}s Sperrbildschirm?
fiveseconds=Das Kleine, das du im Tierheim in fünf Sekunden wählst || Welches würde {name} in fünf Sekunden wählen?
groupchat=Das Kleine, das du in den Gruppenchat schickst || Welches würde {name} in den Gruppenchat schicken?
humanname=Das Kleine, das einen Menschennamen bekäme || Welchem würde {name} einen Menschennamen wie Kevin geben?
tote=Das Kleine, das du im Stoffbeutel tragen würdest || Welches würde {name} im Stoffbeutel tragen?
threeam=Das Kleine, für das du um 3 Uhr nachts aufstehst || Für welches würde {name} um 3 Uhr nachts aufstehen?
surprise=Das Kleine, mit dem du deinen Schatz überraschst || Mit welchem würde {name} den eigenen Schatz überraschen?
destroy=Das Kleine, das deine Wohnung am schnellsten zerlegt || Welches würde {name}s Wohnung am schnellsten zerlegen?
landlord=Das Kleine, das du am Vermieter vorbeischmuggelst || Welches würde {name} am Vermieter vorbeischmuggeln?
birthday=Das Kleine, das eine Geburtstagsparty bekäme || Welches bekommt von {name} eine Geburtstagsparty?
strangers=Das Kleine, für das du mit Fremden reden würdest || Für welches würde {name} mit Fremden reden?
tantrum=Das Kleine, das Wutanfälle hat wie du || Welches hat Wutanfälle wie {name}?
hungry=Das Kleine, das du bist, wenn du Hunger hast || Welches ist {name} bei Hunger?
quitjob=Das Kleine, für das du deinen Job kündigen würdest || Für welches würde {name} den Job kündigen?
cry=Das Kleine, das dich mit einem Blick zum Weinen bringt || Welches bringt {name} mit einem Blick zum Weinen?
attention=Das Kleine, das du bist, wenn andere die Aufmerksamkeit kriegen || Welches ist {name}, wenn andere die Aufmerksamkeit kriegen?
momsfave=Das Kleine, das deine Mutter lieber hätte als dich || Welches hätte {name}s Mutter lieber als {name}?`,
  ),
  smallpets: deck(
    'Kleintiere',
    'bunny=Hase; hamster=Hamster; parrot=Papagei; goldfish=Goldfisch; turtle=Schildkröte; hedgehog=Igel; lizard=Bartagame; guineapig=Meerschweinchen; ferret=Frettchen; chinchilla=Chinchilla; cockatiel=Nymphensittich; budgie=Wellensittich; betta=Kampffisch; gecko=Leopardgecko; python=Königspython; hermitcrab=Einsiedlerkrebs; axolotl=Axolotl; tarantula=Vogelspinne; treefrog=Laubfrosch; rat=Farbratte; minipig=Minischwein; chicken=Huhn; duck=Ente',
    `adopt=Das Kleintier, das du dir heute holen würdest || Welches Kleintier würde sich {name} heute holen?
childhood=Das Haustier, das du dir als Kind gewünscht hast || Welches Haustier wollte {name} als Kind?
alive=Das Tier, das du wirklich am Leben halten könntest || Welches Tier könnte {name} am Leben halten?
match=Das Tier, das zu deiner Persönlichkeit passt || Welches Tier passt am besten zu {name}?
work=Das Tier, das du mit zur Arbeit nehmen würdest || Welches Tier würde {name} mit zur Arbeit nehmen?
lastlife=Das Tier, das du in einem früheren Leben warst || Welches Tier war {name} in einem früheren Leben?
shoulder=Das Tier, das auf deiner Schulter sitzen dürfte || Welches Tier dürfte auf {name}s Schulter sitzen?
showoff=Das Tier, das du zuerst deinen Freunden zeigst || Welches Tier würde {name} zuerst zeigen?
dorm=Das Tier, das du im Studentenzimmer wolltest || Welches Tier würde {name} im Studentenzimmer verstecken?
mansion=Das Tier, dem du ein schickes Haus bauen würdest || Welchem Tier würde {name} eine Villa bauen?
celebrity=Das Tier, das einen Promi-Namen bekäme || Welchem Tier würde {name} einen Promi-Namen geben?
hold=Das Tier, das du ohne Zögern halten würdest || Welches Tier würde {name} ohne Zögern halten?
nearbed=Das Tier, das nie in die Nähe deines Betts darf || Welches Tier darf nie in die Nähe von {name}s Bett?
annoy=Das Tier, mit dem du deine WG nerven würdest || Mit welchem Tier würde {name} die WG nerven?
lose=Das Tier, das du in einer Woche im Haus verlierst || Welches Tier würde {name} in einer Woche verlieren?
babysit=Das Tier, auf das deine besten Freunde aufpassen dürften || Auf welches Tier solltest du für {name} aufpassen?
problems=Das Tier, dem du deine Probleme erzählst || Welches Tier hört sich {name}s Probleme an?
travel=Das Tier, mit dem du durchs ganze Land reisen würdest || Mit welchem Tier würde {name} durchs ganze Land reisen?
scream=Das Tier, bei dem du schreist, wenn es ausbüxt || Bei welchem ausgebüxten Tier würde {name} schreien?
blame=Das Tier, dem du heimlich die Schuld am Chaos gibst || Welchem Tier würde {name} die Schuld am Chaos geben?
morning=Das Tier mit deiner Morgenenergie || Welches Tier hat {name}s Morgenenergie?
villain=Das Tier, das dein Schurkengehilfe wäre || Welches Tier ist {name}s Schurkengehilfe?
dealbreaker=Das Tier, das beim Date ein K.-o.-Kriterium wäre || Welches Tier wäre für {name} ein K.-o.-Kriterium?
will=Das Tier, das in deinem Testament stünde || Welches Tier steht in {name}s Testament?`,
  ),
  wildpets: deck(
    'Wilde Haustiere',
    'capybara=Wasserschwein; sloth=Faultier; fennec=Wüstenfuchs; redpanda=Roter Panda; alpaca=Alpaka; owl=Eule; otter=Otter; raccoon=Waschbär; skunk=Stinktier; penguin=Pinguin; koala=Koala; kangaroo=Känguru; tigercub=Tigerbaby; monkey=Affe; minihorse=Minipferd; goat=Zwergziege; llama=Lama; flamingo=Flamingo',
    `adopt=Das wilde Tier, das du halten würdest, wenn es erlaubt wäre || Welches wilde Tier würde {name} halten?
cuddle=Das Tier, das du zuerst knuddeln würdest || Welches Tier würde {name} zuerst knuddeln?
spirit=Dein Seelentier || Welches ist das Seelentier von {name}?
match=Das Tier, das zu deiner Persönlichkeit passt || Welches Tier passt am besten zu {name}?
lastlife=Das Tier, das du in einem früheren Leben warst || Welches Tier war {name} in einem früheren Leben?
famous=Das Tier, das du auf Instagram berühmt machen würdest || Welches Tier würde {name} berühmt machen?
zoo=Das Tier, zu dem du im Zoo zuerst rennst || Zu welchem Tier rennt {name} im Zoo zuerst?
selfie=Das Tier, mit dem du ein Selfie willst || Mit welchem Tier will {name} ein Selfie?
stuffed=Das Tier, das du als Kuscheltier kaufen würdest || Welches Tier würde {name} als Kuscheltier kaufen?
backyard=Das Tier, das in deinem Garten leben sollte || Welches Tier hätte {name} gern im Garten?
documentary=Das Tier, über das du eine Doku schauen würdest || Über welches Tier würde {name} eine Doku schauen?
feed=Das Tier, das du aus der Hand füttern willst || Welches Tier würde {name} aus der Hand füttern?
plusone=Das Tier, das du zu einer Hochzeit mitbringst || Welches Tier begleitet {name} zu einer Hochzeit?
barfight=Das Tier, das du bei einer Kneipenschlägerei im Team willst || Welches Tier will {name} bei einer Kneipenschlägerei dabeihaben?
bathtub=Das Tier, das in deiner Badewanne leben dürfte || Welches Tier dürfte in {name}s Badewanne leben?
commercial=Das Tier, das du nach einer traurigen Werbung adoptierst || Welches Tier würde {name} nach einer traurigen Werbung adoptieren?
getaway=Das Tier, das dein Fluchtauto fahren soll || Welches Tier fährt {name}s Fluchtauto?
crest=Das Tier auf deinem Familienwappen || Welches Tier ist auf {name}s Familienwappen?
beforenoon=Das Tier, das sich vormittags bewegt wie du || Welches Tier bewegt sich wie {name} am Vormittag?
foodtaken=Das Tier, das du wirst, wenn jemand dein Essen nimmt || Welches Tier ist {name}, wenn jemand das Essen klaut?
flirts=Das Tier, das flirtet wie du || Welches Tier flirtet wie {name}?
homealone=Das Tier, das du wirst, wenn niemand zu Hause ist || Welches Tier ist {name}, wenn sonst niemand zu Hause ist?
argument=Das Tier, das jeden Streit gegen dich gewinnt || Welches Tier würde einen Streit gegen {name} gewinnen?
friendssay=Das Tier, das du laut deinen Freunden bist || Welches Tier ist {name} laut Freunden?`,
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
