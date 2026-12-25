// Spanish deck text. See deckText.ts for the format.
import { deck, withItems, type DeckTexts } from './deckText.ts';

const BASE: DeckTexts = {
  colors: deck(
    'Colores',
    'cherry=Rojo cereza; burgundy=Burdeos; coral=Coral; orange=Naranja; mustard=Mostaza; yellow=Amarillo sol; lime=Lima; forest=Verde bosque; sage=Verde salvia; teal=Verde azulado; sky=Azul cielo; cobalt=Cobalto; navy=Azul marino; lavender=Lavanda; purple=Morado real; hotpink=Rosa fucsia; blush=Rosa pálido; black=Negro; white=Blanco; gray=Gris carbón; brown=Chocolate; gold=Dorado',
    `fav=Tu color favorito || ¿Cuál es el color favorito de {name}?
wear=El color que más usas || ¿Qué color usa más {name}?
wall=El color de la pared de tu cuarto || ¿Qué color de pared elegiría {name}?
car=El color de tu coche || ¿Qué color de coche elegiría {name}?
vibe=El color que va con tu vibra || ¿Qué color es la vibra de {name}?
hair=El tinte que probarías por un mes || ¿Qué tinte probaría {name}?`,
  ),
  pets: deck(
    'Mascotas',
    'golden=Golden retriever; frenchie=Bulldog francés; husky=Husky; corgi=Corgi; dachshund=Salchicha; pug=Pug; tabby=Gato atigrado; blackcat=Gato negro; persian=Gato blanco peludo; bunny=Conejo; hamster=Hámster; parrot=Loro; goldfish=Pez dorado; turtle=Tortuga; hedgehog=Erizo; lizard=Dragón barbudo',
    `adopt=La mascota que adoptarías hoy || ¿Qué mascota adoptaría {name} hoy?
childhood=La mascota que querías de niño || ¿Qué mascota quería {name} de niño?
match=La mascota que va con tu personalidad || ¿Qué mascota se parece más a {name}?
apartment=La mascota que de verdad podrías cuidar ahora || ¿Qué mascota podría cuidar {name} de verdad?
lastlife=La mascota que fuiste en otra vida || ¿Qué mascota fue {name} en otra vida?
famous=La mascota que harías famosa en Instagram || ¿Qué mascota haría famosa {name}?`,
  ),
  flowers: deck(
    'Flores',
    'rose=Rosa roja; sunflower=Girasol; tulip=Tulipán; lily=Lirio; daisy=Margarita; orchid=Orquídea; peony=Peonía; lavender=Lavanda; cherry=Flor de cerezo; lotus=Loto; hibiscus=Hibisco; hydrangea=Hortensia; dahlia=Dalia; poppy=Amapola; carnation=Clavel; wildflowers=Flores silvestres',
    `fav=Tu flor favorita || ¿Cuál es la flor favorita de {name}?
bouquet=Las flores con las que quieres que te sorprendan || ¿Con qué flores sorprenderías a {name}?
vibe=La flor que va con tu vibra || ¿Qué flor es la vibra de {name}?
garden=La flor que llenaría tu jardín || ¿Qué flor llena el jardín de {name}?
tattoo=La flor que te tatuarías || ¿Qué flor se tatuaría {name}?
wedding=La flor de tu boda soñada || ¿Qué flor hay en la boda soñada de {name}?`,
  ),
  sports: deck(
    'Deportes',
    'basketball=Baloncesto; soccer=Fútbol; football=Fútbol americano; baseball=Béisbol; tennis=Tenis; golf=Golf; hockey=Hockey; volleyball=Voleibol; boxing=Boxeo; surfing=Surf; skate=Skate; snowboard=Snowboard; swim=Natación; bowling=Bolos; pickleball=Pickleball; racing=Carreras',
    `watch=El deporte que de verdad verías || ¿Qué deporte vería {name} de verdad?
play=El deporte que jugarías este finde || ¿Qué deporte jugaría {name} este finde?
best=El deporte en el que serías el mejor || ¿En qué deporte sería mejor {name}?
pro=El deporte en el que serías pro por un día || ¿En qué deporte sería pro {name} por un día?
worst=El deporte en el que serías el peor || ¿En qué deporte sería peor {name}?
date=El deporte que elegirías para una cita || ¿Qué deporte elegiría {name} para una cita?`,
  ),
  fastfood: deck(
    'Comida rápida',
    'burger=Hamburguesa con queso; nuggets=Nuggets; chickensando=Sándwich de pollo; burrito=Burrito; tacos=Tacos; pizza=Porción de pizza; hotdog=Perrito caliente; bucket=Pollo frito; sub=Sándwich submarino; chilifries=Papas con chili y queso; onionrings=Aros de cebolla; shake=Batido; tenders=Tiras de pollo; quesadilla=Quesadilla; teriyaki=Bowl teriyaki; wings=Alitas picantes',
    `latenight=Tu pedido de madrugada || ¿Qué pide {name} de madrugada?
roadtrip=Tu pedido de viaje en carretera || ¿Qué pide {name} en un viaje en carretera?
badday=Tu pedido para un mal día || ¿Qué pide {name} después de un mal día?
share=El pedido que no compartes || ¿Qué no compartiría {name}?
last=Tu última comida de autoservicio || ¿Cuál sería la última comida de autoservicio de {name}?
hide=El pedido que escondes de tus amigos || ¿Qué pedido esconde {name} de sus amigos?`,
  ),
  breakfast: deck(
    'Desayuno',
    'pancakes=Panqueques; waffles=Gofres; frenchtoast=Torrijas; benedict=Huevos Benedict; avotoast=Tostada de aguacate; baconeggs=Huevos con tocino; burrito=Burrito de desayuno; bagel=Bagel; cereal=Cereal; parfait=Yogur con granola; oatmeal=Avena; croissant=Cruasán; acai=Bowl de açaí; chickenwaffles=Pollo con gofres; omelette=Omelette; biscuits=Biscuits con gravy',
    `weekday=Tu desayuno entre semana || ¿Qué desayuna {name} entre semana?
brunch=Tu pedido de brunch || ¿Qué pide {name} en el brunch?
hangover=Tu desayuno de resaca || ¿Cuál es el desayuno de resaca de {name}?
diner=Tu pedido en un diner a las 2 AM || ¿Qué pide {name} a las 2 AM?
bed=El desayuno en la cama que te conquista || ¿Qué desayuno en la cama conquista a {name}?
forever=El único desayuno que comerías para siempre || ¿Qué desayuno comería {name} para siempre?`,
  ),
  desserts: deck(
    'Postres',
    'chococake=Pastel de chocolate; cheesecake=Tarta de queso; sundae=Copa de helado; applepie=Pay de manzana; tiramisu=Tiramisú; cookies=Galletas; brownie=Brownie; donut=Dona; macarons=Macarons; churros=Churros; bruleee=Crème brûlée; cupcake=Cupcake; bananasplit=Banana split; keylime=Pay de limón; mochi=Mochi; cinnamonroll=Rollo de canela',
    `fav=Tu postre de siempre || ¿Cuál es el postre de siempre de {name}?
birthday=Tu postre de cumpleaños || ¿Cuál es el postre de cumpleaños de {name}?
restaurant=El postre que pides aunque estés lleno || ¿Qué pide {name} aunque esté lleno?
midnight=Tu antojo de medianoche || ¿Cuál es el antojo de medianoche de {name}?
steal=El postre que robarías de otro plato || ¿Qué postre te robaría {name}?
vibe=El postre que va con tu personalidad || ¿Qué postre se parece a {name}?`,
  ),
  drinks: deck(
    'Bebidas',
    'icedcoffee=Café helado; boba=Té de burbujas; lemonade=Limonada; cola=Refresco de cola; sparkling=Agua con gas; oj=Jugo de naranja; energy=Bebida energética; matcha=Matcha latte; smoothie=Smoothie; hotchoc=Chocolate caliente; margarita=Margarita; beer=Cerveza; wine=Vino tinto; mojito=Mojito; pinacolada=Piña colada; sweettea=Té dulce',
    `order=Tu bebida de siempre || ¿Cuál es la bebida de siempre de {name}?
summer=Tu bebida de verano || ¿Cuál es la bebida de verano de {name}?
party=Lo que tienes en la mano en una fiesta || ¿Qué tiene {name} en la mano en una fiesta?
stress=Tu bebida para el estrés || ¿Cuál es la bebida para el estrés de {name}?
desert=La única bebida en una isla desierta || ¿Qué bebida llevaría {name} a una isla desierta?
personality=La bebida que va con tu personalidad || ¿Qué bebida se parece a {name}?`,
  ),
  pizza: deck(
    'Ingredientes de pizza',
    'pepperoni=Pepperoni; sausage=Salchicha; mushroom=Champiñones; pineapple=Piña; bacon=Tocino; olives=Aceitunas negras; jalapeno=Jalapeños; onion=Cebolla; peppers=Pimientos; spinach=Espinaca; cheese=Extra queso; bbqchicken=Pollo BBQ; anchovies=Anchoas; margherita=Margarita; hothoney=Miel picante; buffalo=Pollo búfalo',
    `musthave=Tu ingrediente obligatorio || ¿Cuál es el ingrediente obligatorio de {name}?
order=Lo que pides para el grupo || ¿Qué pediría {name} para el grupo?
defend=El ingrediente que defenderías en una discusión || ¿Qué ingrediente defendería {name}?
secret=El ingrediente que amas en secreto || ¿Qué ingrediente ama {name} en secreto?
cold=La mejor fría a la mañana siguiente || ¿Cuál come {name} fría a la mañana siguiente?
personality=La pizza que va con tu personalidad || ¿Qué pizza se parece a {name}?`,
  ),
  coffee: deck(
    'Pedido de café',
    'black=Café negro; latte=Latte; cappuccino=Capuchino; icedlatte=Latte helado; coldbrew=Cold brew; espresso=Espresso; americano=Americano; caramel=Macchiato de caramelo; mocha=Moca; flatwhite=Flat white; frappe=Frappé; pumpkin=Latte de calabaza; vanilla=Café helado de vainilla; affogato=Affogato; chai=Chai latte; noCoffee=Sin café, gracias',
    `usual=Tu café de siempre || ¿Cuál es el café de siempre de {name}?
monday=Tu pedido del lunes por la mañana || ¿Qué pide {name} el lunes?
treat=Tu pedido para darte un gusto || ¿Qué pide {name} para darse un gusto?
date=Lo que pides en una cita de café || ¿Qué pide {name} en una cita de café?
allnighter=Tu combustible para una noche en vela || ¿Qué toma {name} para una noche en vela?
personality=El café que va con tu personalidad || ¿Qué café se parece a {name}?`,
  ),
  datenight: deck(
    'Noche de cita',
    'candlelit=Cena con velas; movies=Cine; bowling=Bolos; arcade=Arcade; picnic=Picnic; stargazing=Ver las estrellas; minigolf=Minigolf; cooking=Cocinar en casa; karaoke=Karaoke; comedy=Show de comedia; rooftop=Bar en una azotea; skating=Patinaje sobre hielo; concert=Concierto; beachwalk=Paseo por la playa al atardecer; escape=Escape room; drivein=Autocine',
    `first=Tu primera cita ideal || ¿Cuál es la primera cita ideal de {name}?
tonight=La cita de esta noche || ¿A dónde va {name} esta noche?
anniversary=Tu cita de aniversario || ¿Cuál es la cita de aniversario de {name}?
cheap=La mejor cita por menos de 20 || ¿Cuál es la cita barata de {name}?
nervous=La cita que más nervios te da || ¿Qué cita pone nervioso a {name}?
impress=A dónde llevas a alguien para impresionarlo || ¿A dónde va {name} para impresionar?`,
  ),
  cars: deck(
    'Coche soñado',
    'convertible=Descapotable; sedan=Sedán de lujo; truck=Camioneta elevada; muscle=Muscle car; camper=Camper; electric=Coche eléctrico; offroad=Todoterreno; supercar=Superdeportivo; lowrider=Lowrider; minivan=Minivan; motorcycle=Moto; oldpickup=Pickup antigua; suv=SUV de lujo; tiny=Coche urbano mini; tuner=Coupé tuneado; golfcart=Carrito de golf',
    `dream=Tu coche soñado || ¿Cuál es el coche soñado de {name}?
roadtrip=Tu coche para un viaje en carretera || ¿En qué coche viaja {name}?
lottery=El primer coche que compras si ganas la lotería || ¿Qué compra {name} si gana la lotería?
actually=El coche que de verdad usarías a diario || ¿Qué coche usaría {name} de verdad?
personality=El coche que va con tu personalidad || ¿Qué coche se parece a {name}?
apocalypse=Tu coche para escapar de un apocalipsis zombi || ¿En qué coche escapa {name} de los zombis?`,
  ),
  travel: deck(
    'Destino de viaje',
    'greece=Islas griegas; tokyo=Tokio; paris=París; bali=Bali; hawaii=Hawái; alps=Alpes suizos; nyc=Nueva York; iceland=Islandia; maldives=Maldivas; rome=Roma; cancun=Cancún; dubai=Dubái; machupicchu=Machu Picchu; safari=Safari; london=Londres; vegas=Las Vegas',
    `next=Tus próximas vacaciones || ¿A dónde va {name} de vacaciones?
dream=Tu destino soñado || ¿Cuál es el destino soñado de {name}?
honeymoon=Tu luna de miel || ¿Dónde es la luna de miel de {name}?
friends=El viaje con tus mejores amigos || ¿A dónde va {name} con sus amigos?
move=A dónde te mudarías mañana || ¿A dónde se mudaría {name} mañana?
solo=Tu viaje en solitario || ¿A dónde viaja {name} en solitario?`,
  ),
  movies: deck(
    'Género de cine',
    'horror=Terror; romcom=Comedia romántica; action=Acción; scifi=Ciencia ficción; fantasy=Fantasía; comedy=Comedia; animated=Animación; mystery=Misterio; superhero=Superhéroes; western=Western; musical=Musical; documentary=Documental; heist=Atracos; disaster=Catástrofes; war=Bélica; drama=Drama',
    `fav=Tu género de cine favorito || ¿Cuál es el género favorito de {name}?
friday=Lo que pones el viernes por la noche || ¿Qué pone {name} el viernes por la noche?
cry=El género que te hace llorar || ¿Qué género hace llorar a {name}?
star=El género que protagonizarías || ¿Qué género protagonizaría {name}?
life=El género que sería tu vida || ¿Qué género es la vida de {name}?
never=El género con el que te duermes || ¿Con qué género se duerme {name}?`,
  ),
  music: deck(
    'Género musical',
    'pop=Pop; hiphop=Hip-hop; rock=Rock; country=Country; edm=EDM; rnb=R&B; jazz=Jazz; classical=Clásica; reggaeton=Reguetón; metal=Metal; indie=Indie; kpop=K-pop; reggae=Reggae; punk=Punk; lofi=Lo-fi; latin=Salsa',
    `fav=Tu género favorito || ¿Cuál es el género favorito de {name}?
car=Lo que pones a todo volumen en el coche || ¿Qué pone {name} a todo volumen en el coche?
shower=Lo que cantas en la ducha || ¿Qué canta {name} en la ducha?
gym=Tu playlist del gimnasio || ¿Cuál es la playlist del gimnasio de {name}?
guilty=Tu placer culpable || ¿Cuál es el placer culpable de {name}?
band=El género que tocaría tu banda || ¿Qué toca la banda de {name}?`,
  ),
  powers: deck(
    'Superpoder',
    'fly=Volar; invisible=Invisibilidad; teleport=Teletransporte; strength=Superfuerza; time=Viajar en el tiempo; mind=Leer mentes; speed=Supervelocidad; shapeshift=Cambiar de forma; water=Respirar bajo el agua; heal=Curar; fire=Controlar el fuego; weather=Controlar el clima; xray=Visión de rayos X; freeze=Congelar el tiempo; animals=Hablar con animales; luck=Suerte infinita',
    `pick=El superpoder que elegirías || ¿Qué poder elegiría {name}?
commute=El poder que usarías para ir al trabajo || ¿Qué poder usaría {name} para ir al trabajo?
abuse=El poder del que más abusarías || ¿De qué poder abusaría {name}?
villain=Tu poder si fueras villano || ¿Cuál es el poder de villano de {name}?
date=El poder que usarías en una primera cita || ¿Qué poder usaría {name} en una cita?
secret=El poder que guardarías en secreto para siempre || ¿Qué poder guardaría {name} en secreto?`,
  ),
  shoes: deck(
    'Zapatos',
    'whitesneaker=Tenis blancos; hightop=Tenis de bota; running=Zapatillas para correr; cowboy=Botas vaqueras; combat=Botas militares; heels=Tacones; loafers=Mocasines; slides=Chanclas de pala; flipflops=Chanclas; clogs=Zuecos de espuma; chelsea=Botas Chelsea; skate=Zapatillas de skate; hiking=Botas de montaña; flats=Bailarinas; platform=Tenis de plataforma; oxfords=Zapatos de vestir',
    `everyday=Tus zapatos de todos los días || ¿Cuáles son los zapatos diarios de {name}?
closet=Los zapatos que más tienes || ¿De qué zapatos tiene más {name}?
wedding=Lo que llevarías a una boda || ¿Qué llevaría {name} a una boda?
vacation=El único par que llevas de vacaciones || ¿Qué par lleva {name} de vacaciones?
never=Los zapatos que nunca te pondrías || ¿Qué no se pondría nunca {name}?
personality=Los zapatos que van con tu personalidad || ¿Qué zapatos se parecen a {name}?`,
  ),
  sunday: deck(
    'Domingo por la mañana',
    'sleepin=Dormir hasta tarde; market=Mercado de agricultores; brunch=Brunch con amigos; run=Correr por la mañana; yoga=Yoga; book=Café y un libro; games=Videojuegos; cartoons=Caricaturas en el sofá; hike=Caminata; beach=Playa; gym=Gimnasio; clean=Limpiar la casa; golf=Golf; garden=Jardinería; bigbreakfast=Cocinar un gran desayuno; fishing=Pescar',
    `ideal=Tu domingo por la mañana ideal || ¿Cuál es el domingo ideal de {name}?
actual=Cómo es tu domingo en realidad || ¿Cómo es en realidad el domingo de {name}?
hungover=Tu domingo después de una gran noche || ¿Qué hace {name} después de una gran noche?
together=El plan de domingo que quieres con tu persona || ¿Qué domingo quiere {name} con su persona?
retired=Tu domingo a los 70 || ¿Cómo es el domingo de {name} a los 70?
pretend=Lo que dices que hiciste el domingo || ¿Qué dice {name} que hizo el domingo?`,
  ),
  holidays: deck(
    'Fiestas',
    "christmas=Navidad; halloween=Halloween; thanksgiving=Acción de Gracias; nye=Nochevieja; july4=4 de julio; valentines=San Valentín; easter=Pascua; stpatricks=San Patricio; birthday=Tu cumpleaños; hanukkah=Janucá; diwali=Diwali; lunarny=Año Nuevo Lunar; mardigras=Carnaval; dayofdead=Día de Muertos; superbowl=Domingo de Super Bowl; summer=Primer día de verano",
    `fav=Tu fiesta favorita || ¿Cuál es la fiesta favorita de {name}?
food=La fiesta con la mejor comida || ¿Qué fiesta tiene la mejor comida para {name}?
extra=La fiesta que celebras a lo grande || ¿Qué fiesta celebra {name} a lo grande?
skip=La fiesta que podrías saltarte || ¿Qué fiesta se saltaría {name}?
everyday=La fiesta que querrías cada semana || ¿Qué fiesta querría {name} cada semana?
host=La fiesta que organizarías para todos || ¿Qué fiesta organizaría {name}?`,
  ),
  houses: deck(
    'Casa soñada',
    'modern=Casa moderna de cristal; cabin=Cabaña de troncos; beachhouse=Casa en la playa; penthouse=Ático en la ciudad; farmhouse=Casa de campo; victorian=Casa victoriana; spanish=Villa española; treehouse=Casa del árbol; tiny=Casa diminuta; castle=Castillo; aframe=Cabaña en A; bungalow=Bungaló; japanese=Minimalista japonesa; lakehouse=Casa en el lago; mansion=Mansión; desert=Refugio en el desierto',
    `dream=Tu casa soñada || ¿Cuál es la casa soñada de {name}?
vacation=Tu casa de vacaciones || ¿Cuál es la casa de vacaciones de {name}?
raise=Dónde criarías a tu familia || ¿Dónde criaría {name} a su familia?
party=La casa donde harías fiestas || ¿Dónde haría fiestas {name}?
hide=Dónde te esconderías del mundo || ¿Dónde se escondería {name} del mundo?
personality=La casa que va con tu personalidad || ¿Qué casa se parece a {name}?`,
  ),
  dogs: deck(
    'Perros',
    'golden=Golden retriever; frenchie=Bulldog francés; husky=Husky; corgi=Corgi; dachshund=Salchicha; pug=Pug; bernese=Boyero de Berna; germanshep=Pastor alemán; yellowlab=Labrador dorado; blacklab=Labrador negro; chocolab=Labrador chocolate; aussie=Pastor australiano; poodle=Caniche; beagle=Beagle; bordercollie=Border collie; rottweiler=Rottweiler; shihtzu=Shih tzu; chihuahua=Chihuahua; pitbull=Pit bull; boxer=Bóxer; doberman=Dóberman; greatdane=Gran danés; cavalier=Cavalier King Charles; pomeranian=Pomerania; goldendoodle=Goldendoodle; shiba=Shiba Inu; bulldog=Bulldog inglés; yorkie=Yorkie; samoyed=Samoyedo; bostonterrier=Boston terrier',
    `adopt=El perro que adoptarías hoy || ¿Qué perro adoptaría {name} hoy?
walk=El perro que quieres en tu paseo matutino || ¿Qué perro quiere {name} para pasear?
match=El perro que va con tu personalidad || ¿Qué perro se parece más a {name}?
handle=El perro que de verdad podrías cuidar ahora || ¿Qué perro podría cuidar {name} de verdad?
lastlife=El perro que fuiste en otra vida || ¿Qué perro fue {name} en otra vida?
famous=El perro que harías famoso en Instagram || ¿Qué perro haría famoso {name}?`,
  ),
  cats: deck(
    'Gatos',
    'tabby=Gato naranja atigrado; blackcat=Gato negro; persian=Gato blanco peludo; siamese=Siamés; mainecoon=Maine Coon; ragdoll=Ragdoll; bengal=Bengalí; sphynx=Esfinge; scottishfold=Scottish fold; britishshort=Británico de pelo corto; russianblue=Azul ruso; calico=Gato calicó; tuxedo=Gato esmoquin; graytabby=Gato gris atigrado; tortie=Carey; abyssinian=Abisinio; norwegian=Bosque de Noruega; siberian=Siberiano; devonrex=Devon rex; exotic=Exótico de pelo corto; birman=Sagrado de Birmania; savannah=Savannah; himalayan=Himalayo; burmese=Burmés; munchkin=Munchkin; snowshoe=Snowshoe; egyptianmau=Mau egipcio',
    `adopt=El gato que adoptarías hoy || ¿Qué gato adoptaría {name} hoy?
lap=El gato que quieres en tu regazo || ¿Qué gato quiere {name} en su regazo?
match=El gato que va con tu personalidad || ¿Qué gato se parece más a {name}?
roommate=El gato que querrías de compañero de piso || ¿Qué gato querría {name} de compañero?
lastlife=El gato que fuiste en otra vida || ¿Qué gato fue {name} en otra vida?
famous=El gato que harías famoso en Instagram || ¿Qué gato haría famoso {name}?`,
  ),
  babies: deck(
    'Cachorros y gatitos',
    'goldenpup=Cachorro golden; huskypup=Cachorro husky; frenchiepup=Cachorro bulldog francés; corgipup=Cachorro corgi; labpup=Cachorro labrador negro; doxiepup=Cachorro salchicha; pugpup=Cachorro pug; shepherdpup=Cachorro pastor alemán; bernesepup=Cachorro boyero de Berna; aussiepup=Cachorro pastor australiano; tabbykit=Gatito naranja; blackkit=Gatito negro; siamesekit=Gatito siamés; calicokit=Gatito calicó; ragdollkit=Gatito ragdoll; coonkit=Gatito Maine Coon; persiankit=Gatito persa; foldkit=Gatito scottish fold; sphynxkit=Gatito esfinge; tuxkit=Gatito esmoquin',
    `adopt=El que te llevarías a casa ahora mismo || ¿Cuál se llevaría {name} a casa ahora?
cutest=El más tierno de todos || ¿Cuál le parece más tierno a {name}?
match=El que va con tu energía || ¿Cuál tiene la energía de {name}?
cantsayno=Al que nunca le dirías que no || ¿A cuál nunca le diría que no {name}?
baby=El que eras de bebé || ¿Cuál era {name} de bebé?
famous=El que harías famoso en Instagram || ¿Cuál haría famoso {name}?`,
  ),
  smallpets: deck(
    'Mascotas pequeñas',
    'bunny=Conejo; hamster=Hámster; parrot=Loro; goldfish=Pez dorado; turtle=Tortuga; hedgehog=Erizo; lizard=Dragón barbudo; guineapig=Cobaya; ferret=Hurón; chinchilla=Chinchilla; cockatiel=Cacatúa ninfa; budgie=Periquito; betta=Pez betta; gecko=Gecko leopardo; python=Pitón bola; hermitcrab=Cangrejo ermitaño; axolotl=Ajolote; tarantula=Tarántula; treefrog=Rana arborícola; rat=Rata mascota; minipig=Minicerdo; chicken=Gallina; duck=Pato',
    `adopt=La mascota pequeña que tendrías hoy || ¿Qué mascota pequeña tendría {name} hoy?
childhood=La mascota que querías de niño || ¿Qué mascota quería {name} de niño?
alive=La mascota que de verdad podrías mantener viva || ¿Qué mascota podría mantener viva {name}?
match=La mascota que va con tu personalidad || ¿Qué mascota se parece más a {name}?
work=La mascota que llevarías al trabajo || ¿Qué mascota llevaría {name} al trabajo?
lastlife=La mascota que fuiste en otra vida || ¿Qué mascota fue {name} en otra vida?`,
  ),
  wildpets: deck(
    'Mascotas salvajes',
    'capybara=Capibara; sloth=Perezoso; fennec=Zorro fénec; redpanda=Panda rojo; alpaca=Alpaca; owl=Búho; otter=Nutria; raccoon=Mapache; skunk=Mofeta; penguin=Pingüino; koala=Koala; kangaroo=Canguro; tigercub=Cachorro de tigre; monkey=Mono; minihorse=Caballo miniatura; goat=Cabra enana; llama=Llama; flamingo=Flamenco',
    `adopt=El animal salvaje que tendrías si fuera legal || ¿Qué animal salvaje tendría {name} de mascota?
cuddle=El animal que abrazarías primero || ¿Qué animal abrazaría primero {name}?
spirit=Tu animal espiritual || ¿Cuál es el animal espiritual de {name}?
match=El animal que va con tu personalidad || ¿Qué animal se parece más a {name}?
lastlife=El animal que fuiste en otra vida || ¿Qué animal fue {name} en otra vida?
famous=El animal que harías famoso en Instagram || ¿Qué animal haría famoso {name}?`,
  ),
};

