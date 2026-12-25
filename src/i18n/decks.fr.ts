// French deck text. See deckText.ts for the format.
import { deck, withItems, type DeckTexts } from './deckText.ts';

const BASE: DeckTexts = {
  colors: deck(
    'Couleurs',
    'cherry=Rouge cerise; burgundy=Bordeaux; coral=Corail; orange=Orange; mustard=Moutarde; yellow=Jaune soleil; lime=Vert citron; forest=Vert forêt; sage=Vert sauge; teal=Bleu canard; sky=Bleu ciel; cobalt=Bleu cobalt; navy=Bleu marine; lavender=Lavande; purple=Violet royal; hotpink=Rose vif; blush=Rose poudré; black=Noir; white=Blanc; gray=Anthracite; brown=Chocolat; gold=Doré',
    `fav=Ta couleur préférée || Quelle est la couleur préférée de {name} ?
wear=La couleur que tu portes le plus || Quelle couleur {name} porte le plus ?
wall=La couleur des murs de ta chambre || Quelle couleur de mur choisirait {name} ?
car=La couleur de ta voiture || Quelle couleur de voiture choisirait {name} ?
vibe=La couleur qui colle à ton style || Quelle couleur représente {name} ?
hair=La coloration que tu testerais un mois || Quelle coloration {name} testerait ?
phonecase=La couleur de ta coque de téléphone || De quelle couleur est la coque de téléphone de {name} ?
nails=La couleur de tes ongles ou de tes baskets || Quelle couleur {name} choisirait pour ses ongles ou ses baskets ?
balloons=La couleur des ballons à ton anniversaire || De quelle couleur sont les ballons à l'anniversaire de {name} ?
bottle=La couleur de ta gourde || Quelle couleur de gourde achèterait {name} ?
hoodie=La couleur du sweat que tu piquerais à un ami || Quelle couleur de sweat {name} te piquerait ?
crayon=La première couleur que tu prends dans une boîte de crayons || Quel crayon {name} prend en premier ?
couch=La couleur de canapé que tu assumerais vraiment || Quelle couleur de canapé {name} assumerait ?
powerful=La couleur que tu porterais pour en imposer en réunion || Quelle couleur {name} porte pour en imposer ?
door=La couleur de ta porte d'entrée de rêve || De quelle couleur est la porte d'entrée de rêve de {name} ?
looksbest=La couleur qui te va le mieux, selon tout le monde || Quelle couleur va le mieux à {name}, selon tout le monde ?
suitcase=La couleur de valise que tu repérerais à l'aéroport || De quelle couleur est la valise de {name} ?
weddingparty=La couleur que porterait tout le cortège de ton mariage || Quelle couleur porte le cortège du mariage de {name} ?
mondaymood=La couleur de ton humeur un lundi à 9 h || De quelle couleur est l'humeur de {name} le lundi matin ?
lovelife=La couleur de ta vie amoureuse en ce moment || De quelle couleur est la vie amoureuse de {name} en ce moment ?
exsays=La couleur que ton ex choisirait pour te décrire || Quelle couleur choisirait l'ex de {name} pour décrire {name} ?
ban=La couleur que tu interdirais sur la planète || Quelle couleur {name} interdirait sur la planète ?
redflag=La couleur du signal d'alarme que tu ignores toujours || De quelle couleur est le plus gros signal d'alarme de {name} ?
aura=La couleur de ton aura après trois verres || De quelle couleur est l'aura de {name} après trois verres ?`,
  ),
  pets: deck(
    'Animaux',
    'golden=Golden retriever; frenchie=Bouledogue français; husky=Husky; corgi=Corgi; dachshund=Teckel; pug=Carlin; tabby=Chat tigré; blackcat=Chat noir; persian=Chat blanc tout doux; bunny=Lapin; hamster=Hamster; parrot=Perroquet; goldfish=Poisson rouge; turtle=Tortue; hedgehog=Hérisson; lizard=Dragon barbu',
    `adopt=L’animal que tu adopterais aujourd’hui || Quel animal {name} adopterait aujourd’hui ?
childhood=L’animal que tu voulais enfant || Quel animal {name} voulait enfant ?
match=L’animal qui te ressemble || Quel animal ressemble le plus à {name} ?
apartment=L’animal dont tu pourrais vraiment t’occuper || De quel animal {name} pourrait vraiment s’occuper ?
lastlife=L’animal que tu étais dans une autre vie || Quel animal était {name} dans une autre vie ?
famous=L’animal que tu rendrais célèbre sur Instagram || Quel animal {name} rendrait célèbre ?`,
  ),
  flowers: deck(
    'Fleurs',
    'rose=Rose rouge; sunflower=Tournesol; tulip=Tulipe; lily=Lys; daisy=Marguerite; orchid=Orchidée; peony=Pivoine; lavender=Lavande; cherry=Fleur de cerisier; lotus=Lotus; hibiscus=Hibiscus; hydrangea=Hortensia; dahlia=Dahlia; poppy=Coquelicot; carnation=Œillet; wildflowers=Fleurs des champs',
    `fav=Ta fleur préférée || Quelle est la fleur préférée de {name} ?
bouquet=Les fleurs qu’on devrait t’offrir || Avec quelles fleurs surprendre {name} ?
vibe=La fleur qui te ressemble || Quelle fleur ressemble à {name} ?
garden=La fleur qui remplirait ton jardin || Quelle fleur remplit le jardin de {name} ?
tattoo=La fleur que tu te ferais tatouer || Quelle fleur {name} se ferait tatouer ?
wedding=La fleur de ton mariage de rêve || Quelle fleur au mariage de rêve de {name} ?
table=La fleur que tu mettrais sur ta table de cuisine || Quelle fleur est sur la table de cuisine de {name} ?
smell=La fleur que tu t'arrêterais sentir || Quelle fleur {name} s'arrêterait sentir ?
photo=La fleur que tu prendrais en photo en balade || Quelle fleur {name} prendrait en photo en balade ?
mom=La fleur que tu offrirais à ta mère || Quelle fleur {name} offrirait à sa mère ?
wallpaper=La fleur que tu voudrais en fond d'écran || Quelle fleur est le fond d'écran de {name} ?
perfume=La fleur que tu choisirais pour un parfum || Quelle fleur {name} porterait en parfum ?
forgive=Les fleurs qui te feraient pardonner quelqu'un || Avec quelles fleurs {name} te pardonnerait ?
daughter=La fleur dont tu donnerais le nom à ta fille || De quelle fleur viendrait le prénom de la fille de {name} ?
kill=La plante que tu tuerais en une semaine || Laquelle {name} tuerait en une semaine ?
festival=La fleur que tu mettrais dans tes cheveux en festival || Quelle fleur {name} porterait en festival ?
crush=La fleur que tu enverrais à ton crush sans signer || Quelle fleur {name} enverrait à son crush sans signer ?
badweek=La fleur que tu t'offrirais après une sale semaine || Quelle fleur {name} s'offre après une sale semaine ?
funeral=La fleur que tu voudrais à ton enterrement || Quelle fleur {name} veut à son enterrement ?
maintenance=La fleur qui demande autant d'entretien que toi || Quelle fleur demande autant d'entretien que {name} ?
valentine=La fleur que tu détesterais recevoir à la Saint-Valentin || Quelle fleur {name} détesterait à la Saint-Valentin ?
ex=La fleur que ton ex mérite || Quelle fleur {name} enverrait à son ex ?
groupphoto=La fleur que tu es sur une photo de groupe || Quelle fleur est {name} sur une photo de groupe ?
neighbor=La fleur que tu volerais dans le jardin d'un voisin || Quelle fleur {name} volerait à un voisin ?`,
  ),
  sports: deck(
    'Sports',
    'basketball=Basket; soccer=Football; football=Football américain; baseball=Baseball; tennis=Tennis; golf=Golf; hockey=Hockey; volleyball=Volley; boxing=Boxe; surfing=Surf; skate=Skateboard; snowboard=Snowboard; swim=Natation; bowling=Bowling; pickleball=Pickleball; racing=Course auto',
    `watch=Le sport que tu regarderais vraiment || Quel sport {name} regarderait vraiment ?
play=Le sport que tu ferais ce week-end || Quel sport {name} ferait ce week-end ?
best=Le sport où tu serais le meilleur || Dans quel sport {name} serait le meilleur ?
pro=Le sport où tu passerais pro un jour || Dans quel sport {name} passerait pro un jour ?
worst=Le sport où tu serais le pire || Dans quel sport {name} serait le pire ?
date=Le sport que tu choisirais pour un rencard || Quel sport {name} choisirait pour un rencard ?
school=Le sport où tu étais au top à l'école || Dans quel sport {name} était au top à l'école ?
vacation=Le sport que tu ferais le premier jour des vacances || Quel sport {name} ferait le premier jour des vacances ?
freetickets=Le match où tu irais si les places étaient gratuites || Où irait {name} avec des places gratuites ?
outfit=Le sport avec la plus belle tenue || Quel sport a la plus belle tenue, selon {name} ?
weekly=Le sport que tu ferais avec tes amis chaque semaine || Quel sport {name} ferait avec ses amis chaque semaine ?
olympics=L'épreuve olympique que tu ne raterais jamais || Laquelle {name} ne raterait jamais à la télé ?
meetpeople=Le sport que tu commencerais juste pour rencontrer des gens || Quel sport {name} commencerait pour rencontrer des gens ?
crush=Le sport que tu ferais pour impressionner ton crush || Quel sport {name} ferait pour impressionner son crush ?
fakeinjury=Le sport que tu éviterais avec une fausse blessure || Pour quel sport {name} simulerait une blessure ?
expert=Le sport dont tu parles comme un expert || De quel sport {name} parle en expert ?
gear=Le sport pour lequel tu achèterais tout avant d'arrêter || Pour quel sport {name} achèterait tout avant d'arrêter ?
kid=Le sport que tu ferais faire à ton enfant || Quel sport {name} ferait faire à son enfant ?
hospital=Le sport qui t'enverrait à l'hôpital || Quel sport enverrait {name} à l'hôpital ?
ejected=Le sport où on t'expulserait pour contestation || Dans quel sport on expulserait {name} pour contestation ?
beatfriends=Le sport où tu battrais tous tes amis || Dans quel sport {name} te battrait ?
cry=Le sport où tu pleurerais de perdre || Dans quel sport {name} pleurerait de perdre ?
at80=Le sport que tu ferais encore à 80 ans || Quel sport {name} fait encore à 80 ans ?
enemy=Le sport que tu ferais contre ton pire ennemi || Quel sport {name} ferait contre un ennemi ?`,
  ),
  fastfood: deck(
    'Fast-food',
    'burger=Cheeseburger; nuggets=Nuggets; chickensando=Burger au poulet; burrito=Burrito; tacos=Tacos; pizza=Part de pizza; hotdog=Hot-dog; bucket=Poulet frit; sub=Sandwich sous-marin; chilifries=Frites chili fromage; onionrings=Rondelles d’oignon; shake=Milkshake; tenders=Tenders de poulet; quesadilla=Quesadilla; teriyaki=Bol teriyaki; wings=Ailes épicées',
    `latenight=Ta commande de fin de soirée || Que commande {name} tard le soir ?
roadtrip=Ta commande en road trip || Que commande {name} en road trip ?
badday=Ta commande réconfort après une sale journée || Que commande {name} après une sale journée ?
share=La commande que tu refuses de partager || Que refuserait de partager {name} ?
last=Ton dernier repas au drive || Quel serait le dernier repas au drive de {name} ?
hide=La commande que tu caches à tes amis || Quelle commande {name} cache à ses amis ?
paying=Ce que tu commandes quand quelqu'un d'autre paie || Que commande {name} quand tu paies ?
lunch=Ton déjeuner rapide un jour chargé || Quel est le déjeuner rapide de {name} un jour chargé ?
car=Ce que tu manges en voiture avant de rentrer || Que finit {name} en voiture avant de rentrer ?
beach=Ce que tu commandes après la plage || Que commande {name} après la plage ?
airport=Ce que tu mangerais dans un aéroport à 6 h du matin || Que mangerait {name} à l'aéroport à 6 h du matin ?
biggame=Ce que tu veux devant le grand match || Que mange {name} pendant le grand match ?
threeam=Ce que tu commandes à 3 h du matin après une soirée || Que commande {name} à 3 h du matin après une soirée ?
hour=Ce pour quoi tu ferais une heure de route || Pour quel plat {name} ferait une heure de route ?
firstdate=Ce que tu commandes pour manger proprement à un premier rencard || Que commande {name} à un premier rencard ?
diet=Ce que tu manges dès que ton régime est fini || Que mange {name} dès la fin d'un régime ?
everytime=Ce que tu commandes toujours au même endroit || Que commande {name} à chaque fois ?
sendback=Ce que tu renverrais si c'était raté || Que renverrait {name} si c'était raté ?
parkinglot=Ce que tu mangerais en pleurant sur un parking || Que mange {name} en pleurant sur un parking ?
lastbite=Ce pour quoi tu te battrais pour la dernière bouchée || Pour la dernière bouchée de quoi {name} se battrait avec toi ?
floor=Ce que tu mangerais par terre si personne ne regardait || Que mangerait {name} par terre si personne ne regardait ?
daily=Ce que tu mangerais chaque jour pendant un an pour de l'argent || Que mangerait {name} chaque jour pendant un an pour de l'argent ?
menuname=Ce qui porterait ton nom sur un menu || Quel plat du menu devrait s'appeler {name} ?
regret=Ce que tu regrettes de commander et recommandes toujours || Que regrette {name} avant de le recommander ?`,
  ),
  breakfast: deck(
    'Petit-déjeuner',
    'pancakes=Pancakes; waffles=Gaufres; frenchtoast=Pain perdu; benedict=Œufs Bénédicte; avotoast=Toast à l’avocat; baconeggs=Œufs bacon; burrito=Burrito du matin; bagel=Bagel; cereal=Céréales; parfait=Yaourt granola; oatmeal=Porridge; croissant=Croissant; acai=Bol d’açaï; chickenwaffles=Poulet et gaufres; omelette=Omelette; biscuits=Biscuits sauce gravy',
    `weekday=Ton petit-déj en semaine || Que mange {name} au petit-déj en semaine ?
brunch=Ta commande au brunch || Que commande {name} au brunch ?
hangover=Ton petit-déj de lendemain de soirée || Quel est le petit-déj de lendemain de soirée de {name} ?
diner=Ta commande à 2 h du matin || Que commande {name} à 2 h du matin ?
bed=Le petit-déj au lit qui te fait craquer || Quel petit-déj au lit fait craquer {name} ?
forever=Le seul petit-déj que tu mangerais toute ta vie || Quel petit-déj {name} mangerait toute sa vie ?
buffet=Ta première assiette au buffet de l'hôtel || Qu'y a-t-il dans la première assiette de {name} au buffet de l'hôtel ?
late=Ce que tu manges debout, sans avoir le temps || Que mange {name} debout, sans avoir le temps ?
birthday=Ton petit-déj d'anniversaire || Quel est le petit-déj d'anniversaire de {name} ?
childhood=Ce que tu mangeais chaque matin dans ton enfance || Que mangeait {name} chaque matin dans son enfance ?
snowday=Ton petit-déj un jour de neige || Quel est le petit-déj de {name} un jour de neige ?
sleepover=Ce que tu préparerais pour un ami qui a dormi chez toi || Que préparerait {name} pour toi après une soirée pyjama ?
dinner=Ce que tu manges le soir quand tu renonces à cuisiner || Quel petit-déj {name} mange au dîner ?
healthy=Ce que tu commandes pour avoir l'air sain || Que commande {name} pour avoir l'air sain ?
famousdiner=Ce que tu commandes quand l'endroit est connu pour ça || Que prend {name} dans un diner célèbre ?
showoff=Ce que tu cuisines quand tu veux frimer || Que cuisine {name} pour frimer ?
wakeup=Ce pour quoi tu te lèverais tôt || Pour quel petit-déj {name} se lèverait tôt ?
unfinished=Le petit-déj que tu commandes sans jamais le finir || Que commande {name} sans jamais finir ?
morningafter=Ce que tu prépares à quelqu'un le lendemain matin || Que prépare {name} le lendemain matin ?
liferightnow=Le petit-déj qui décrit ta vie en ce moment || Quel petit-déj est la vie de {name} en ce moment ?
burn=Ce que tu brûlerais au premier essai || Que brûlerait {name} au premier essai ?
inlaws=Ce que tu servirais pour impressionner tes beaux-parents || Que sert {name} pour impressionner ses beaux-parents ?
ban=Le petit-déj que tu interdirais à table || Quel petit-déj {name} interdirait ?
problems=Ce que tu manges quand tu fuis tes problèmes || Que mange {name} pour fuir ses problèmes ?`,
  ),
  desserts: deck(
    'Desserts',
    'chococake=Gâteau au chocolat; cheesecake=Cheesecake; sundae=Coupe glacée; applepie=Tarte aux pommes; tiramisu=Tiramisu; cookies=Cookies; brownie=Brownie; donut=Donut; macarons=Macarons; churros=Churros; bruleee=Crème brûlée; cupcake=Cupcake; bananasplit=Banana split; keylime=Tarte au citron vert; mochi=Mochi; cinnamonroll=Roulé à la cannelle',
    `fav=Ton dessert fétiche || Quel est le dessert fétiche de {name} ?
birthday=Ton dessert d’anniversaire || Quel est le dessert d’anniversaire de {name} ?
restaurant=Le dessert que tu prends même le ventre plein || Que prend {name} même le ventre plein ?
midnight=Ton envie de minuit || Quelle est l’envie de minuit de {name} ?
steal=Le dessert que tu volerais dans une assiette || Quel dessert {name} te volerait ?
vibe=Le dessert qui te ressemble || Quel dessert ressemble à {name} ?
truck=Ce que tu prends au camion de glaces ou à la pâtisserie || Que choisit {name} quand tous les desserts font envie ?
movienight=Ce que tu veux pour une soirée film || Que veut {name} pour une soirée film ?
grandma=Le dessert que tu demandes à ta grand-mère || Quel dessert {name} demande à sa grand-mère ?
bring=Le dessert que tu apporterais à une fête || Quel dessert {name} apporte à une fête ?
hotday=Le dessert que tu mangerais un jour de chaleur || Que mange {name} un jour de chaleur ?
snowyday=Le dessert que tu mangerais un jour de neige || Que mange {name} un jour de neige ?
breakup=Le dessert que tu mangerais après une rupture || Quel est le dessert de rupture de {name} ?
share=Le dessert que tu promets de partager, sans le faire || Quel dessert {name} promet de partager, sans le faire ?
bake=Le dessert que tu apprendrais à faire pour quelqu'un || Quel dessert {name} apprendrait à faire pour quelqu'un ?
weddingcake=Le dessert que tu servirais à la place du gâteau de mariage || Que sert {name} à la place du gâteau de mariage ?
breakfast=Le dessert que tu mangerais au petit-déj || Quel dessert {name} mangerait au petit-déj ?
fridge=Le dessert que tu cacherais au fond du frigo || Que cache {name} au fond du frigo ?
dating=Le dessert que tu serais sur un profil de rencontre || Quel dessert serait {name} sur un profil de rencontre ?
diet=Le dessert qui finirait ton régime en une seconde || Quel dessert finit le régime de {name} en une seconde ?
bathroom=Le dessert que tu mangerais aux toilettes pour ne rien donner || Que mangerait {name} aux toilettes pour ne pas partager ?
sellout=Le dessert pour lequel tu vendrais un ami || Pour quel dessert {name} te vendrait ?
pretend=Le dessert que tu fais semblant d'aimer || Quel dessert {name} fait semblant d'aimer ?
funeral=Le dessert que tu veux servir à ton enterrement || Quel dessert {name} veut servir à son enterrement ?`,
  ),
  drinks: deck(
    'Boissons',
    'icedcoffee=Café glacé; boba=Bubble tea; lemonade=Limonade; cola=Cola; sparkling=Eau pétillante; oj=Jus d’orange; energy=Boisson énergisante; matcha=Matcha latte; smoothie=Smoothie; hotchoc=Chocolat chaud; margarita=Margarita; beer=Bière; wine=Vin rouge; mojito=Mojito; pinacolada=Piña colada; sweettea=Thé glacé sucré',
    `order=Ta boisson habituelle || Quelle est la boisson habituelle de {name} ?
summer=Ta boisson de l’été || Quelle est la boisson de l’été de {name} ?
party=Ce que tu tiens en soirée || Que tient {name} en soirée ?
stress=Ta boisson anti-stress || Quelle est la boisson anti-stress de {name} ?
desert=La seule boisson sur une île déserte || Quelle boisson {name} emporterait sur une île déserte ?
personality=La boisson qui te ressemble || Quelle boisson ressemble à {name} ?
gasstation=Ce que tu prends dans une station-service || Que prend {name} dans une station-service ?
pool=Ce que tu commandes au bord de la piscine || Que commande {name} au bord de la piscine ?
burger=Ce que tu bois avec un burger || Que boit {name} avec un burger ?
home=Ce que tu veux dès que tu rentres chez toi || Que veut {name} en rentrant à la maison ?
plane=Ce que tu bois dans l'avion || Que boit {name} dans l'avion ?
fridge=Ce que tu as toujours au frigo || Qu'y a-t-il toujours dans le frigo de {name} ?
fancy=Ce que tu commandes pour avoir l'air chic || Que commande {name} pour avoir l'air chic ?
firstdate=Ce que tu commandes à un premier rencard || Que commande {name} à un premier rencard ?
twenty=Ce que tu paierais 20 dollars || Quelle boisson {name} paierait 20 dollars ?
sick=Ce que tu bois quand tu es malade sur le canapé || Que boit {name} en cas de grippe ?
driver=Ce que tu commandes quand c'est toi qui conduis || Que commande {name} les soirs où il faut conduire ?
stranger=Ce que tu commanderais pour un inconnu dans un bar || Que ferait servir {name} à un inconnu au bar ?
baddecision=Ce que tu tiens juste avant une mauvaise décision || Que tient {name} avant une mauvaise décision ?
textex=Ce que tu boirais juste avant d'écrire à ton ex || Que boit {name} avant d'écrire à son ex ?
spill=Ce que tu renverserais sur un canapé blanc || Que renverserait {name} sur un canapé blanc ?
neveragain=La boisson que tu ne toucheras plus jamais || Quelle boisson {name} ne touchera plus jamais ?
twoam=La boisson qui a ton énergie à 2 h du matin || Quelle boisson est {name} à 2 h du matin ?
giveup=Celle que tu arrêterais en dernier s'il fallait tout arrêter || Quelle boisson {name} arrêterait en dernier ?`,
  ),
  pizza: deck(
    'Garnitures de pizza',
    'pepperoni=Pepperoni; sausage=Saucisse; mushroom=Champignons; pineapple=Ananas; bacon=Bacon; olives=Olives noires; jalapeno=Jalapeños; onion=Oignons; peppers=Poivrons; spinach=Épinards; cheese=Supplément fromage; bbqchicken=Poulet barbecue; anchovies=Anchois; margherita=Margherita; hothoney=Miel pimenté; buffalo=Poulet buffalo',
    `musthave=Ta garniture indispensable || Quelle est la garniture indispensable de {name} ?
order=Ce que tu commandes pour le groupe || Que commanderait {name} pour le groupe ?
defend=La garniture que tu défendrais dans un débat || Quelle garniture {name} défendrait ?
secret=La garniture que tu adores en secret || Quelle garniture {name} adore en secret ?
cold=La meilleure froide le lendemain matin || Laquelle {name} mange froide le lendemain ?
personality=La pizza qui te ressemble || Quelle pizza ressemble à {name} ?
first=La garniture que tu demandes en premier entre amis || Quelle garniture {name} demande en premier ?
frozen=La garniture que tu mettrais sur une pizza surgelée || Quelle garniture {name} ajoute à une pizza surgelée ?
kid=La garniture que tu adorais dans ton enfance || Quelle garniture {name} adorait dans son enfance ?
double=La garniture que tu doublerais || Quelle garniture {name} doublerait ?
garlicbread=La garniture que tu mettrais sur du pain à l'ail || Quelle garniture {name} mettrait sur du pain à l'ail ?
gamenight=La garniture obligatoire pour une soirée jeux || Quelle garniture {name} veut pour une soirée jeux ?
pretend=La garniture que tu fais semblant d'aimer pour faire chic || Quelle garniture {name} fait semblant d'aimer ?
pickoff=La garniture que tu retires et laisses dans l'assiette || Quelle garniture {name} retire ?
firstdate=La garniture que tu partagerais à un premier rencard || Quelle garniture {name} commande à un premier rencard ?
extra=La garniture pour laquelle tu paierais toujours un supplément || Pour quelle garniture {name} paie toujours un supplément ?
defend2=La garniture que tu défendrais dans le groupe || Quelle garniture {name} défendrait dans le groupe ?
cold2=La garniture que tu mangerais froide le lendemain matin || Quelle garniture {name} mange froide le lendemain matin ?
friendship=La garniture qui mettrait fin à une amitié || Quelle garniture mettrait fin à une amitié avec {name} ?
bag=La garniture que tu mangerais à même le sachet à minuit || Quelle garniture {name} mange à même le sachet à minuit ?
personality2=La garniture qui est clairement ta personnalité || Quelle garniture est la personnalité de {name} ?
trick=La garniture que tu ferais manger à un ennemi par ruse || Quelle garniture {name} ferait manger à un ennemi ?
marry=La garniture que tu épouserais || Quelle garniture {name} épouserait ?
giveup=La garniture que tu abandonnerais pour toujours contre 1 000 dollars || Quelle garniture {name} abandonnerait contre 1 000 dollars ?`,
  ),
  coffee: deck(
    'Commande de café',
    'black=Café noir; latte=Latte; cappuccino=Cappuccino; icedlatte=Latte glacé; coldbrew=Cold brew; espresso=Espresso; americano=Americano; caramel=Macchiato caramel; mocha=Moka; flatwhite=Flat white; frappe=Frappé; pumpkin=Latte à la citrouille; vanilla=Café glacé vanille; affogato=Affogato; chai=Chai latte; noCoffee=Pas de café, merci',
    `usual=Ton café habituel || Quel est le café habituel de {name} ?
monday=Ta commande du lundi matin || Que commande {name} le lundi ?
treat=Ta commande pour te faire plaisir || Que commande {name} pour se faire plaisir ?
date=Ce que tu commandes à un rencard café || Que commande {name} à un rencard café ?
allnighter=Ton carburant pour une nuit blanche || Que boit {name} pour une nuit blanche ?
personality=Le café qui te ressemble || Quel café ressemble à {name} ?
monday2=Ta commande un lundi matin || Que commande {name} un lundi matin ?
hotday=Ta commande par un après-midi chaud || Que commande {name} par un après-midi chaud ?
airport=Ton café d'aéroport || Quel est le café d'aéroport de {name} ?
roadtrip=Celui que tu prendrais pour un road trip || Que commande {name} pour un road trip ?
learn=Celui que tu apprendrais à faire chez toi || Lequel {name} apprendrait à faire à la maison ?
paying=Ce que tu prends quand un ami t'invite || Que commande {name} quand tu paies ?
together=Ce que tu commandes pour avoir l'air de gérer ta vie || Que commande {name} pour avoir l'air de gérer sa vie ?
barista=Ce que tu commandes devant un barista mignon || Que commande {name} à un barista mignon ?
line=Ce pour quoi tu ferais 30 minutes de queue || Pour lequel {name} ferait 30 minutes de queue ?
tired=Ce que tu commandes après quatre heures de sommeil || Que commande {name} après quatre heures de sommeil ?
photo=Celui que tu commandes juste pour la photo || Que commande {name} juste pour la photo ?
sendback=Ce que tu renverrais si c'était mal fait || Que renverrait {name} si c'était mal fait ?
shaking=Celui qui te ferait trembler à midi || Lequel ferait trembler {name} à midi ?
teased=La commande dont tes amis se moquent || Pour quelle commande tu te moques de {name} ?
judge=Celui qui te ferait juger ton rencard || Lequel ferait que {name} juge son rencard ?
quitjob=Celui que tu boirais avant de démissionner || Que boit {name} avant de démissionner ?
before8=Celui que tu es avant 8 h || Lequel est {name} avant 8 h ?
spill=Celui que tu renverserais sur ton patron || Lequel {name} renverserait sur son patron ?`,
  ),
  datenight: deck(
    'Soirée en amoureux',
    'candlelit=Dîner aux chandelles; movies=Cinéma; bowling=Bowling; arcade=Salle d’arcade; picnic=Pique-nique; stargazing=Observer les étoiles; minigolf=Minigolf; cooking=Cuisiner à la maison; karaoke=Karaoké; comedy=Comedy club; rooftop=Bar en rooftop; skating=Patinoire; concert=Concert; beachwalk=Balade sur la plage au coucher du soleil; escape=Escape game; drivein=Ciné en plein air en voiture',
    `first=Ton premier rencard idéal || Quel est le premier rencard idéal de {name} ?
tonight=Le rencard de ce soir || Où va {name} ce soir ?
anniversary=Ta soirée d’anniversaire de couple || Quelle est la soirée d’anniversaire de {name} ?
cheap=Le meilleur rencard pour moins de 20 € || Quel est le rencard petit budget de {name} ?
nervous=Le rencard qui te stresse le plus || Quel rencard stresse {name} ?
impress=Où tu emmènes quelqu’un pour l’impressionner || Où va {name} pour impressionner quelqu’un ?
friday=Ton vendredi soir idéal avec quelqu'un qui te plaît || Quel est le rencard idéal de {name} un vendredi soir ?
shortnotice=Le rencard que tu organiserais du jour au lendemain || Quel rencard {name} organiserait du jour au lendemain ?
winter=Le rencard que tu ferais en hiver || Quel rencard {name} choisirait en hiver ?
summer=Le rencard que tu ferais en été || Quel rencard {name} choisirait en été ?
bestfriend=Le rencard que tu ferais plutôt avec ton meilleur ami || Quel rencard {name} ferait avec son meilleur ami ?
post=Le rencard que tu publierais || Quel rencard {name} publierait ?
stranger=Le premier rencard que tu accepterais d'un inconnu || Quel premier rencard {name} accepterait d'un inconnu ?
hidenerves=Le rencard que tu proposerais pour cacher ton stress || Quel rencard {name} choisit pour cacher son stress ?
anniversary2=Le rencard que tu organiserais pour un anniversaire de couple || Quel rencard {name} organise pour un anniversaire de couple ?
fall=Le rencard où tu craquerais pour quelqu'un || À quel rencard {name} craquerait pour quelqu'un ?
fight=Le rencard que tu ferais après une grosse dispute || Quel rencard {name} organiserait après une grosse dispute ?
dressup=Le rencard pour lequel tu te fais le plus chic || Pour quel rencard {name} se fait le plus chic ?
escape=Le rencard que tu fuirais par la fenêtre des toilettes || Quel rencard {name} fuirait par la fenêtre des toilettes ?
embarrass=Le rencard où tu te taperais la honte || À quel rencard {name} se taperait la honte ?
cancel=Le rencard que tu annulerais une heure avant || Quel rencard {name} annulerait une heure avant ?
ex=Le rencard où tu croiserais ton ex || Où {name} croiserait son ex ?
lie=Le rencard que tu prétendrais avoir aimé || Quel rencard {name} prétendrait avoir aimé ?
propose=Le rencard où tu ferais ta demande || À quel rencard {name} ferait sa demande ?`,
  ),
  cars: deck(
    'Voiture de rêve',
    'convertible=Cabriolet; sedan=Berline de luxe; truck=Pick-up surélevé; muscle=Muscle car; camper=Van aménagé; electric=Voiture électrique; offroad=4x4; supercar=Supercar; lowrider=Lowrider; minivan=Monospace; motorcycle=Moto; oldpickup=Pick-up vintage; suv=SUV de luxe; tiny=Petite citadine; tuner=Coupé tuning; golfcart=Voiturette de golf',
    `dream=Ta voiture de rêve || Quelle est la voiture de rêve de {name} ?
roadtrip=Ta voiture de road trip || Avec quelle voiture {name} part en road trip ?
lottery=La première voiture que tu achètes si tu gagnes au loto || Qu’achète {name} après avoir gagné au loto ?
actually=La voiture que tu conduirais vraiment tous les jours || Que conduirait vraiment {name} ?
personality=La voiture qui te ressemble || Quelle voiture ressemble à {name} ?
apocalypse=Ta voiture pour fuir une apocalypse zombie || Avec quelle voiture {name} fuit les zombies ?
roadtrip2=La voiture que tu prendrais pour traverser le pays || Avec quelle voiture {name} traverserait le pays ?
rental=La voiture que tu voudrais louer en vacances || Quelle voiture {name} louerait en vacances ?
toy=La voiture que tu avais en poster ou en jouet || Quelle voiture {name} avait en jouet ?
beach=La voiture que tu prendrais pour la plage || Avec quelle voiture {name} va à la plage ?
actually2=La voiture que tu conduirais tous les jours || Quelle voiture {name} conduirait tous les jours ?
pickup=La voiture dans laquelle tu irais chercher tes amis || Dans quelle voiture {name} vient te chercher ?
reunion=La voiture avec laquelle tu irais à une réunion d'anciens élèves || Avec quelle voiture {name} va à une réunion d'anciens élèves ?
firstdate=La voiture que tu prendrais pour un premier rencard || Avec quelle voiture {name} va à un premier rencard ?
midlife=La voiture que tu achèterais en crise de la quarantaine || Quelle voiture est la crise de la quarantaine de {name} ?
park=La voiture que tu aurais peur de garer || Quelle voiture {name} aurait peur de garer ?
teenager=La voiture que tu donnerais à ton ado || Quelle voiture {name} donnerait à un ado ?
livein=La voiture où tu vivrais un mois || Dans quelle voiture {name} vivrait un mois ?
speeding=La voiture où tu aurais le plus d'excès de vitesse || Avec quelle voiture {name} a le plus d'excès de vitesse ?
wedding=La voiture avec laquelle tu fuirais ton mariage || Avec quelle voiture {name} fuirait un mariage ?
text=La voiture qui roule comme tu envoies des messages || Quelle voiture a l'énergie de {name} ?
crash=La voiture que tu planterais la première semaine || Quelle voiture {name} planterait la première semaine ?
neverdead=La voiture où on ne te verrait jamais || Dans quelle voiture on ne verrait jamais {name} ?
cry=La voiture où tu pleurerais après le travail || Dans quelle voiture {name} pleurerait après le travail ?`,
  ),
  travel: deck(
    'Destination de voyage',
    'greece=Îles grecques; tokyo=Tokyo; paris=Paris; bali=Bali; hawaii=Hawaï; alps=Alpes suisses; nyc=New York; iceland=Islande; maldives=Maldives; rome=Rome; cancun=Cancún; dubai=Dubaï; machupicchu=Machu Picchu; safari=Safari; london=Londres; vegas=Las Vegas',
    `next=Tes prochaines vacances || Où partent les prochaines vacances de {name} ?
dream=Ta destination de rêve || Quelle est la destination de rêve de {name} ?
honeymoon=Ta lune de miel || Où est la lune de miel de {name} ?
friends=Le voyage avec tes meilleurs amis || Où part {name} avec ses amis ?
move=Où tu déménagerais demain || Où {name} déménagerait demain ?
solo=Ton voyage en solo || Où part {name} en solo ?
free=Le voyage que tu réserverais si les vols étaient gratuits || Où s'envolerait {name} aujourd'hui gratuitement ?
postcard=L'endroit d'où tu enverrais une carte postale || D'où {name} t'enverrait une carte postale ?
food=L'endroit où tu irais pour la nourriture || Où irait {name} pour la nourriture ?
parents=L'endroit où tu emmènerais tes parents || Où {name} emmènerait ses parents ?
friends2=L'endroit où tu irais avec tes meilleurs amis || Où irait {name} avec ses meilleurs amis ?
visionboard=L'endroit que tu mettrais sur ton tableau de rêves || Quel endroit est sur le tableau de rêves de {name} ?
solo2=L'endroit où tu irais sans personne || Où {name} voyagerait sans personne ?
year=L'endroit où tu vivrais pendant un an || Où {name} irait vivre un an ?
partner=L'endroit où tu emmènerais ta moitié par surprise || Où {name} emmènerait sa moitié par surprise ?
getover=L'endroit où tu irais pour oublier quelqu'un || Où va {name} pour oublier quelqu'un ?
romance=L'endroit où tu aurais un amour de vacances || Où {name} aurait un amour de vacances ?
lastday=L'endroit où tu passerais ton dernier jour de congé de l'année || Où {name} passe son dernier jour de congé de l'année ?
hide=L'endroit où tu te cacherais si tu devais disparaître || Où se cacherait {name} pour disparaître ?
passport=L'endroit où tu perdrais ton passeport || Où {name} perdrait son passeport ?
tattoo=L'endroit d'où tu reviendrais avec un tatouage || De quel voyage {name} revient avec un tatouage ?
complain=L'endroit où tu te plaindrais le plus || Où {name} se plaindrait le plus ?
neverback=L'endroit d'où tu ne reviendrais jamais || De quel voyage {name} ne reviendrait jamais ?
savings=L'endroit où tu dépenserais toutes tes économies || Où {name} dépenserait toutes ses économies ?`,
  ),
  movies: deck(
    'Genre de film',
    'horror=Horreur; romcom=Comédie romantique; action=Action; scifi=Science-fiction; fantasy=Fantasy; comedy=Comédie; animated=Animation; mystery=Policier; superhero=Super-héros; western=Western; musical=Comédie musicale; documentary=Documentaire; heist=Film de casse; disaster=Film catastrophe; war=Film de guerre; drama=Drame',
    `fav=Ton genre de film préféré || Quel est le genre préféré de {name} ?
friday=Ce que tu mets le vendredi soir || Que met {name} le vendredi soir ?
cry=Le genre qui te fait pleurer || Quel genre fait pleurer {name} ?
star=Le genre dont tu serais la star || De quel genre {name} serait la star ?
life=Le genre de ta vie || Quel genre est la vie de {name} ?
never=Le genre devant lequel tu t’endors || Devant quel genre {name} s’endort ?
sick=Ce que tu mets quand tu es malade à la maison || Que regarde {name} à la maison avec la grippe ?
flight=Ce que tu regarderais sur un long vol || Que regarde {name} sur un long vol ?
opening=Ce que tu irais voir au cinéma le soir de la sortie || Que verrait {name} le soir de la sortie ?
family=Ce que tu regarderais en famille || Que regarde {name} en famille ?
tentimes=Ce que tu pourrais regarder dix fois || Quel genre de film {name} pourrait regarder dix fois ?
sleepover=Ce que tu choisirais pour une soirée pyjama || Que choisirait {name} pour une soirée pyjama ?
never2=Ce que tu mets pour t'endormir || Que met {name} pour s'endormir ?
firstdate=Ce que tu choisirais pour un premier rencard au ciné || Que choisit {name} pour un premier rencard au ciné ?
claim=Ce que tu dis adorer sans jamais le regarder || Que dit adorer {name} sans jamais le regarder ?
cry2=Ce qui te fait toujours pleurer || Quel genre de film fait toujours pleurer {name} ?
shush=Ce pendant quoi personne n'a le droit de parler || Pendant quel film {name} te dirait chut ?
write=Ce que tu écrirais comme scénariste || Quel genre de film {name} écrirait ?
dating=Le genre de ton passé amoureux || Quel genre est le passé amoureux de {name} ?
diefirst=Le genre de film où tu mourrais en premier || Dans quel genre de film {name} mourrait en premier ?
villain=Le genre de film où tu serais le méchant || Dans quel genre de film {name} joue le méchant ?
gatherings=Le genre de tes réunions de famille || Quel genre sont les réunions de famille de {name} ?
deny=Ce que tu regardes sans l'avouer || Que regarde {name} sans l'avouer ?
vacation=Le genre de tes dernières vacances || De quel genre étaient les dernières vacances de {name} ?`,
  ),
  music: deck(
    'Genre musical',
    'pop=Pop; hiphop=Hip-hop; rock=Rock; country=Country; edm=Électro; rnb=R&B; jazz=Jazz; classical=Classique; reggaeton=Reggaeton; metal=Metal; indie=Indé; kpop=K-pop; reggae=Reggae; punk=Punk; lofi=Lo-fi; latin=Salsa',
    `fav=Ton genre préféré || Quel est le genre préféré de {name} ?
car=Ce que tu mets à fond en voiture || Que met {name} à fond en voiture ?
shower=Ce que tu chantes sous la douche || Que chante {name} sous la douche ?
gym=Ta playlist de sport || Quelle est la playlist de sport de {name} ?
guilty=Ton plaisir coupable || Quel est le plaisir coupable de {name} ?
band=Le genre que jouerait ton groupe || Que joue le groupe de {name} ?
cooking=Ce que tu mets en cuisinant || Que met {name} en cuisinant ?
morning=Ce que tu mets en premier le matin || Que met {name} en premier le matin ?
speaker=Ce que tu mets quand on te laisse l'enceinte || Que met {name} quand on lui laisse l'enceinte ?
gym2=Ce que tu écoutes à la salle de sport || Qu'écoute {name} à la salle de sport ?
parents=Ce que tes parents mettaient en voiture || Que mettaient les parents de {name} en voiture ?
live=Ce que tu irais voir en concert demain || Que verrait {name} en concert demain ?
impress=Ce que tu mets pour impressionner quelqu'un en voiture || Que met {name} pour impressionner quelqu'un en voiture ?
wedding=Ce que tu veux entendre à ton mariage || Que veut entendre {name} à son mariage ?
cleaning=Ce que tu mets quand tu fais le ménage || Que met {name} en faisant le ménage ?
skip=Ce que tu passes à chaque fois || Que passe {name} à chaque fois ?
instrument=Ce que tu apprendrais à jouer sur un instrument || Que voudrait jouer {name} sur un instrument ?
oneam=Ce que tu mets à 1 h du matin, lumières éteintes || Que met {name} à 1 h du matin, lumières éteintes ?
heartbroken=Ce que tu mets pour avoir le cœur brisé exprès || Que met {name} pour avoir le cœur brisé exprès ?
aux=Ce qui te ferait perdre le contrôle de la musique || Qu'est-ce qui ferait perdre à {name} le contrôle de la musique ?
dance=Ce qui te ferait danser devant des inconnus || Qu'est-ce qui ferait danser {name} devant des inconnus ?
hide=Ce que tu caches dans ton historique d'écoute || Que cache {name} dans son historique d'écoute ?
funeral=Ce que tu veux entendre à ton enterrement || Que veut {name} comme musique à son enterrement ?
argument=Ce qui joue dans ta tête pendant une dispute || Qu'est-ce qui joue dans la tête de {name} pendant une dispute ?`,
  ),
  powers: deck(
    'Superpouvoir',
    'fly=Voler; invisible=Invisibilité; teleport=Téléportation; strength=Super force; time=Voyager dans le temps; mind=Lire dans les pensées; speed=Super vitesse; shapeshift=Métamorphose; water=Respirer sous l’eau; heal=Guérison; fire=Contrôler le feu; weather=Contrôler la météo; xray=Vision à rayons X; freeze=Arrêter le temps; animals=Parler aux animaux; luck=Chance illimitée',
    `pick=Le superpouvoir que tu choisirais || Quel pouvoir {name} choisirait ?
commute=Le pouvoir que tu utiliserais pour aller au travail || Quel pouvoir {name} utiliserait pour aller au travail ?
abuse=Le pouvoir dont tu abuserais le plus || De quel pouvoir {name} abuserait ?
villain=Ton pouvoir si tu étais un méchant || Quel est le pouvoir de méchant de {name} ?
date=Le pouvoir que tu utiliserais à un premier rencard || Quel pouvoir {name} utiliserait à un rencard ?
secret=Le pouvoir que tu garderais secret pour toujours || Quel pouvoir {name} garderait secret ?
commute2=Le pouvoir que tu utiliserais pour aller au travail || Quel pouvoir {name} utiliserait pour aller au travail ?
kid=Le pouvoir dont tu rêvais dans ton enfance || De quel pouvoir rêvait {name} dans son enfance ?
vacation=Le pouvoir que tu utiliserais en vacances || Quel pouvoir {name} utiliserait en vacances ?
party=Le pouvoir que tu montrerais en soirée || Quel pouvoir {name} montrerait en soirée ?
oneday=Le pouvoir que tu voudrais juste un jour || Quel pouvoir {name} voudrait pour un jour ?
chores=Le pouvoir que tu utiliserais pour éviter les corvées || Quel pouvoir {name} utiliserait pour éviter les corvées ?
wedding=Le pouvoir que tu utiliserais pour fuir un mariage ennuyeux || Quel pouvoir {name} utiliserait pour fuir un mariage ennuyeux ?
partner=Le pouvoir que tu cacherais à ta moitié || Quel pouvoir {name} cacherait à sa moitié ?
rich=Le pouvoir que tu utiliserais pour devenir riche || Quel pouvoir {name} utiliserait pour devenir riche ?
arguments=Le pouvoir que tu utiliserais pour gagner chaque dispute || Quel pouvoir {name} utiliserait pour gagner une dispute ?
regret=Le pouvoir que tu regretterais d'avoir || Quel pouvoir {name} regretterait d'avoir ?
prank=Le pouvoir que tu utiliserais pour piéger tes amis || Quel pouvoir {name} utiliserait pour te piéger ?
evil=Le pouvoir qui te ferait passer du côté obscur || Quel pouvoir ferait passer {name} du côté obscur ?
ex=Le pouvoir que tu utiliserais sur ton ex || Quel pouvoir {name} utiliserait sur son ex ?
arrested=Le pouvoir qui te ferait arrêter en premier || Quel pouvoir ferait arrêter {name} en premier ?
waste=Le pouvoir que tu utiliserais pour la raison la plus bête || Quel pouvoir {name} gâcherait pour une bêtise ?
already=Le pouvoir que tu fais déjà semblant d'avoir || Quel pouvoir {name} fait déjà semblant d'avoir ?
trust=Le pouvoir que personne ne devrait te confier || Quel pouvoir ne faut-il jamais confier à {name} ?`,
  ),
  shoes: deck(
    'Chaussures',
    'whitesneaker=Baskets blanches; hightop=Baskets montantes; running=Chaussures de running; cowboy=Bottes de cowboy; combat=Rangers; heels=Talons hauts; loafers=Mocassins; slides=Claquettes; flipflops=Tongs; clogs=Sabots en mousse; chelsea=Bottines Chelsea; skate=Chaussures de skate; hiking=Chaussures de rando; flats=Ballerines; platform=Baskets compensées; oxfords=Chaussures de ville',
    `everyday=Tes chaussures de tous les jours || Quelles sont les chaussures de tous les jours de {name} ?
closet=Les chaussures que tu as en plus grand nombre || De quelles chaussures {name} a le plus ?
wedding=Ce que tu porterais à un mariage || Que porterait {name} à un mariage ?
vacation=La seule paire que tu emportes en vacances || Quelle paire {name} emporte ?
never=Les chaussures que tu ne porterais jamais || Que ne porterait jamais {name} ?
personality=Les chaussures qui te ressemblent || Quelles chaussures ressemblent à {name} ?
door=Les chaussures devant ta porte en ce moment || Quelles chaussures sont devant la porte de {name} ?
trip=Les chaussures que tu emportes à chaque voyage || Quelles chaussures {name} emporte à chaque voyage ?
summer=Les chaussures que tu porterais tout l'été || Quelles chaussures {name} porte tout l'été ?
twocolors=Les chaussures que tu achèterais en deux couleurs || Quelles chaussures {name} achèterait en deux couleurs ?
highschool=Les chaussures que tu portais le plus au lycée || Quelles chaussures {name} portait tout le temps au lycée ?
errands=Les chaussures que tu mettrais pour faire des courses || Quelles chaussures {name} met pour faire des courses ?
firstdate=Les chaussures que tu mettrais à un premier rencard || Quelles chaussures {name} met à un premier rencard ?
unworn=Les chaussures que tu achètes et ne portes jamais || Quelles chaussures {name} achète et ne porte jamais ?
ownwedding=Les chaussures que tu porterais à ton mariage || Quelles chaussures {name} porte à son mariage ?
paycheck=Les chaussures pour lesquelles tu claquerais un salaire || Pour quelles chaussures {name} claquerait un salaire ?
interview=Les chaussures que tu mettrais à un entretien d'embauche || Quelles chaussures {name} met à un entretien ?
hurt=Les chaussures que tu gardes même si elles font mal || Quelles chaussures {name} garde même si elles font mal ?
judge=Les chaussures qui te feraient juger un rencard || Pour quelles chaussures {name} jugerait un rencard ?
lose=Les chaussures que tu perdrais en soirée || Quelles chaussures {name} perdrait en soirée ?
buried=Les chaussures que tu porterais dans ta tombe || Quelles chaussures {name} porterait dans sa tombe ?
police=Les chaussures avec lesquelles tu fuirais la police || Quelles chaussures {name} porte dans une course-poursuite ?
stairs=Les chaussures avec lesquelles tu tomberais dans l'escalier || Avec quelles chaussures {name} tomberait dans l'escalier ?
breakup=Les chaussures qui te feraient rompre || Pour quelles chaussures {name} romprait ?`,
  ),
  sunday: deck(
    'Dimanche matin',
    'sleepin=Faire la grasse matinée; market=Marché; brunch=Brunch entre amis; run=Footing; yoga=Yoga; book=Café et un livre; games=Jeux vidéo; cartoons=Dessins animés sur le canapé; hike=Randonnée; beach=Plage; gym=Salle de sport; clean=Ménage; golf=Golf; garden=Jardinage; bigbreakfast=Préparer un gros petit-déj; fishing=Pêche',
    `ideal=Ton dimanche matin idéal || Quel est le dimanche idéal de {name} ?
actual=À quoi ressemble vraiment ton dimanche || À quoi ressemble vraiment le dimanche de {name} ?
hungover=Ton dimanche après une grosse soirée || Que fait {name} après une grosse soirée ?
together=Le dimanche que tu veux avec ta moitié || Quel dimanche {name} veut avec sa moitié ?
retired=Ton dimanche à 70 ans || À quoi ressemble le dimanche de {name} à 70 ans ?
pretend=Ce que tu dis avoir fait dimanche || Que dit {name} avoir fait dimanche ?
rainy=Ton dimanche quand il pleut || Que fait {name} un dimanche de pluie ?
sunny=Ton dimanche quand il fait un temps parfait || Que fait {name} un dimanche de soleil ?
kid=Ce que tu faisais le dimanche dans ton enfance || Que faisait {name} le dimanche dans son enfance ?
dayoff=Ce que tu ferais d'un jour de congé surprise || Que ferait {name} d'un jour de congé surprise ?
visit=Ce que tu ferais avec un ami en visite || Que ferait {name} avec toi en visite ?
lookforward=Ce que tu attends toute la semaine || Qu'attend {name} toute la semaine ?
hungover2=Ton dimanche après un samedi de folie || Que fait {name} après un samedi de folie ?
monday=Ce que tu fais pour ne pas penser à lundi || Que fait {name} pour ne pas penser à lundi ?
plannever=Ce que tu dis que tu feras, sans le faire || Que prévoit {name} pour dimanche sans jamais le faire ?
someonenew=Le dimanche que tu voudrais avec quelqu'un de nouveau || Que fait {name} le dimanche avec quelqu'un de nouveau ?
post=Ce que tu publierais pour avoir l'air productif || Que publierait {name} pour avoir l'air productif ?
deadphone=Ce que tu ferais si ton téléphone était à plat || Que ferait {name} avec un téléphone à plat ?
pretend2=Ce que tu prétendrais avoir fait || Que prétendrait {name} avoir fait dimanche ?
lottery=Ce que tu ferais après avoir gagné au loto samedi soir || Que fait {name} le dimanche après avoir gagné au loto ?
breakup=Ce que tu ferais pour te remettre d'une rupture || Que fait {name} le dimanche après une rupture ?
trouble=Ce qui t'attirerait des ennuis || Quel plan du dimanche attirerait des ennuis à {name} ?
terrible=Ce que tu ferais très mal || Lequel {name} ferait très mal ?
retired2=Ce que tu feras chaque dimanche à 80 ans || Que fait {name} chaque dimanche à 80 ans ?`,
  ),
  holidays: deck(
    'Fêtes',
    "christmas=Noël; halloween=Halloween; thanksgiving=Thanksgiving; nye=Réveillon du Nouvel An; july4=4 juillet; valentines=Saint-Valentin; easter=Pâques; stpatricks=Saint-Patrick; birthday=Ton anniversaire; hanukkah=Hanoukka; diwali=Diwali; lunarny=Nouvel An lunaire; mardigras=Mardi gras; dayofdead=Jour des morts; superbowl=Dimanche du Super Bowl; summer=Premier jour de l’été",
    `fav=Ta fête préférée || Quelle est la fête préférée de {name} ?
food=La fête avec la meilleure bouffe || Quelle fête a la meilleure bouffe pour {name} ?
extra=La fête pour laquelle tu fais tout en grand || Pour quelle fête {name} fait tout en grand ?
skip=La fête dont tu pourrais te passer || De quelle fête {name} pourrait se passer ?
everyday=La fête que tu voudrais chaque semaine || Quelle fête {name} voudrait chaque semaine ?
host=La fête que tu organiserais pour tout le monde || Quelle fête {name} organiserait ?
countdown=La fête dont tu comptes les jours || Quelle fête {name} attend en comptant les jours ?
music=La fête avec la meilleure musique || Quelle fête a la meilleure musique, selon {name} ?
kid=La fête que tu préférais dans ton enfance || Quelle fête {name} préférait dans son enfance ?
decorate=La fête pour laquelle tu décorerais toute la maison || Pour quelle fête {name} décore toute la maison ?
week=La fête que tu ferais durer une semaine entière || Quelle fête {name} ferait durer une semaine ?
camera=La fête avec les plus belles photos de ton téléphone || Quelle fête remplit le téléphone de {name} de photos ?
bringhome=La fête où tu présenterais quelqu'un à ta famille || À quelle fête {name} présenterait quelqu'un à sa famille ?
overspend=La fête où tu dépenses toujours trop || Pour quelle fête {name} dépense trop ?
friends=La fête que tu passerais avec tes amis plutôt qu'en famille || Quelle fête {name} préfère passer entre amis ?
late=La fête que tu gâcherais par ton retard || À quelle fête {name} arriverait en retard ?
dressup=La fête pour laquelle tu te fais le plus chic || Pour quelle fête {name} se fait le plus chic ?
world=La fête pour laquelle tu traverserais le monde || Pour quelle fête {name} traverserait le monde ?
fight=La fête qui a le plus de chances de finir en dispute || Quelle fête finirait en dispute pour {name} ?
regret=La fête que tu regrettes au réveil || Quelle fête {name} regrette au réveil ?
cancel=La fête que tu annulerais pour toujours || Quelle fête {name} annulerait pour toujours ?
dumped=La fête où tu te ferais larguer || À quelle fête {name} se ferait larguer ?
forget=La fête que tu oublierais jusqu'à la dernière minute || Quelle fête {name} oublie jusqu'à la dernière minute ?
callsick=La fête après laquelle tu te ferais porter pâle || Après quelle fête {name} se fait porter pâle ?`,
  ),
  houses: deck(
    'Maison de rêve',
    'modern=Maison moderne en verre; cabin=Chalet en rondins; beachhouse=Maison de plage; penthouse=Penthouse en ville; farmhouse=Ferme; victorian=Maison victorienne; spanish=Villa espagnole; treehouse=Cabane dans les arbres; tiny=Tiny house; castle=Château; aframe=Chalet en A; bungalow=Bungalow; japanese=Maison japonaise minimaliste; lakehouse=Maison au bord du lac; mansion=Manoir; desert=Refuge dans le désert',
    `dream=Ta maison de rêve || Quelle est la maison de rêve de {name} ?
vacation=Ta maison de vacances || Quelle est la maison de vacances de {name} ?
raise=Où tu élèverais ta famille || Où {name} élèverait sa famille ?
party=La maison où tu ferais la fête || Où {name} ferait la fête ?
hide=Où tu te cacherais du monde || Où {name} se cacherait du monde ?
personality=La maison qui te ressemble || Quelle maison ressemble à {name} ?
kid=La maison que tu dessinais dans ton enfance || De quelle maison rêvait {name} dans son enfance ?
weekend=La maison que tu louerais un week-end entre amis || Quelle maison {name} louerait un week-end entre amis ?
summer=La maison où tu passerais l'été || Où {name} passe l'été ?
winter=La maison où tu passerais l'hiver || Où {name} passe l'hiver ?
party2=La maison où tu ferais une fête || Dans quelle maison {name} ferait une fête ?
stopcar=La maison qui te ferait arrêter la voiture || Pour quelle maison {name} arrêterait la voiture ?
raise2=La maison où tu élèverais une famille || Dans quelle maison {name} élèverait une famille ?
bestfriend=La maison que tu achèterais avec ton meilleur ami || Quelle maison {name} achèterait avec son meilleur ami ?
clean=La maison que tu n'arriverais jamais à garder propre || Quelle maison {name} n'arriverait jamais à garder propre ?
debt=La maison pour laquelle tu t'endetterais || Pour quelle maison {name} s'endetterait ?
retire=La maison où tu passerais ta retraite || Où {name} passe sa retraite ?
datehome=La maison où tu ramènerais un rencard || Dans quelle maison {name} ramènerait un rencard ?
ghost=La maison où tu verrais un fantôme, c'est sûr || Dans quelle maison {name} verrait un fantôme ?
zombie=La maison où tu survivrais à une apocalypse zombie || Où {name} survit à une apocalypse zombie ?
ex=La maison que tu achèterais pour rendre ton ex jaloux || Quelle maison {name} achèterait pour rendre jaloux un ex ?
crazy=La maison qui te ferait craquer après une semaine sans personne || Quelle maison ferait craquer {name} après une semaine sans personne ?
neighbors=La maison où tes voisins te détesteraient || Où les voisins détesteraient {name} ?
haunt=La maison que tu hanterais || Quelle maison {name} hanterait ?`,
  ),
  dogs: deck(
    'Chiens',
    'golden=Golden retriever; frenchie=Bouledogue français; husky=Husky; corgi=Corgi; dachshund=Teckel; pug=Carlin; bernese=Bouvier bernois; germanshep=Berger allemand; yellowlab=Labrador sable; blacklab=Labrador noir; chocolab=Labrador chocolat; aussie=Berger australien; poodle=Caniche; beagle=Beagle; bordercollie=Border collie; rottweiler=Rottweiler; shihtzu=Shih tzu; chihuahua=Chihuahua; pitbull=Pit bull; boxer=Boxer; doberman=Dobermann; greatdane=Dogue allemand; cavalier=Cavalier King Charles; pomeranian=Loulou de Poméranie; goldendoodle=Goldendoodle; shiba=Shiba Inu; bulldog=Bouledogue anglais; yorkie=Yorkshire; samoyed=Samoyède; bostonterrier=Boston terrier',
    `adopt=Le chien que tu adopterais aujourd'hui || Quel chien {name} adopterait aujourd'hui ?
walk=Le chien que tu veux pour ta balade du matin || Quel chien {name} veut pour sa balade ?
match=Le chien qui te ressemble || Quel chien ressemble le plus à {name} ?
handle=Le chien que tu pourrais vraiment gérer maintenant || Quel chien {name} pourrait vraiment gérer ?
lastlife=Le chien que tu étais dans une autre vie || Quel chien était {name} dans une autre vie ?
famous=Le chien que tu rendrais célèbre sur Instagram || Quel chien {name} rendrait célèbre ?
street=Le chien que tu t'arrêterais caresser dans la rue || Quel chien {name} s'arrêterait caresser dans la rue ?
bed=Le chien que tu voudrais dans ton lit || Quel chien {name} laisse dormir sur son lit ?
beach=Le chien que tu emmènerais à la plage || Quel chien {name} emmènerait à la plage ?
ageten=Le chien que tu voulais à dix ans || Quel chien {name} réclamait à dix ans ?
halloween=Le chien que tu déguiserais pour Halloween || Quel chien {name} déguiserait pour Halloween ?
follow=Le chien que tu suivrais sur les réseaux || Quel chien {name} suivrait sur les réseaux ?
guard=Le chien à qui tu confierais la garde de ta maison || À quel chien {name} confierait la garde de la maison ?
firstdate=Le chien que tu emmènerais à un premier rencard || Quel chien {name} emmènerait à un premier rencard ?
shoes=Le chien à qui tu pardonnerais de mâcher tes plus belles chaussures || Quel chien pourrait mâcher les plus belles chaussures de {name} ?
office=Le chien que tu emmènerais au bureau tous les jours || Quel chien {name} emmènerait au bureau ?
babytalk=Le chien à qui tu parlerais comme à un bébé en public || À quel chien {name} parlerait comme à un bébé en public ?
running=Le chien que tu choisirais pour aller courir || Avec quel chien {name} va courir ?
face=Le chien qui a exactement ta tête avant le café || Quel chien a la tête de {name} avant le café ?
leftfor=Le chien pour qui ta moitié te quitterait || Pour quel chien on quitterait {name} ?
doorbell=Le chien que tu serais si on sonnait à la porte || Quel chien est {name} quand on sonne à la porte ?
money=Le chien à qui tu laisserais ton argent || À quel chien {name} laisserait son argent ?
judge=Le chien qui jugerait tes choix amoureux || Quel chien jugerait les choix amoureux de {name} ?
party=Le chien qui se comporte comme toi en soirée || Quel chien se comporte comme {name} en soirée ?`,
  ),
  cats: deck(
    'Chats',
    'tabby=Chat roux tigré; blackcat=Chat noir; persian=Chat blanc à poils longs; siamese=Siamois; mainecoon=Maine Coon; ragdoll=Ragdoll; bengal=Bengal; sphynx=Sphynx; scottishfold=Scottish fold; britishshort=British shorthair; russianblue=Bleu russe; calico=Chat calico; tuxedo=Chat smoking; graytabby=Chat gris tigré; tortie=Écaille de tortue; abyssinian=Abyssin; norwegian=Chat des forêts norvégiennes; siberian=Sibérien; devonrex=Devon rex; exotic=Exotic shorthair; birman=Sacré de Birmanie; savannah=Savannah; himalayan=Himalayen; burmese=Burmese; munchkin=Munchkin; snowshoe=Snowshoe; egyptianmau=Mau égyptien',
    `adopt=Le chat que tu adopterais aujourd'hui || Quel chat {name} adopterait aujourd'hui ?
lap=Le chat que tu veux sur tes genoux || Quel chat {name} veut sur ses genoux ?
match=Le chat qui te ressemble || Quel chat ressemble le plus à {name} ?
roommate=Le chat que tu voudrais comme coloc || Quel chat {name} voudrait comme coloc ?
lastlife=Le chat que tu étais dans une autre vie || Quel chat était {name} dans une autre vie ?
famous=Le chat que tu rendrais célèbre sur Instagram || Quel chat {name} rendrait célèbre ?
sleepface=Le chat que tu laisserais dormir sur ton visage || Quel chat pourrait dormir sur le visage de {name} ?
photo=Le chat que tu prendrais en photo en vacances || Quel chat {name} prendrait en photo en vacances ?
window=Le chat que tu voudrais à ta fenêtre || Quel chat {name} veut à sa fenêtre ?
sweater=Le chat à qui tu achèterais un mini pull || À quel chat {name} achèterait un mini pull ?
rainy=Le chat que tu voudrais un dimanche de pluie || Quel chat {name} veut un dimanche de pluie ?
mascot=Le chat que tu choisirais comme mascotte de café || Quel chat {name} prendrait comme mascotte de café ?
couch=Le chat à qui tu pardonnerais de griffer le canapé || À quel chat {name} pardonnerait de ruiner le canapé ?
secret=Le chat à qui tu confierais un secret || À quel chat {name} confierait un secret ?
call=Le chat que tu laisserais s'asseoir sur ton ordi en plein appel || Quel chat peut interrompre l'appel vidéo de {name} ?
cancel=Le chat que tu choisirais plutôt qu'une soirée || Pour quel chat {name} annulerait une soirée ?
household=Le chat qui ferait la loi chez toi || Quel chat ferait la loi chez {name} ?
impress=Le chat que tu choisirais pour impressionner un rencard || Avec quel chat {name} impressionnerait un rencard ?
restingface=Le chat qui a exactement ta tête au repos || Quel chat a la tête au repos de {name} ?
ignores=Le chat qui ignore les messages comme toi || Quel chat ignore les messages comme {name} ?
wakeup=Le chat que tu serais si tu te réveillais en chat demain || Quel chat serait {name} au réveil ?
plot=Le chat le plus susceptible de comploter contre toi || Quel chat comploterait contre {name} ?
hatesdates=Le chat qui détesterait tous tes rencards || Quel chat détesterait tous les rencards de {name} ?
fiveat60=Le chat que tu aurais en cinq exemplaires à 60 ans || Quel chat {name} aura en cinq exemplaires à 60 ans ?`,
  ),
  babies: deck(
    'Chiots et chatons',
    'goldenpup=Chiot golden; huskypup=Chiot husky; frenchiepup=Chiot bouledogue français; corgipup=Chiot corgi; labpup=Chiot labrador noir; doxiepup=Chiot teckel; pugpup=Chiot carlin; shepherdpup=Chiot berger allemand; bernesepup=Chiot bouvier bernois; aussiepup=Chiot berger australien; tabbykit=Chaton roux; blackkit=Chaton noir; siamesekit=Chaton siamois; calicokit=Chaton calico; ragdollkit=Chaton ragdoll; coonkit=Chaton Maine Coon; persiankit=Chaton persan; foldkit=Chaton scottish fold; sphynxkit=Chaton sphynx; tuxkit=Chaton smoking',
    `adopt=Celui que tu ramènerais à la maison tout de suite || Lequel {name} ramènerait à la maison ?
cutest=Le plus mignon de tous || Lequel {name} trouve le plus mignon ?
match=Celui qui a ton énergie || Lequel a l'énergie de {name} ?
cantsayno=Celui à qui tu ne pourrais jamais dire non || À qui {name} ne dirait jamais non ?
baby=Celui que tu étais bébé || Lequel était {name} bébé ?
famous=Celui que tu rendrais célèbre sur Instagram || Lequel {name} rendrait célèbre ?
asleep=Celui que tu voudrais endormi sur ta poitrine || Lequel {name} voudrait endormi sur sa poitrine ?
lockscreen=Celui que tu mettrais en écran de verrouillage || Lequel est sur l'écran de verrouillage de {name} ?
fiveseconds=Celui que tu choisirais au refuge en cinq secondes || Lequel {name} choisirait en cinq secondes ?
groupchat=Celui que tu enverrais dans le groupe || Lequel {name} enverrait dans le groupe ?
humanname=Celui à qui tu donnerais un prénom très humain || Auquel {name} donnerait un prénom humain comme Kevin ?
tote=Celui que tu porterais dans un tote bag || Lequel {name} porterait dans un tote bag ?
threeam=Celui pour qui tu te lèverais à 3 h du matin || Pour lequel {name} se lèverait à 3 h du matin ?
surprise=Celui que tu offrirais par surprise à ta moitié || Avec lequel {name} surprendrait sa moitié ?
destroy=Celui qui détruirait ton appart le plus vite || Lequel détruirait l'appart de {name} le plus vite ?
landlord=Celui que tu cacherais à ton propriétaire || Lequel {name} cacherait à son propriétaire ?
birthday=Celui pour qui tu ferais une fête d'anniversaire || Lequel a droit à une fête d'anniversaire de {name} ?
strangers=Celui qui te ferait parler à des inconnus || Lequel ferait parler {name} à des inconnus ?
tantrum=Celui qui pique une crise comme toi || Lequel pique une crise comme {name} ?
hungry=Celui que tu deviens quand tu as faim || Lequel est {name} quand la faim arrive ?
quitjob=Celui pour qui tu quitterais ton boulot || Pour lequel {name} quitterait son boulot ?
cry=Celui qui te ferait pleurer d'un regard || Lequel ferait pleurer {name} d'un regard ?
attention=Celui que tu deviens quand quelqu'un d'autre a l'attention || Lequel est {name} quand quelqu'un d'autre a l'attention ?
momsfave=Celui que ta mère aimerait plus que toi || Lequel la mère de {name} aimerait plus que {name} ?`,
  ),
  smallpets: deck(
    'Petits animaux',
    'bunny=Lapin; hamster=Hamster; parrot=Perroquet; goldfish=Poisson rouge; turtle=Tortue; hedgehog=Hérisson; lizard=Dragon barbu; guineapig=Cochon d\'Inde; ferret=Furet; chinchilla=Chinchilla; cockatiel=Calopsitte; budgie=Perruche; betta=Combattant; gecko=Gecko léopard; python=Python royal; hermitcrab=Bernard-l\'ermite; axolotl=Axolotl; tarantula=Mygale; treefrog=Rainette; rat=Rat domestique; minipig=Mini cochon; chicken=Poule; duck=Canard',
    `adopt=Le petit animal que tu prendrais aujourd'hui || Quel petit animal {name} prendrait aujourd'hui ?
childhood=L'animal que tu voulais enfant || Quel animal {name} voulait enfant ?
alive=L'animal que tu arriverais vraiment à garder en vie || Quel animal {name} garderait en vie ?
match=L'animal qui te ressemble || Quel animal ressemble le plus à {name} ?
work=L'animal que tu amènerais au travail || Quel animal {name} amènerait au travail ?
lastlife=L'animal que tu étais dans une autre vie || Quel animal était {name} dans une autre vie ?
shoulder=L'animal que tu laisserais voyager sur ton épaule || Quel animal voyagerait sur l'épaule de {name} ?
showoff=L'animal que tu montrerais en premier à tes amis || Quel animal {name} montrerait en premier ?
dorm=L'animal que tu voudrais dans ta chambre d'étudiant || Quel animal {name} cacherait dans une chambre d'étudiant ?
mansion=L'animal à qui tu ferais une maison de luxe || Pour quel animal {name} construirait un manoir ?
celebrity=L'animal à qui tu donnerais un nom de star || À quel animal {name} donnerait un nom de star ?
hold=L'animal que tu prendrais dans tes mains sans hésiter || Quel animal {name} prendrait dans ses mains sans hésiter ?
nearbed=L'animal que tu ne laisserais jamais près de ton lit || Quel animal {name} ne laisserait jamais près du lit ?
annoy=L'animal que tu prendrais pour embêter ton coloc || Avec quel animal {name} embêterait son coloc ?
lose=L'animal que tu perdrais chez toi en une semaine || Quel animal {name} perdrait en une semaine ?
babysit=L'animal que tu ferais garder à ton meilleur ami || Quel animal {name} te demanderait de garder ?
problems=L'animal à qui tu raconterais tes problèmes || Quel animal écoute tous les problèmes de {name} ?
travel=L'animal avec qui tu traverserais le pays || Avec quel animal {name} traverserait le pays ?
scream=L'animal qui te ferait hurler s'il s'échappait || Quel animal en liberté ferait hurler {name} ?
blame=L'animal que tu accuserais du bazar || Quel animal {name} accuserait du bazar ?
morning=L'animal qui a ton énergie du matin || Quel animal a l'énergie de {name} le matin ?
villain=L'animal que tu aurais comme complice de méchant || Quel animal est le complice de {name} dans le crime ?
dealbreaker=L'animal qui serait rédhibitoire pour un rencard || Quel animal serait rédhibitoire pour {name} ?
will=L'animal que tu mettrais dans ton testament || Quel animal est dans le testament de {name} ?`,
  ),
  wildpets: deck(
    'Animaux sauvages',
    'capybara=Capybara; sloth=Paresseux; fennec=Fennec; redpanda=Panda roux; alpaca=Alpaga; owl=Hibou; otter=Loutre; raccoon=Raton laveur; skunk=Mouffette; penguin=Manchot; koala=Koala; kangaroo=Kangourou; tigercub=Bébé tigre; monkey=Singe; minihorse=Poney miniature; goat=Chèvre naine; llama=Lama; flamingo=Flamant rose',
    `adopt=L'animal sauvage que tu aurais si c'était légal || Quel animal sauvage {name} aurait comme animal ?
cuddle=L'animal que tu câlinerais en premier || Quel animal {name} câlinerait en premier ?
spirit=Ton animal totem || Quel est l'animal totem de {name} ?
match=L'animal qui te ressemble || Quel animal ressemble le plus à {name} ?
lastlife=L'animal que tu étais dans une autre vie || Quel animal était {name} dans une autre vie ?
famous=L'animal que tu rendrais célèbre sur Instagram || Quel animal {name} rendrait célèbre ?
zoo=L'animal que tu irais voir en premier au zoo || Quel animal {name} va voir en premier au zoo ?
selfie=L'animal avec qui tu voudrais un selfie || Avec quel animal {name} veut un selfie ?
stuffed=L'animal que tu achèterais en peluche || Quel animal {name} achèterait en peluche ?
backyard=L'animal que tu voudrais dans ton jardin || Quel animal {name} voudrait dans son jardin ?
documentary=L'animal dont tu regarderais un documentaire || Sur quel animal {name} regarderait un documentaire ?
feed=L'animal que tu voudrais nourrir à la main || Quel animal {name} nourrirait à la main ?
plusone=L'animal que tu emmènerais à un mariage || Quel animal accompagne {name} à un mariage ?
barfight=L'animal que tu voudrais avec toi dans une bagarre de bar || Quel animal {name} veut à ses côtés dans une bagarre de bar ?
bathtub=L'animal que tu laisserais vivre dans ta baignoire || Quel animal pourrait vivre dans la baignoire de {name} ?
commercial=L'animal que tu adopterais après une pub triste || Quel animal {name} adopterait après une pub triste ?
getaway=L'animal que tu voudrais au volant pour ta fuite || Quel animal conduit la voiture de fuite de {name} ?
crest=L'animal que tu mettrais sur ton blason familial || Quel animal est sur le blason familial de {name} ?
beforenoon=L'animal qui bouge comme toi avant midi || Quel animal bouge comme {name} avant midi ?
foodtaken=L'animal que tu deviens quand on te prend ta nourriture || Quel animal est {name} quand on lui prend sa nourriture ?
flirts=L'animal qui drague comme toi || Quel animal drague comme {name} ?
homealone=L'animal que tu deviens sans personne à la maison || Quel animal est {name} sans personne à la maison ?
argument=L'animal qui te battrait dans une dispute || Quel animal battrait {name} dans une dispute ?
friendssay=L'animal que tu es selon tes amis || Quel animal est {name} selon ses amis ?`,
  ),
};

