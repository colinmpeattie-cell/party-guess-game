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
hair=La coloration que tu testerais un mois || Quelle coloration {name} testerait ?`,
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
wedding=La fleur de ton mariage de rêve || Quelle fleur au mariage de rêve de {name} ?`,
  ),
  sports: deck(
    'Sports',
    'basketball=Basket; soccer=Football; football=Football américain; baseball=Baseball; tennis=Tennis; golf=Golf; hockey=Hockey; volleyball=Volley; boxing=Boxe; surfing=Surf; skate=Skateboard; snowboard=Snowboard; swim=Natation; bowling=Bowling; pickleball=Pickleball; racing=Course auto',
    `watch=Le sport que tu regarderais vraiment || Quel sport {name} regarderait vraiment ?
play=Le sport que tu ferais ce week-end || Quel sport {name} ferait ce week-end ?
best=Le sport où tu serais le meilleur || Dans quel sport {name} serait le meilleur ?
pro=Le sport où tu passerais pro un jour || Dans quel sport {name} passerait pro un jour ?
worst=Le sport où tu serais le pire || Dans quel sport {name} serait le pire ?
date=Le sport que tu choisirais pour un rencard || Quel sport {name} choisirait pour un rencard ?`,
  ),
  fastfood: deck(
    'Fast-food',
    'burger=Cheeseburger; nuggets=Nuggets; chickensando=Burger au poulet; burrito=Burrito; tacos=Tacos; pizza=Part de pizza; hotdog=Hot-dog; bucket=Poulet frit; sub=Sandwich sous-marin; chilifries=Frites chili fromage; onionrings=Rondelles d’oignon; shake=Milkshake; tenders=Tenders de poulet; quesadilla=Quesadilla; teriyaki=Bol teriyaki; wings=Ailes épicées',
    `latenight=Ta commande de fin de soirée || Que commande {name} tard le soir ?
roadtrip=Ta commande en road trip || Que commande {name} en road trip ?
badday=Ta commande réconfort après une sale journée || Que commande {name} après une sale journée ?
share=La commande que tu refuses de partager || Que refuserait de partager {name} ?
last=Ton dernier repas au drive || Quel serait le dernier repas au drive de {name} ?
hide=La commande que tu caches à tes amis || Quelle commande {name} cache à ses amis ?`,
  ),
  breakfast: deck(
    'Petit-déjeuner',
    'pancakes=Pancakes; waffles=Gaufres; frenchtoast=Pain perdu; benedict=Œufs Bénédicte; avotoast=Toast à l’avocat; baconeggs=Œufs bacon; burrito=Burrito du matin; bagel=Bagel; cereal=Céréales; parfait=Yaourt granola; oatmeal=Porridge; croissant=Croissant; acai=Bol d’açaï; chickenwaffles=Poulet et gaufres; omelette=Omelette; biscuits=Biscuits sauce gravy',
    `weekday=Ton petit-déj en semaine || Que mange {name} au petit-déj en semaine ?
brunch=Ta commande au brunch || Que commande {name} au brunch ?
hangover=Ton petit-déj de lendemain de soirée || Quel est le petit-déj de lendemain de soirée de {name} ?
diner=Ta commande à 2 h du matin || Que commande {name} à 2 h du matin ?
bed=Le petit-déj au lit qui te fait craquer || Quel petit-déj au lit fait craquer {name} ?
forever=Le seul petit-déj que tu mangerais toute ta vie || Quel petit-déj {name} mangerait toute sa vie ?`,
  ),
  desserts: deck(
    'Desserts',
    'chococake=Gâteau au chocolat; cheesecake=Cheesecake; sundae=Coupe glacée; applepie=Tarte aux pommes; tiramisu=Tiramisu; cookies=Cookies; brownie=Brownie; donut=Donut; macarons=Macarons; churros=Churros; bruleee=Crème brûlée; cupcake=Cupcake; bananasplit=Banana split; keylime=Tarte au citron vert; mochi=Mochi; cinnamonroll=Roulé à la cannelle',
    `fav=Ton dessert fétiche || Quel est le dessert fétiche de {name} ?
birthday=Ton dessert d’anniversaire || Quel est le dessert d’anniversaire de {name} ?
restaurant=Le dessert que tu prends même le ventre plein || Que prend {name} même le ventre plein ?
midnight=Ton envie de minuit || Quelle est l’envie de minuit de {name} ?
steal=Le dessert que tu volerais dans une assiette || Quel dessert {name} te volerait ?
vibe=Le dessert qui te ressemble || Quel dessert ressemble à {name} ?`,
  ),
  drinks: deck(
    'Boissons',
    'icedcoffee=Café glacé; boba=Bubble tea; lemonade=Limonade; cola=Cola; sparkling=Eau pétillante; oj=Jus d’orange; energy=Boisson énergisante; matcha=Matcha latte; smoothie=Smoothie; hotchoc=Chocolat chaud; margarita=Margarita; beer=Bière; wine=Vin rouge; mojito=Mojito; pinacolada=Piña colada; sweettea=Thé glacé sucré',
    `order=Ta boisson habituelle || Quelle est la boisson habituelle de {name} ?
summer=Ta boisson de l’été || Quelle est la boisson de l’été de {name} ?
party=Ce que tu tiens en soirée || Que tient {name} en soirée ?
stress=Ta boisson anti-stress || Quelle est la boisson anti-stress de {name} ?
desert=La seule boisson sur une île déserte || Quelle boisson {name} emporterait sur une île déserte ?
personality=La boisson qui te ressemble || Quelle boisson ressemble à {name} ?`,
  ),
  pizza: deck(
    'Garnitures de pizza',
    'pepperoni=Pepperoni; sausage=Saucisse; mushroom=Champignons; pineapple=Ananas; bacon=Bacon; olives=Olives noires; jalapeno=Jalapeños; onion=Oignons; peppers=Poivrons; spinach=Épinards; cheese=Supplément fromage; bbqchicken=Poulet barbecue; anchovies=Anchois; margherita=Margherita; hothoney=Miel pimenté; buffalo=Poulet buffalo',
    `musthave=Ta garniture indispensable || Quelle est la garniture indispensable de {name} ?
order=Ce que tu commandes pour le groupe || Que commanderait {name} pour le groupe ?
defend=La garniture que tu défendrais dans un débat || Quelle garniture {name} défendrait ?
secret=La garniture que tu adores en secret || Quelle garniture {name} adore en secret ?
cold=La meilleure froide le lendemain matin || Laquelle {name} mange froide le lendemain ?
personality=La pizza qui te ressemble || Quelle pizza ressemble à {name} ?`,
  ),
  coffee: deck(
    'Commande de café',
    'black=Café noir; latte=Latte; cappuccino=Cappuccino; icedlatte=Latte glacé; coldbrew=Cold brew; espresso=Espresso; americano=Americano; caramel=Macchiato caramel; mocha=Moka; flatwhite=Flat white; frappe=Frappé; pumpkin=Latte à la citrouille; vanilla=Café glacé vanille; affogato=Affogato; chai=Chai latte; noCoffee=Pas de café, merci',
    `usual=Ton café habituel || Quel est le café habituel de {name} ?
monday=Ta commande du lundi matin || Que commande {name} le lundi ?
treat=Ta commande pour te faire plaisir || Que commande {name} pour se faire plaisir ?
date=Ce que tu commandes à un rencard café || Que commande {name} à un rencard café ?
allnighter=Ton carburant pour une nuit blanche || Que boit {name} pour une nuit blanche ?
personality=Le café qui te ressemble || Quel café ressemble à {name} ?`,
  ),
  datenight: deck(
    'Soirée en amoureux',
    'candlelit=Dîner aux chandelles; movies=Cinéma; bowling=Bowling; arcade=Salle d’arcade; picnic=Pique-nique; stargazing=Observer les étoiles; minigolf=Minigolf; cooking=Cuisiner à la maison; karaoke=Karaoké; comedy=Comedy club; rooftop=Bar en rooftop; skating=Patinoire; concert=Concert; beachwalk=Balade sur la plage au coucher du soleil; escape=Escape game; drivein=Ciné en plein air en voiture',
    `first=Ton premier rencard idéal || Quel est le premier rencard idéal de {name} ?
tonight=Le rencard de ce soir || Où va {name} ce soir ?
anniversary=Ta soirée d’anniversaire de couple || Quelle est la soirée d’anniversaire de {name} ?
cheap=Le meilleur rencard pour moins de 20 € || Quel est le rencard petit budget de {name} ?
nervous=Le rencard qui te stresse le plus || Quel rencard stresse {name} ?
impress=Où tu emmènes quelqu’un pour l’impressionner || Où va {name} pour impressionner quelqu’un ?`,
  ),
  cars: deck(
    'Voiture de rêve',
    'convertible=Cabriolet; sedan=Berline de luxe; truck=Pick-up surélevé; muscle=Muscle car; camper=Van aménagé; electric=Voiture électrique; offroad=4x4; supercar=Supercar; lowrider=Lowrider; minivan=Monospace; motorcycle=Moto; oldpickup=Pick-up vintage; suv=SUV de luxe; tiny=Petite citadine; tuner=Coupé tuning; golfcart=Voiturette de golf',
    `dream=Ta voiture de rêve || Quelle est la voiture de rêve de {name} ?
roadtrip=Ta voiture de road trip || Avec quelle voiture {name} part en road trip ?
lottery=La première voiture que tu achètes si tu gagnes au loto || Qu’achète {name} après avoir gagné au loto ?
actually=La voiture que tu conduirais vraiment tous les jours || Que conduirait vraiment {name} ?
personality=La voiture qui te ressemble || Quelle voiture ressemble à {name} ?
apocalypse=Ta voiture pour fuir une apocalypse zombie || Avec quelle voiture {name} fuit les zombies ?`,
  ),
  travel: deck(
    'Destination de voyage',
    'greece=Îles grecques; tokyo=Tokyo; paris=Paris; bali=Bali; hawaii=Hawaï; alps=Alpes suisses; nyc=New York; iceland=Islande; maldives=Maldives; rome=Rome; cancun=Cancún; dubai=Dubaï; machupicchu=Machu Picchu; safari=Safari; london=Londres; vegas=Las Vegas',
    `next=Tes prochaines vacances || Où partent les prochaines vacances de {name} ?
dream=Ta destination de rêve || Quelle est la destination de rêve de {name} ?
honeymoon=Ta lune de miel || Où est la lune de miel de {name} ?
friends=Le voyage avec tes meilleurs amis || Où part {name} avec ses amis ?
move=Où tu déménagerais demain || Où {name} déménagerait demain ?
solo=Ton voyage en solo || Où part {name} en solo ?`,
  ),
  movies: deck(
    'Genre de film',
    'horror=Horreur; romcom=Comédie romantique; action=Action; scifi=Science-fiction; fantasy=Fantasy; comedy=Comédie; animated=Animation; mystery=Policier; superhero=Super-héros; western=Western; musical=Comédie musicale; documentary=Documentaire; heist=Film de casse; disaster=Film catastrophe; war=Film de guerre; drama=Drame',
    `fav=Ton genre de film préféré || Quel est le genre préféré de {name} ?
friday=Ce que tu mets le vendredi soir || Que met {name} le vendredi soir ?
cry=Le genre qui te fait pleurer || Quel genre fait pleurer {name} ?
star=Le genre dont tu serais la star || De quel genre {name} serait la star ?
life=Le genre de ta vie || Quel genre est la vie de {name} ?
never=Le genre devant lequel tu t’endors || Devant quel genre {name} s’endort ?`,
  ),
  music: deck(
    'Genre musical',
    'pop=Pop; hiphop=Hip-hop; rock=Rock; country=Country; edm=Électro; rnb=R&B; jazz=Jazz; classical=Classique; reggaeton=Reggaeton; metal=Metal; indie=Indé; kpop=K-pop; reggae=Reggae; punk=Punk; lofi=Lo-fi; latin=Salsa',
    `fav=Ton genre préféré || Quel est le genre préféré de {name} ?
car=Ce que tu mets à fond en voiture || Que met {name} à fond en voiture ?
shower=Ce que tu chantes sous la douche || Que chante {name} sous la douche ?
gym=Ta playlist de sport || Quelle est la playlist de sport de {name} ?
guilty=Ton plaisir coupable || Quel est le plaisir coupable de {name} ?
band=Le genre que jouerait ton groupe || Que joue le groupe de {name} ?`,
  ),
  powers: deck(
    'Superpouvoir',
    'fly=Voler; invisible=Invisibilité; teleport=Téléportation; strength=Super force; time=Voyager dans le temps; mind=Lire dans les pensées; speed=Super vitesse; shapeshift=Métamorphose; water=Respirer sous l’eau; heal=Guérison; fire=Contrôler le feu; weather=Contrôler la météo; xray=Vision à rayons X; freeze=Arrêter le temps; animals=Parler aux animaux; luck=Chance illimitée',
    `pick=Le superpouvoir que tu choisirais || Quel pouvoir {name} choisirait ?
commute=Le pouvoir que tu utiliserais pour aller au travail || Quel pouvoir {name} utiliserait pour aller au travail ?
abuse=Le pouvoir dont tu abuserais le plus || De quel pouvoir {name} abuserait ?
villain=Ton pouvoir si tu étais un méchant || Quel est le pouvoir de méchant de {name} ?
date=Le pouvoir que tu utiliserais à un premier rencard || Quel pouvoir {name} utiliserait à un rencard ?
secret=Le pouvoir que tu garderais secret pour toujours || Quel pouvoir {name} garderait secret ?`,
  ),
  shoes: deck(
    'Chaussures',
    'whitesneaker=Baskets blanches; hightop=Baskets montantes; running=Chaussures de running; cowboy=Bottes de cowboy; combat=Rangers; heels=Talons hauts; loafers=Mocassins; slides=Claquettes; flipflops=Tongs; clogs=Sabots en mousse; chelsea=Bottines Chelsea; skate=Chaussures de skate; hiking=Chaussures de rando; flats=Ballerines; platform=Baskets compensées; oxfords=Chaussures de ville',
    `everyday=Tes chaussures de tous les jours || Quelles sont les chaussures de tous les jours de {name} ?
closet=Les chaussures que tu as en plus grand nombre || De quelles chaussures {name} a le plus ?
wedding=Ce que tu porterais à un mariage || Que porterait {name} à un mariage ?
vacation=La seule paire que tu emportes en vacances || Quelle paire {name} emporte ?
never=Les chaussures que tu ne porterais jamais || Que ne porterait jamais {name} ?
personality=Les chaussures qui te ressemblent || Quelles chaussures ressemblent à {name} ?`,
  ),
  sunday: deck(
    'Dimanche matin',
    'sleepin=Faire la grasse matinée; market=Marché; brunch=Brunch entre amis; run=Footing; yoga=Yoga; book=Café et un livre; games=Jeux vidéo; cartoons=Dessins animés sur le canapé; hike=Randonnée; beach=Plage; gym=Salle de sport; clean=Ménage; golf=Golf; garden=Jardinage; bigbreakfast=Préparer un gros petit-déj; fishing=Pêche',
    `ideal=Ton dimanche matin idéal || Quel est le dimanche idéal de {name} ?
actual=À quoi ressemble vraiment ton dimanche || À quoi ressemble vraiment le dimanche de {name} ?
hungover=Ton dimanche après une grosse soirée || Que fait {name} après une grosse soirée ?
together=Le dimanche que tu veux avec ta moitié || Quel dimanche {name} veut avec sa moitié ?
retired=Ton dimanche à 70 ans || À quoi ressemble le dimanche de {name} à 70 ans ?
pretend=Ce que tu dis avoir fait dimanche || Que dit {name} avoir fait dimanche ?`,
  ),
  holidays: deck(
    'Fêtes',
    "christmas=Noël; halloween=Halloween; thanksgiving=Thanksgiving; nye=Réveillon du Nouvel An; july4=4 juillet; valentines=Saint-Valentin; easter=Pâques; stpatricks=Saint-Patrick; birthday=Ton anniversaire; hanukkah=Hanoukka; diwali=Diwali; lunarny=Nouvel An lunaire; mardigras=Mardi gras; dayofdead=Jour des morts; superbowl=Dimanche du Super Bowl; summer=Premier jour de l’été",
    `fav=Ta fête préférée || Quelle est la fête préférée de {name} ?
food=La fête avec la meilleure bouffe || Quelle fête a la meilleure bouffe pour {name} ?
extra=La fête pour laquelle tu fais tout en grand || Pour quelle fête {name} fait tout en grand ?
skip=La fête dont tu pourrais te passer || De quelle fête {name} pourrait se passer ?
everyday=La fête que tu voudrais chaque semaine || Quelle fête {name} voudrait chaque semaine ?
host=La fête que tu organiserais pour tout le monde || Quelle fête {name} organiserait ?`,
  ),
  houses: deck(
    'Maison de rêve',
    'modern=Maison moderne en verre; cabin=Chalet en rondins; beachhouse=Maison de plage; penthouse=Penthouse en ville; farmhouse=Ferme; victorian=Maison victorienne; spanish=Villa espagnole; treehouse=Cabane dans les arbres; tiny=Tiny house; castle=Château; aframe=Chalet en A; bungalow=Bungalow; japanese=Maison japonaise minimaliste; lakehouse=Maison au bord du lac; mansion=Manoir; desert=Refuge dans le désert',
    `dream=Ta maison de rêve || Quelle est la maison de rêve de {name} ?
vacation=Ta maison de vacances || Quelle est la maison de vacances de {name} ?
raise=Où tu élèverais ta famille || Où {name} élèverait sa famille ?
party=La maison où tu ferais la fête || Où {name} ferait la fête ?
hide=Où tu te cacherais du monde || Où {name} se cacherait du monde ?
personality=La maison qui te ressemble || Quelle maison ressemble à {name} ?`,
  ),
  dogs: deck(
    'Chiens',
    'golden=Golden retriever; frenchie=Bouledogue français; husky=Husky; corgi=Corgi; dachshund=Teckel; pug=Carlin; bernese=Bouvier bernois; germanshep=Berger allemand; yellowlab=Labrador sable; blacklab=Labrador noir; chocolab=Labrador chocolat; aussie=Berger australien; poodle=Caniche; beagle=Beagle; bordercollie=Border collie; rottweiler=Rottweiler; shihtzu=Shih tzu; chihuahua=Chihuahua; pitbull=Pit bull; boxer=Boxer; doberman=Dobermann; greatdane=Dogue allemand; cavalier=Cavalier King Charles; pomeranian=Loulou de Poméranie; goldendoodle=Goldendoodle; shiba=Shiba Inu; bulldog=Bouledogue anglais; yorkie=Yorkshire; samoyed=Samoyède; bostonterrier=Boston terrier',
    `adopt=Le chien que tu adopterais aujourd'hui || Quel chien {name} adopterait aujourd'hui ?
walk=Le chien que tu veux pour ta balade du matin || Quel chien {name} veut pour sa balade ?
match=Le chien qui te ressemble || Quel chien ressemble le plus à {name} ?
handle=Le chien que tu pourrais vraiment gérer maintenant || Quel chien {name} pourrait vraiment gérer ?
lastlife=Le chien que tu étais dans une autre vie || Quel chien était {name} dans une autre vie ?
famous=Le chien que tu rendrais célèbre sur Instagram || Quel chien {name} rendrait célèbre ?`,
  ),
  cats: deck(
    'Chats',
    'tabby=Chat roux tigré; blackcat=Chat noir; persian=Chat blanc à poils longs; siamese=Siamois; mainecoon=Maine Coon; ragdoll=Ragdoll; bengal=Bengal; sphynx=Sphynx; scottishfold=Scottish fold; britishshort=British shorthair; russianblue=Bleu russe; calico=Chat calico; tuxedo=Chat smoking; graytabby=Chat gris tigré; tortie=Écaille de tortue; abyssinian=Abyssin; norwegian=Chat des forêts norvégiennes; siberian=Sibérien; devonrex=Devon rex; exotic=Exotic shorthair; birman=Sacré de Birmanie; savannah=Savannah; himalayan=Himalayen; burmese=Burmese; munchkin=Munchkin; snowshoe=Snowshoe; egyptianmau=Mau égyptien',
    `adopt=Le chat que tu adopterais aujourd'hui || Quel chat {name} adopterait aujourd'hui ?
lap=Le chat que tu veux sur tes genoux || Quel chat {name} veut sur ses genoux ?
match=Le chat qui te ressemble || Quel chat ressemble le plus à {name} ?
roommate=Le chat que tu voudrais comme coloc || Quel chat {name} voudrait comme coloc ?
lastlife=Le chat que tu étais dans une autre vie || Quel chat était {name} dans une autre vie ?
famous=Le chat que tu rendrais célèbre sur Instagram || Quel chat {name} rendrait célèbre ?`,
  ),
  babies: deck(
    'Chiots et chatons',
    'goldenpup=Chiot golden; huskypup=Chiot husky; frenchiepup=Chiot bouledogue français; corgipup=Chiot corgi; labpup=Chiot labrador noir; doxiepup=Chiot teckel; pugpup=Chiot carlin; shepherdpup=Chiot berger allemand; bernesepup=Chiot bouvier bernois; aussiepup=Chiot berger australien; tabbykit=Chaton roux; blackkit=Chaton noir; siamesekit=Chaton siamois; calicokit=Chaton calico; ragdollkit=Chaton ragdoll; coonkit=Chaton Maine Coon; persiankit=Chaton persan; foldkit=Chaton scottish fold; sphynxkit=Chaton sphynx; tuxkit=Chaton smoking',
    `adopt=Celui que tu ramènerais à la maison tout de suite || Lequel {name} ramènerait à la maison ?
cutest=Le plus mignon de tous || Lequel {name} trouve le plus mignon ?
match=Celui qui a ton énergie || Lequel a l'énergie de {name} ?
cantsayno=Celui à qui tu ne pourrais jamais dire non || À qui {name} ne dirait jamais non ?
baby=Celui que tu étais bébé || Lequel était {name} bébé ?
famous=Celui que tu rendrais célèbre sur Instagram || Lequel {name} rendrait célèbre ?`,
  ),
  smallpets: deck(
    'Petits animaux',
    'bunny=Lapin; hamster=Hamster; parrot=Perroquet; goldfish=Poisson rouge; turtle=Tortue; hedgehog=Hérisson; lizard=Dragon barbu; guineapig=Cochon d\'Inde; ferret=Furet; chinchilla=Chinchilla; cockatiel=Calopsitte; budgie=Perruche; betta=Combattant; gecko=Gecko léopard; python=Python royal; hermitcrab=Bernard-l\'ermite; axolotl=Axolotl; tarantula=Mygale; treefrog=Rainette; rat=Rat domestique; minipig=Mini cochon; chicken=Poule; duck=Canard',
    `adopt=Le petit animal que tu prendrais aujourd'hui || Quel petit animal {name} prendrait aujourd'hui ?
childhood=L'animal que tu voulais enfant || Quel animal {name} voulait enfant ?
alive=L'animal que tu arriverais vraiment à garder en vie || Quel animal {name} garderait en vie ?
match=L'animal qui te ressemble || Quel animal ressemble le plus à {name} ?
work=L'animal que tu amènerais au travail || Quel animal {name} amènerait au travail ?
lastlife=L'animal que tu étais dans une autre vie || Quel animal était {name} dans une autre vie ?`,
  ),
  wildpets: deck(
    'Animaux sauvages',
    'capybara=Capybara; sloth=Paresseux; fennec=Fennec; redpanda=Panda roux; alpaca=Alpaga; owl=Hibou; otter=Loutre; raccoon=Raton laveur; skunk=Mouffette; penguin=Manchot; koala=Koala; kangaroo=Kangourou; tigercub=Bébé tigre; monkey=Singe; minihorse=Poney miniature; goat=Chèvre naine; llama=Lama; flamingo=Flamant rose',
    `adopt=L'animal sauvage que tu aurais si c'était légal || Quel animal sauvage {name} aurait comme animal ?
cuddle=L'animal que tu câlinerais en premier || Quel animal {name} câlinerait en premier ?
spirit=Ton animal totem || Quel est l'animal totem de {name} ?
match=L'animal qui te ressemble || Quel animal ressemble le plus à {name} ?
lastlife=L'animal que tu étais dans une autre vie || Quel animal était {name} dans une autre vie ?
famous=L'animal que tu rendrais célèbre sur Instagram || Quel animal {name} rendrait célèbre ?`,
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
  cars: 'jeep=4x4 tout-terrain; vintagebug=Coccinelle vintage; jdm=Sportive des années 90; vespa=Scooter; limo=Limousine; hotrod=Hot rod; cybertruck=Pick-up futuriste; dunebuggy=Buggy des dunes',
  travel: 'amalfi=Côte amalfitaine; santorini=Santorin; bora=Bora-Bora; seoul=Séoul; barcelona=Barcelone; banff=Banff; cappadocia=Cappadoce; kyoto=Kyoto; tulum=Tulum; norway=Fjords de Norvège',
  movies: 'crime=True crime; sports=Sport; anime=Anime; period=Film d\'époque; zombie=Zombies; spy=Espionnage',
  music: 'afrobeats=Afrobeats; latinpop=Pop latine; gospel=Gospel; folk=Folk; house=House; broadway=Comédies musicales; grunge=Grunge; islandreggae=Musique des îles',
  powers: 'clone=Te cloner; tele=Télékinésie; regen=Ne jamais être fatigué; languages=Parler toutes les langues; plants=Contrôler les plantes; electric=Foudre; portal=Portails; tiny=Rapetisser',
  shoes: 'crocs=Sabots à breloques; uggs=Bottes en peau de mouton; jordans=Baskets de basket rétro; birks=Sandales en liège; vans=Slip-ons à damier; docs=Bottes en cuir; mules=Mules; rainboots=Bottes de pluie',
  sunday: 'church=Messe; surf=Surf à l\'aube; pancakes=Petit-déj pancakes; dogpark=Parc à chiens; thrift=Friperie; football=Foot américain à la télé; crossword=Mots croisés et café; carwash=Laver la voiture',
  holidays: 'mothersday=Fête des mères; cincodemayo=Cinco de Mayo; oktoberfest=Oktoberfest; eid=Aïd; graduation=Remise des diplômes',
  houses: 'brownstone=Brownstone; ranch=Maison de plain-pied; mediterranean=Villa méditerranéenne; houseboat=Péniche; container=Maison conteneur; igloo=Igloo en verre; plantation=Bungalow hawaïen; loft=Loft industriel',
});