export const DECKS_ES = withItems(BASE, {
  colors: 'mint=Menta; peach=Melocotón; turquoise=Turquesa; maroon=Granate; olive=Verde oliva; beige=Beige; silver=Plateado; magenta=Magenta; emerald=Esmeralda; rust=Óxido',
  flowers: 'plumeria=Plumeria; birdofparadise=Ave del paraíso; magnolia=Magnolia; gardenia=Gardenia; marigold=Caléndula; iris=Iris; ranunculus=Ranúnculo; protea=Protea rey; babysbreath=Paniculata; succulent=Suculenta',
  sports: 'padel=Pádel; waterpolo=Waterpolo; beachvolley=Vóley playa; spikeball=Spikeball; gymnastics=Gimnasia; cricket=Críquet; rugby=Rugby; lacrosse=Lacrosse; mma=MMA; track=Atletismo; cycling=Ciclismo; skiing=Esquí; figureskating=Patinaje artístico; climbing=Escalada; pingpong=Ping pong; badminton=Bádminton; softball=Sóftbol; discgolf=Disc golf; horseriding=Equitación; wrestling=Lucha libre',
  fastfood: 'kebab=Plato de kebab; gyro=Gyro; shawarma=Shawarma; falafel=Pita de falafel; poke=Poke bowl; ramen=Ramen; padthai=Pad thai; orangechicken=Pollo a la naranja; fishchips=Fish and chips; cheesesteak=Philly cheesesteak; cornedog=Corn dog; nachos=Nachos cargados; burritobowl=Bowl de burrito; banhmi=Bánh mì; sliders=Minihamburguesas; mozzsticks=Palitos de mozzarella; spammusubi=Spam musubi; platelunch=Plate lunch hawaiano',
  breakfast: 'huevos=Huevos rancheros; shakshuka=Shakshuka; lox=Bagel con salmón; bfsando=Sándwich de desayuno; chilaquiles=Chilaquiles; crepes=Crepes; hashbrowns=Hash browns; locomoco=Loco moco; fullenglish=Desayuno inglés; smoothiebowl=Smoothie bowl; congee=Congee; cinnamontoast=Tostada con mermelada; dutchbaby=Dutch baby; steakeggs=Bistec con huevos',
  desserts: 'gelato=Gelato; baklava=Baklava; pannacotta=Panna cotta; shortcake=Tarta de fresas; redvelvet=Red velvet; lavacake=Volcán de chocolate; cobbler=Cobbler de melocotón; funnelcake=Funnel cake; shaveice=Raspado hawaiano; malasada=Malasadas; pecanpie=Tarta de nuez pecana; eclair=Éclair; cannoli=Cannoli; flan=Flan; tresleches=Tres leches; fruittart=Tarta de frutas',
  drinks: 'espmartini=Espresso martini; oldfashioned=Old fashioned; kombucha=Kombucha; coconut=Agua de coco; arnoldpalmer=Arnold Palmer; horchata=Horchata; rootbeer=Root beer float; thaitea=Té tailandés helado; maitai=Mai tai; sangria=Sangría; spritz=Aperol spritz; seltzer=Hard seltzer; whiskey=Whisky solo; champagne=Champán; chocmilk=Batido de chocolate; icedtea=Té helado',
  pizza: 'hawaiian=Hawaiana; meatlovers=Carnívora; supreme=Suprema; veggie=Vegetal; fourcheese=Cuatro quesos; white=Pizza blanca; pesto=Pesto; cbr=Pollo, bacon y ranch; prosciutto=Prosciutto y rúcula; sausagepep=Salchicha y pimientos; detroit=Estilo Detroit; deepdish=Deep dish de Chicago; nyslice=Porción de Nueva York; macncheese=Pizza de macarrones con queso',
  coffee: 'matchalatte=Matcha latte helado; cortado=Cortado; oatlatte=Latte con avena; dirtychai=Dirty chai; vietnamese=Café vietnamita helado; nitro=Nitro cold brew; brownsugar=Espresso batido con azúcar morena; turkish=Café turco',
  datenight: 'wine=Cata de vinos; pottery=Clase de cerámica; sunsetsail=Paseo en velero al atardecer; aquarium=Acuario; amusement=Parque de atracciones; hotspring=Aguas termales; sushidate=Barra de sushi; bookstore=Librería y café',
  cars: 'jeep=Todoterreno 4x4; vintagebug=Coche burbuja retro; jdm=Deportivo de los 90; vespa=Scooter; limo=Limusina; hotrod=Hot rod; cybertruck=Camioneta futurista; dunebuggy=Buggy de arena',
  travel: 'amalfi=Costa Amalfitana; santorini=Santorini; bora=Bora Bora; seoul=Seúl; barcelona=Barcelona; banff=Banff; cappadocia=Capadocia; kyoto=Kioto; tulum=Tulum; norway=Fiordos noruegos',
  movies: 'crime=True crime; sports=Deportes; anime=Anime; period=Drama de época; zombie=Zombis; spy=Espías',
  music: 'afrobeats=Afrobeats; latinpop=Pop latino; gospel=Gospel; folk=Folk; house=House; broadway=Musicales de Broadway; grunge=Grunge; islandreggae=Música isleña',
  powers: 'clone=Clonarte; tele=Telequinesis; regen=No cansarte nunca; languages=Hablar todos los idiomas; plants=Controlar plantas; electric=Rayos; portal=Portales; tiny=Encogerte',
  shoes: 'crocs=Zuecos con charms; uggs=Botas de borrego; jordans=Zapatillas de básquet retro; birks=Sandalias de corcho; vans=Slip-ons a cuadros; docs=Botas de cuero; mules=Mules; rainboots=Botas de lluvia',
  sunday: 'church=Misa; surf=Surf al amanecer; pancakes=Desayuno de tortitas; dogpark=Parque de perros; thrift=Tiendas de segunda mano; football=Fútbol americano en la tele; crossword=Crucigrama y café; carwash=Lavar el coche',
  holidays: 'mothersday=Día de la Madre; cincodemayo=Cinco de Mayo; oktoberfest=Oktoberfest; eid=Eid; graduation=Graduación',
  houses: 'brownstone=Brownstone; ranch=Casa de rancho; mediterranean=Villa mediterránea; houseboat=Casa flotante; container=Casa contenedor; igloo=Iglú de cristal; plantation=Bungaló hawaiano; loft=Loft industrial',
});