export const DECKS_FR = withItems(BASE, {
  colors: 'mint=Menthe; peach=Pêche; turquoise=Turquoise; maroon=Bordeaux foncé; olive=Vert olive; beige=Beige; silver=Argent; magenta=Magenta; emerald=Émeraude; rust=Rouille',
  flowers: 'plumeria=Frangipanier; birdofparadise=Oiseau de paradis; magnolia=Magnolia; gardenia=Gardénia; marigold=Souci; iris=Iris; ranunculus=Renoncule; protea=Protéa royale; babysbreath=Gypsophile; succulent=Plante grasse',
  sports: 'padel=Padel; waterpolo=Water-polo; beachvolley=Beach-volley; spikeball=Spikeball; gymnastics=Gymnastique; cricket=Cricket; rugby=Rugby; lacrosse=Crosse; mma=MMA; track=Athlétisme; cycling=Cyclisme; skiing=Ski; figureskating=Patinage artistique; climbing=Escalade; pingpong=Ping-pong; badminton=Badminton; softball=Softball; discgolf=Disc golf; horseriding=Équitation; wrestling=Lutte',
  fastfood: 'kebab=Assiette kebab; gyro=Gyros; shawarma=Shawarma; falafel=Pita falafel; poke=Poke bowl; ramen=Ramen; padthai=Pad thaï; orangechicken=Poulet à l\'orange; fishchips=Fish and chips; cheesesteak=Philly cheesesteak; cornedog=Corn dog; nachos=Nachos garnis; burritobowl=Bowl burrito; banhmi=Bánh mì; sliders=Mini burgers; mozzsticks=Bâtonnets de mozzarella; spammusubi=Spam musubi; platelunch=Plate lunch hawaïen',
  breakfast: 'huevos=Huevos rancheros; shakshuka=Chakchouka; lox=Bagel au saumon; bfsando=Sandwich du matin; chilaquiles=Chilaquiles; crepes=Crêpes; hashbrowns=Galettes de pommes de terre; locomoco=Loco moco; fullenglish=Petit-déj anglais; smoothiebowl=Smoothie bowl; congee=Congee; cinnamontoast=Tartine de confiture; dutchbaby=Dutch baby; steakeggs=Steak et œufs',
  desserts: 'gelato=Gelato; baklava=Baklava; pannacotta=Panna cotta; shortcake=Fraisier; redvelvet=Red velvet; lavacake=Mi-cuit au chocolat; cobbler=Cobbler aux pêches; funnelcake=Funnel cake; shaveice=Glace pilée hawaïenne; malasada=Malasadas; pecanpie=Tarte aux noix de pécan; eclair=Éclair; cannoli=Cannoli; flan=Flan; tresleches=Tres leches; fruittart=Tarte aux fruits',
  drinks: 'espmartini=Espresso martini; oldfashioned=Old fashioned; kombucha=Kombucha; coconut=Eau de coco; arnoldpalmer=Arnold Palmer; horchata=Horchata; rootbeer=Root beer float; thaitea=Thé thaï glacé; maitai=Mai tai; sangria=Sangria; spritz=Spritz; seltzer=Hard seltzer; whiskey=Whisky sec; champagne=Champagne; chocmilk=Lait chocolaté; icedtea=Thé glacé',
  pizza: 'hawaiian=Hawaïenne; meatlovers=Carnivore; supreme=Suprême; veggie=Végétarienne; fourcheese=Quatre fromages; white=Pizza blanche; pesto=Pesto; cbr=Poulet bacon ranch; prosciutto=Jambon cru et roquette; sausagepep=Saucisse et poivrons; detroit=Style Detroit; deepdish=Deep dish de Chicago; nyslice=Part new-yorkaise; macncheese=Pizza mac and cheese',
  coffee: 'matchalatte=Matcha latte glacé; cortado=Cortado; oatlatte=Latte au lait d\'avoine; dirtychai=Dirty chai; vietnamese=Café glacé vietnamien; nitro=Nitro cold brew; brownsugar=Espresso secoué au sucre brun; turkish=Café turc',
  datenight: 'wine=Dégustation de vin; pottery=Cours de poterie; sunsetsail=Voilier au coucher du soleil; aquarium=Aquarium; amusement=Parc d\'attractions; hotspring=Sources chaudes; sushidate=Comptoir à sushis; bookstore=Librairie et café',
  cars: 'jeep=4x4 tout-terrain; vintagebug=Bulle rétro; jdm=Sportive des années 90; vespa=Scooter; limo=Limousine; hotrod=Hot rod; cybertruck=Pick-up futuriste; dunebuggy=Buggy des dunes',
  travel: 'amalfi=Côte amalfitaine; santorini=Santorin; bora=Bora-Bora; seoul=Séoul; barcelona=Barcelone; banff=Banff; cappadocia=Cappadoce; kyoto=Kyoto; tulum=Tulum; norway=Fjords de Norvège',
  movies: 'crime=True crime; sports=Sport; anime=Anime; period=Film d\'époque; zombie=Zombies; spy=Espionnage',
  music: 'afrobeats=Afrobeats; latinpop=Pop latine; gospel=Gospel; folk=Folk; house=House; broadway=Comédies musicales; grunge=Grunge; islandreggae=Musique des îles',
  powers: 'clone=Te cloner; tele=Télékinésie; regen=Ne jamais être fatigué; languages=Parler toutes les langues; plants=Contrôler les plantes; electric=Foudre; portal=Portails; tiny=Rapetisser',
  shoes: 'crocs=Sabots à breloques; uggs=Bottes en peau de mouton; jordans=Baskets de basket rétro; birks=Sandales en liège; vans=Slip-ons à damier; docs=Bottes en cuir; mules=Mules; rainboots=Bottes de pluie',
  sunday: 'church=Messe; surf=Surf à l\'aube; pancakes=Petit-déj pancakes; dogpark=Parc à chiens; thrift=Friperie; football=Foot américain à la télé; crossword=Mots croisés et café; carwash=Laver la voiture',
  holidays: 'mothersday=Fête des mères; cincodemayo=Cinco de Mayo; oktoberfest=Oktoberfest; eid=Aïd; graduation=Remise des diplômes',
  houses: 'brownstone=Brownstone; ranch=Maison de plain-pied; mediterranean=Villa méditerranéenne; houseboat=Péniche; container=Maison conteneur; igloo=Igloo en verre; plantation=Bungalow hawaïen; loft=Loft industriel',
});
