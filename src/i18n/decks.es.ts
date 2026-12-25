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
hair=El tinte que probarías por un mes || ¿Qué tinte probaría {name}?
phonecase=El color de la funda de tu celular || ¿De qué color es la funda del celular de {name}?
nails=El color con el que te pintarías las uñas o los tenis || ¿De qué color se pintaría {name} las uñas o los tenis?
balloons=El color de los globos en tu fiesta de cumpleaños || ¿De qué color son los globos en el cumple de {name}?
bottle=El color de tu botella de agua || ¿De qué color compraría {name} su botella de agua?
hoodie=El color de la sudadera que le robarías a un amigo || ¿De qué color es la sudadera que te robaría {name}?
crayon=El primer color que agarras de una caja de crayones || ¿Qué crayón agarra primero {name}?
couch=El color de sofá con el que sí te comprometerías || ¿Con qué color de sofá se comprometería {name}?
powerful=El color que usarías para verte con poder en una reunión || ¿Qué color usa {name} para sentir poder?
door=El color de la puerta de tus sueños || ¿De qué color es la puerta soñada de {name}?
looksbest=El color que mejor te queda, según todos || ¿Qué color dicen todos que le queda mejor a {name}?
suitcase=El color de maleta que verías de lejos en el aeropuerto || ¿De qué color es la maleta de {name}?
weddingparty=El color con el que vestirías a todo el cortejo de tu boda || ¿De qué color va el cortejo de la boda de {name}?
mondaymood=El color de tu humor un lunes a las 9 de la mañana || ¿De qué color es el humor de {name} un lunes por la mañana?
lovelife=El color de tu vida amorosa ahora mismo || ¿De qué color es la vida amorosa de {name} ahora mismo?
exsays=El color con el que te describiría tu ex || ¿Qué color diría su ex que es {name}?
ban=El color que prohibirías en todo el planeta || ¿Qué color prohibiría {name} en todo el planeta?
redflag=El color de esa señal de alerta que sigues ignorando || ¿De qué color es la mayor señal de alerta de {name}?
aura=El color de tu aura después de tres copas || ¿De qué color es el aura de {name} después de tres copas?`,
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
wedding=La flor de tu boda soñada || ¿Qué flor hay en la boda soñada de {name}?
table=La flor que pondrías en la mesa de tu cocina || ¿Qué flor hay en la mesa de la cocina de {name}?
smell=La flor que te detendrías a oler || ¿Qué flor se detendría a oler {name}?
photo=La flor a la que le tomarías una foto en un paseo || ¿A qué flor le tomaría una foto {name} en un paseo?
mom=La flor que le darías a tu mamá || ¿Qué flor le daría {name} a su mamá?
wallpaper=La flor que querrías de fondo de pantalla || ¿Qué flor es el fondo de pantalla de {name}?
perfume=La flor que elegirías para un perfume || ¿Qué flor usaría {name} como perfume?
forgive=Las flores que te harían perdonar a alguien || ¿Con qué flores te perdonaría {name}?
daughter=La flor cuyo nombre le pondrías a una hija || ¿Qué flor le daría nombre a la hija de {name}?
kill=La planta que matarías en una semana || ¿Cuál mataría {name} en una semana?
festival=La flor que llevarías en el pelo en un festival || ¿Qué flor llevaría {name} en un festival?
crush=La flor que le mandarías a tu crush sin poner tu nombre || ¿Qué flor le mandaría {name} a su crush en secreto?
badweek=La flor que te comprarías tras una mala semana || ¿Qué flor se compra {name} tras una mala semana?
funeral=La flor que querrías en tu funeral || ¿Qué flor quiere {name} en su funeral?
maintenance=La flor que da tanto trabajo como tú || ¿Qué flor da tanto trabajo como {name}?
valentine=La flor que odiarías recibir en San Valentín || ¿Qué flor odiaría {name} en San Valentín?
ex=La flor que se merece tu ex || ¿Qué flor le mandaría {name} a su ex?
groupphoto=La flor que eres en una foto de grupo || ¿Qué flor es {name} en una foto de grupo?
neighbor=La flor que robarías del jardín del vecino || ¿Qué flor le robaría {name} a un vecino?`,
  ),
  sports: deck(
    'Deportes',
    'basketball=Baloncesto; soccer=Fútbol; football=Fútbol americano; baseball=Béisbol; tennis=Tenis; golf=Golf; hockey=Hockey; volleyball=Voleibol; boxing=Boxeo; surfing=Surf; skate=Skate; snowboard=Snowboard; swim=Natación; bowling=Bolos; pickleball=Pickleball; racing=Carreras',
    `watch=El deporte que de verdad verías || ¿Qué deporte vería {name} de verdad?
play=El deporte que jugarías este finde || ¿Qué deporte jugaría {name} este finde?
best=El deporte en el que serías el mejor || ¿En qué deporte sería mejor {name}?
pro=El deporte en el que serías pro por un día || ¿En qué deporte sería pro {name} por un día?
worst=El deporte en el que serías el peor || ¿En qué deporte sería peor {name}?
date=El deporte que elegirías para una cita || ¿Qué deporte elegiría {name} para una cita?
school=El deporte que mejor se te daba en la escuela || ¿Qué deporte se le daba mejor a {name} en la escuela?
vacation=El deporte que harías el primer día de vacaciones || ¿Qué deporte haría {name} el primer día de vacaciones?
freetickets=El partido al que irías si las entradas fueran gratis || ¿A qué evento iría {name} con entradas gratis?
outfit=El deporte con el mejor uniforme || ¿Qué deporte tiene el mejor uniforme, según {name}?
weekly=El deporte que jugarías con tus amigos cada semana || ¿Qué deporte jugaría {name} con amigos cada semana?
olympics=La prueba olímpica que nunca te perderías || ¿Cuál no se perdería nunca {name} en la tele?
meetpeople=El deporte que empezarías solo para conocer gente || ¿Qué deporte empezaría {name} para conocer gente?
crush=El deporte que jugarías para impresionar a tu crush || ¿Qué deporte jugaría {name} para impresionar a su crush?
fakeinjury=El deporte del que te librarías fingiendo una lesión || ¿En qué deporte fingiría {name} una lesión?
expert=El deporte del que hablas como si supieras todo || ¿De qué deporte habla {name} como si supiera todo?
gear=El deporte para el que comprarías todo el equipo y luego dejarías || ¿Para qué deporte compraría {name} el equipo y luego lo dejaría?
kid=El deporte que le harías jugar a tu hijo || ¿Qué deporte le haría jugar {name} a su hijo?
hospital=El deporte que te mandaría al hospital || ¿Qué deporte mandaría a {name} al hospital?
ejected=El deporte del que te expulsarían por discutir || ¿De qué deporte expulsarían a {name} por discutir?
beatfriends=El deporte en el que les ganarías a todos tus amigos || ¿En qué deporte te ganaría {name}?
cry=El deporte en el que llorarías por perder || ¿En qué deporte lloraría {name} por perder?
at80=El deporte que seguirías jugando a los 80 || ¿Qué deporte sigue jugando {name} a los 80?
enemy=El deporte que jugarías contra tu peor enemigo || ¿Qué deporte jugaría {name} contra un enemigo?`,
  ),
  fastfood: deck(
    'Comida rápida',
    'burger=Hamburguesa con queso; nuggets=Nuggets; chickensando=Sándwich de pollo; burrito=Burrito; tacos=Tacos; pizza=Porción de pizza; hotdog=Perrito caliente; bucket=Pollo frito; sub=Sándwich submarino; chilifries=Papas con chili y queso; onionrings=Aros de cebolla; shake=Batido; tenders=Tiras de pollo; quesadilla=Quesadilla; teriyaki=Bowl teriyaki; wings=Alitas picantes',
    `latenight=Tu pedido de madrugada || ¿Qué pide {name} de madrugada?
roadtrip=Tu pedido de viaje en carretera || ¿Qué pide {name} en un viaje en carretera?
badday=Tu pedido para un mal día || ¿Qué pide {name} después de un mal día?
share=El pedido que no compartes || ¿Qué no compartiría {name}?
last=Tu última comida de autoservicio || ¿Cuál sería la última comida de autoservicio de {name}?
hide=El pedido que escondes de tus amigos || ¿Qué pedido esconde {name} de sus amigos?
paying=Lo que pides cuando paga otra persona || ¿Qué pide {name} cuando pagas tú?
lunch=Tu almuerzo rápido en un día ocupado || ¿Qué almuerza {name} en un día ocupado?
car=Lo que te comes en el auto antes de llegar a casa || ¿Qué se termina {name} en el auto antes de llegar a casa?
beach=Lo que pides después de la playa || ¿Qué pide {name} después de la playa?
airport=Lo que comerías en un aeropuerto a las 6 de la mañana || ¿Qué comería {name} en el aeropuerto a las 6 de la mañana?
biggame=Lo que quieres mientras ves el gran partido || ¿Qué come {name} durante el gran partido?
threeam=Lo que pides a las 3 de la mañana después de salir || ¿Qué pide {name} a las 3 de la mañana después de salir?
hour=Por lo que manejarías una hora || ¿Por qué comida manejaría {name} una hora?
firstdate=Lo que pides para no ensuciarte en una primera cita || ¿Qué pide {name} en una primera cita?
diet=Lo que comes en cuanto se acaba tu dieta || ¿Qué come {name} en cuanto se acaba la dieta?
everytime=Lo que pides siempre en el mismo lugar || ¿Qué pide {name} todas las veces?
sendback=Lo que devolverías si llegara mal || ¿Qué devolvería {name} si llegara mal?
parkinglot=Lo que comerías llorando en un estacionamiento || ¿Qué come {name} llorando en un estacionamiento?
lastbite=Lo que te haría pelear con un amigo por el último bocado || ¿Por el último bocado de qué pelearía {name} contigo?
floor=Lo que comerías del suelo si nadie te viera || ¿Qué comería {name} del suelo si nadie mirara?
daily=Lo que comerías todos los días durante un año por dinero || ¿Qué comería {name} a diario durante un año por dinero?
menuname=Lo que llevaría tu nombre en un menú || ¿Qué plato del menú debería llamarse {name}?
regret=Lo que te arrepientes de pedir y siempre vuelves a pedir || ¿De qué se arrepiente {name} y lo vuelve a pedir?`,
  ),
  breakfast: deck(
    'Desayuno',
    'pancakes=Panqueques; waffles=Gofres; frenchtoast=Torrijas; benedict=Huevos Benedict; avotoast=Tostada de aguacate; baconeggs=Huevos con tocino; burrito=Burrito de desayuno; bagel=Bagel; cereal=Cereal; parfait=Yogur con granola; oatmeal=Avena; croissant=Cruasán; acai=Bowl de açaí; chickenwaffles=Pollo con gofres; omelette=Omelette; biscuits=Biscuits con gravy',
    `weekday=Tu desayuno entre semana || ¿Qué desayuna {name} entre semana?
brunch=Tu pedido de brunch || ¿Qué pide {name} en el brunch?
hangover=Tu desayuno de resaca || ¿Cuál es el desayuno de resaca de {name}?
diner=Tu pedido en un diner a las 2 AM || ¿Qué pide {name} a las 2 AM?
bed=El desayuno en la cama que te conquista || ¿Qué desayuno en la cama conquista a {name}?
forever=El único desayuno que comerías para siempre || ¿Qué desayuno comería {name} para siempre?
buffet=Tu primer plato en el buffet del hotel || ¿Qué hay en el primer plato de {name} en el buffet del hotel?
late=Lo que comes de pie cuando llegas tarde || ¿Qué come {name} de pie cuando llega tarde?
birthday=Tu desayuno de cumpleaños || ¿Qué desayuna {name} en su cumpleaños?
childhood=Lo que comías todas las mañanas en tu infancia || ¿Qué comía {name} cada mañana en su infancia?
snowday=Tu desayuno en un día de nieve || ¿Qué desayuna {name} en un día de nieve?
sleepover=Lo que le harías a un amigo que se quedó a dormir || ¿Qué te prepararía {name} después de una pijamada?
dinner=Lo que cenas cuando te rindes con la cocina || ¿Qué desayuno come {name} para cenar?
healthy=Lo que pides para parecer saludable || ¿Qué pide {name} para parecer saludable?
famousdiner=Lo que pides cuando el lugar es famoso por eso || ¿Qué pide {name} en una cafetería famosa?
showoff=Lo que cocinas cuando quieres lucirte || ¿Qué cocina {name} para lucirse?
wakeup=Por lo que te despertarías temprano || ¿Por qué desayuno madrugaría {name}?
unfinished=El desayuno que pides y nunca terminas || ¿Qué pide {name} y nunca termina?
morningafter=Lo que le preparas a alguien la mañana siguiente || ¿Qué prepara {name} la mañana siguiente?
liferightnow=El desayuno que describe tu vida ahora mismo || ¿Qué desayuno es la vida de {name} ahora mismo?
burn=Lo que quemarías en el primer intento || ¿Qué quemaría {name} en el primer intento?
inlaws=Lo que les servirías a tus suegros para impresionarlos || ¿Qué sirve {name} para impresionar a sus suegros?
ban=El desayuno que prohibirías en la mesa || ¿Qué desayuno prohibiría {name}?
problems=Lo que comes cuando te escondes de tus problemas || ¿Qué come {name} para esconderse de sus problemas?`,
  ),
  desserts: deck(
    'Postres',
    'chococake=Pastel de chocolate; cheesecake=Tarta de queso; sundae=Copa de helado; applepie=Pay de manzana; tiramisu=Tiramisú; cookies=Galletas; brownie=Brownie; donut=Dona; macarons=Macarons; churros=Churros; bruleee=Crème brûlée; cupcake=Cupcake; bananasplit=Banana split; keylime=Pay de limón; mochi=Mochi; cinnamonroll=Rollo de canela',
    `fav=Tu postre de siempre || ¿Cuál es el postre de siempre de {name}?
birthday=Tu postre de cumpleaños || ¿Cuál es el postre de cumpleaños de {name}?
restaurant=El postre que pides aunque estés lleno || ¿Qué pide {name} aunque esté lleno?
midnight=Tu antojo de medianoche || ¿Cuál es el antojo de medianoche de {name}?
steal=El postre que robarías de otro plato || ¿Qué postre te robaría {name}?
vibe=El postre que va con tu personalidad || ¿Qué postre se parece a {name}?
truck=Lo que pides en el camión de helados o la pastelería || ¿Qué elige {name} cuando todos los postres se ven bien?
movienight=Lo que quieres en noche de película || ¿Qué quiere {name} en noche de película?
grandma=El postre que le pides a tu abuela || ¿Qué postre le pide {name} a su abuela?
bring=El postre que llevarías a una fiesta || ¿Qué postre lleva {name} a una fiesta?
hotday=El postre que comerías en un día de calor || ¿Qué come {name} en un día de calor?
snowyday=El postre que comerías en un día de nieve || ¿Qué come {name} en un día de nieve?
breakup=El postre que comerías tras una ruptura || ¿Cuál es el postre de ruptura de {name}?
share=El postre que dices que compartirás y no compartes || ¿Qué postre promete compartir {name} y no comparte?
bake=El postre que aprenderías a hornear por alguien || ¿Qué postre aprendería {name} a hornear por alguien?
weddingcake=El postre que servirías en lugar de pastel de bodas || ¿Qué sirve {name} en lugar de pastel de bodas?
breakfast=El postre que comerías de desayuno || ¿Qué postre desayunaría {name}?
fridge=El postre que esconderías al fondo del refri || ¿Qué esconde {name} al fondo del refri?
dating=El postre que serías en un perfil de citas || ¿Qué postre sería {name} en un perfil de citas?
diet=El postre que acabaría con tu dieta en un segundo || ¿Qué postre acaba con la dieta de {name} en un segundo?
bathroom=El postre que comerías en el baño para que nadie te pida || ¿Qué comería {name} en el baño para no compartir?
sellout=El postre por el que venderías a un amigo || ¿Por qué postre te vendería {name}?
pretend=El postre que finges que te gusta || ¿Qué postre finge {name} que le gusta?
funeral=El postre que quieres en la recepción de tu funeral || ¿Qué postre quiere {name} en su funeral?`,
  ),
  drinks: deck(
    'Bebidas',
    'icedcoffee=Café helado; boba=Té de burbujas; lemonade=Limonada; cola=Refresco de cola; sparkling=Agua con gas; oj=Jugo de naranja; energy=Bebida energética; matcha=Matcha latte; smoothie=Smoothie; hotchoc=Chocolate caliente; margarita=Margarita; beer=Cerveza; wine=Vino tinto; mojito=Mojito; pinacolada=Piña colada; sweettea=Té dulce',
    `order=Tu bebida de siempre || ¿Cuál es la bebida de siempre de {name}?
summer=Tu bebida de verano || ¿Cuál es la bebida de verano de {name}?
party=Lo que tienes en la mano en una fiesta || ¿Qué tiene {name} en la mano en una fiesta?
stress=Tu bebida para el estrés || ¿Cuál es la bebida para el estrés de {name}?
desert=La única bebida en una isla desierta || ¿Qué bebida llevaría {name} a una isla desierta?
personality=La bebida que va con tu personalidad || ¿Qué bebida se parece a {name}?
gasstation=Lo que agarras en una gasolinera || ¿Qué agarra {name} en una gasolinera?
pool=Lo que pides junto a la piscina || ¿Qué pide {name} junto a la piscina?
burger=Lo que tomas con una hamburguesa || ¿Qué toma {name} con una hamburguesa?
home=Lo que quieres en cuanto llegas a casa || ¿Qué quiere {name} en cuanto llega a casa?
plane=Lo que tomas en un avión || ¿Qué toma {name} en un avión?
fridge=Lo que siempre tienes en el refri || ¿Qué hay siempre en el refri de {name}?
fancy=Lo que pides para verte elegante || ¿Qué pide {name} para verse elegante?
firstdate=Lo que pides en una primera cita || ¿Qué pide {name} en una primera cita?
twenty=Por lo que pagarías 20 dólares || ¿Por qué bebida pagaría {name} 20 dólares?
sick=Lo que tomas cuando estás en el sofá con gripe || ¿Qué toma {name} cuando tiene gripe?
driver=Lo que pides cuando te toca manejar || ¿Qué pide {name} cuando le toca manejar?
stranger=Lo que le pedirías a alguien desconocido en un bar || ¿Qué le mandaría {name} a alguien desconocido en el bar?
baddecision=Lo que tienes en la mano justo antes de una mala decisión || ¿Qué tiene {name} en la mano antes de una mala decisión?
textex=Lo que tomarías justo antes de escribirle a tu ex || ¿Qué toma {name} antes de escribirle a su ex?
spill=Lo que derramarías en un sofá blanco || ¿Qué derramaría {name} en un sofá blanco?
neveragain=La bebida que nunca volverás a tocar || ¿Qué bebida no volverá a tocar {name}?
twoam=La bebida con tu misma energía a las 2 de la mañana || ¿Qué bebida es {name} a las 2 de la mañana?
giveup=La última que dejarías si tuvieras que dejarlas todas || ¿Qué bebida dejaría {name} al final?`,
  ),
  pizza: deck(
    'Ingredientes de pizza',
    'pepperoni=Pepperoni; sausage=Salchicha; mushroom=Champiñones; pineapple=Piña; bacon=Tocino; olives=Aceitunas negras; jalapeno=Jalapeños; onion=Cebolla; peppers=Pimientos; spinach=Espinaca; cheese=Extra queso; bbqchicken=Pollo BBQ; anchovies=Anchoas; margherita=Margarita; hothoney=Miel picante; buffalo=Pollo búfalo',
    `musthave=Tu ingrediente obligatorio || ¿Cuál es el ingrediente obligatorio de {name}?
order=Lo que pides para el grupo || ¿Qué pediría {name} para el grupo?
defend=El ingrediente que defenderías en una discusión || ¿Qué ingrediente defendería {name}?
secret=El ingrediente que amas en secreto || ¿Qué ingrediente ama {name} en secreto?
cold=La mejor fría a la mañana siguiente || ¿Cuál come {name} fría a la mañana siguiente?
personality=La pizza que va con tu personalidad || ¿Qué pizza se parece a {name}?
first=El ingrediente que pides primero con tus amigos || ¿Qué ingrediente pide primero {name}?
frozen=El ingrediente que le pondrías a una pizza congelada || ¿Qué ingrediente le pone {name} a una pizza congelada?
kid=El ingrediente que amabas en tu infancia || ¿Qué ingrediente amaba {name} en su infancia?
double=El ingrediente que pedirías doble || ¿Qué ingrediente pediría doble {name}?
garlicbread=El ingrediente que le pondrías al pan de ajo || ¿Qué ingrediente le pondría {name} al pan de ajo?
gamenight=El ingrediente que no puede faltar en noche de juegos || ¿Qué ingrediente quiere {name} en noche de juegos?
pretend=El ingrediente que finges que te gusta para verte con clase || ¿Qué ingrediente finge {name} que le gusta?
pickoff=El ingrediente que quitas y dejas en el plato || ¿Qué ingrediente quita {name}?
firstdate=El ingrediente que pedirías para compartir en una primera cita || ¿Qué ingrediente pide {name} en una primera cita?
extra=El ingrediente por el que siempre pagarías extra || ¿Por qué ingrediente siempre paga extra {name}?
defend2=El ingrediente que defenderías en el chat del grupo || ¿Qué ingrediente defendería {name} en el chat del grupo?
cold2=El ingrediente que comerías frío a la mañana siguiente || ¿Qué ingrediente come {name} frío a la mañana siguiente?
friendship=El ingrediente que acabaría con una amistad || ¿Qué ingrediente acabaría una amistad con {name}?
bag=El ingrediente que comerías directo de la bolsa a medianoche || ¿Qué ingrediente come {name} directo de la bolsa a medianoche?
personality2=El ingrediente que es básicamente tu personalidad || ¿Qué ingrediente es la personalidad de {name}?
trick=El ingrediente que le harías comer a un enemigo con engaños || ¿Qué ingrediente le haría comer {name} a un enemigo?
marry=El ingrediente con el que te casarías || ¿Con qué ingrediente se casaría {name}?
giveup=El ingrediente que dejarías para siempre por 1,000 dólares || ¿Qué ingrediente dejaría {name} para siempre por 1,000 dólares?`,
  ),
  coffee: deck(
    'Pedido de café',
    'black=Café negro; latte=Latte; cappuccino=Capuchino; icedlatte=Latte helado; coldbrew=Cold brew; espresso=Espresso; americano=Americano; caramel=Macchiato de caramelo; mocha=Moca; flatwhite=Flat white; frappe=Frappé; pumpkin=Latte de calabaza; vanilla=Café helado de vainilla; affogato=Affogato; chai=Chai latte; noCoffee=Sin café, gracias',
    `usual=Tu café de siempre || ¿Cuál es el café de siempre de {name}?
monday=Tu pedido del lunes por la mañana || ¿Qué pide {name} el lunes?
treat=Tu pedido para darte un gusto || ¿Qué pide {name} para darse un gusto?
date=Lo que pides en una cita de café || ¿Qué pide {name} en una cita de café?
allnighter=Tu combustible para una noche en vela || ¿Qué toma {name} para una noche en vela?
personality=El café que va con tu personalidad || ¿Qué café se parece a {name}?
monday2=Tu pedido un lunes por la mañana || ¿Qué pide {name} un lunes por la mañana?
hotday=Tu pedido en una tarde de calor || ¿Qué pide {name} en una tarde de calor?
airport=Tu café de aeropuerto || ¿Cuál es el café de aeropuerto de {name}?
roadtrip=El que pedirías para un viaje en carretera || ¿Qué pide {name} para un viaje en carretera?
learn=El que aprenderías a hacer en casa || ¿Cuál aprendería {name} a hacer en casa?
paying=Lo que pides cuando un amigo invita || ¿Qué pide {name} cuando pagas tú?
together=Lo que pides para que parezca que tienes tu vida en orden || ¿Qué pide {name} para parecer que lo tiene todo bajo control?
barista=Lo que pides cuando te mira un barista guapo || ¿Qué le pide {name} a un barista guapo?
line=Por lo que harías 30 minutos de fila || ¿Por cuál haría {name} 30 minutos de fila?
tired=Lo que pides después de dormir cuatro horas || ¿Qué pide {name} después de dormir cuatro horas?
photo=El que pides solo por la foto || ¿Qué pide {name} solo por la foto?
sendback=Lo que devolverías si lo hicieran mal || ¿Qué devolvería {name} si lo hicieran mal?
shaking=El que te tendría temblando al mediodía || ¿Cuál tendría a {name} temblando al mediodía?
teased=El pedido por el que se burlan de ti tus amigos || ¿Por qué pedido te burlas de {name}?
judge=El que juzgarías si lo pidiera tu cita || ¿Por pedir cuál juzgaría {name} a su cita?
quitjob=El que tomarías antes de renunciar a tu trabajo || ¿Qué toma {name} antes de renunciar a un trabajo?
before8=El que eres antes de las 8 de la mañana || ¿Cuál es {name} antes de las 8 de la mañana?
spill=El que le derramarías encima a tu jefe || ¿Cuál le derramaría {name} encima a su jefe?`,
  ),
  datenight: deck(
    'Noche de cita',
    'candlelit=Cena con velas; movies=Cine; bowling=Bolos; arcade=Arcade; picnic=Picnic; stargazing=Ver las estrellas; minigolf=Minigolf; cooking=Cocinar en casa; karaoke=Karaoke; comedy=Show de comedia; rooftop=Bar en una azotea; skating=Patinaje sobre hielo; concert=Concierto; beachwalk=Paseo por la playa al atardecer; escape=Escape room; drivein=Autocine',
    `first=Tu primera cita ideal || ¿Cuál es la primera cita ideal de {name}?
tonight=La cita de esta noche || ¿A dónde va {name} esta noche?
anniversary=Tu cita de aniversario || ¿Cuál es la cita de aniversario de {name}?
cheap=La mejor cita por menos de 20 || ¿Cuál es la cita barata de {name}?
nervous=La cita que más nervios te da || ¿Qué cita pone nervioso a {name}?
impress=A dónde llevas a alguien para impresionarlo || ¿A dónde va {name} para impresionar?
friday=Tu viernes por la noche ideal con alguien que te gusta || ¿Cuál es la cita ideal de {name} un viernes por la noche?
shortnotice=La cita que planearías de un día para otro || ¿Qué cita planearía {name} de un día para otro?
winter=La cita que tendrías en invierno || ¿Qué cita elegiría {name} en invierno?
summer=La cita que tendrías en verano || ¿Qué cita elegiría {name} en verano?
bestfriend=La cita a la que irías mejor con tu mejor amigo || ¿Qué cita haría {name} con su mejor amigo?
post=La cita que publicarías || ¿Qué cita publicaría {name}?
stranger=La primera cita que le aceptarías a alguien desconocido || ¿Qué primera cita le aceptaría {name} a alguien desconocido?
hidenerves=La cita que propondrías para esconder tus nervios || ¿Qué cita elige {name} cuando tiene nervios?
anniversary2=La cita que planearías para un aniversario || ¿Qué cita planea {name} para un aniversario?
fall=La cita donde te enamorarías || ¿En qué cita se enamoraría {name}?
fight=La cita que tendrías después de una pelea fuerte || ¿Qué cita planearía {name} después de una pelea fuerte?
dressup=La cita para la que más te arreglas || ¿Para qué cita se arregla más {name}?
escape=La cita de la que te irías por la ventana del baño || ¿De qué cita se escaparía {name} por la ventana del baño?
embarrass=La cita donde harías el ridículo || ¿En qué cita haría el ridículo {name}?
cancel=La cita que cancelarías una hora antes || ¿Qué cita cancelaría {name} una hora antes?
ex=La cita donde te encontrarías a tu ex || ¿Dónde se encontraría {name} a su ex?
lie=La cita que dirías que te gustó, mintiendo || ¿Sobre qué cita mentiría {name} diciendo que le gustó?
propose=La cita donde pedirías matrimonio || ¿En qué cita pediría matrimonio {name}?`,
  ),
  cars: deck(
    'Coche soñado',
    'convertible=Descapotable; sedan=Sedán de lujo; truck=Camioneta elevada; muscle=Muscle car; camper=Camper; electric=Coche eléctrico; offroad=Todoterreno; supercar=Superdeportivo; lowrider=Lowrider; minivan=Minivan; motorcycle=Moto; oldpickup=Pickup antigua; suv=SUV de lujo; tiny=Coche urbano mini; tuner=Coupé tuneado; golfcart=Carrito de golf',
    `dream=Tu coche soñado || ¿Cuál es el coche soñado de {name}?
roadtrip=Tu coche para un viaje en carretera || ¿En qué coche viaja {name}?
lottery=El primer coche que compras si ganas la lotería || ¿Qué compra {name} si gana la lotería?
actually=El coche que de verdad usarías a diario || ¿Qué coche usaría {name} de verdad?
personality=El coche que va con tu personalidad || ¿Qué coche se parece a {name}?
apocalypse=Tu coche para escapar de un apocalipsis zombi || ¿En qué coche escapa {name} de los zombis?
roadtrip2=El auto que llevarías para cruzar el país || ¿Con qué auto cruzaría {name} el país?
rental=El auto que querrías rentar en vacaciones || ¿Qué auto rentaría {name} en vacaciones?
toy=El auto que tenías en póster o de juguete || ¿Qué auto tenía {name} de juguete?
beach=El auto que llevarías a la playa || ¿En qué auto va {name} a la playa?
actually2=El auto que manejarías todos los días || ¿Qué auto manejaría {name} todos los días?
pickup=El auto en el que recogerías a tus amigos || ¿En qué auto te recoge {name}?
reunion=El auto en el que llegarías a tu reunión de exalumnos || ¿En qué auto llega {name} a la reunión de exalumnos?
firstdate=El auto que llevarías a una primera cita || ¿En qué auto va {name} a una primera cita?
midlife=El auto que comprarías en una crisis de los 40 || ¿Qué auto es la crisis de los 40 de {name}?
park=El auto que te daría miedo estacionar || ¿Qué auto le daría miedo estacionar a {name}?
teenager=El auto que le darías a tu hijo adolescente || ¿Qué auto le daría {name} a un adolescente?
livein=El auto en el que vivirías un mes || ¿En qué auto viviría {name} un mes?
speeding=El auto con el que tendrías más multas por velocidad || ¿Con qué auto le ponen más multas a {name}?
wedding=El auto en el que huirías de tu propia boda || ¿En qué auto huiría {name} de una boda?
text=El auto que maneja como tú escribes mensajes || ¿Qué auto tiene la energía de {name}?
crash=El auto que chocarías la primera semana || ¿Qué auto chocaría {name} la primera semana?
neverdead=El auto en el que nadie te vería jamás || ¿En qué auto no se subiría {name} ni en broma?
cry=El auto en el que llorarías después del trabajo || ¿En qué auto lloraría {name} después del trabajo?`,
  ),
  travel: deck(
    'Destino de viaje',
    'greece=Islas griegas; tokyo=Tokio; paris=París; bali=Bali; hawaii=Hawái; alps=Alpes suizos; nyc=Nueva York; iceland=Islandia; maldives=Maldivas; rome=Roma; cancun=Cancún; dubai=Dubái; machupicchu=Machu Picchu; safari=Safari; london=Londres; vegas=Las Vegas',
    `next=Tus próximas vacaciones || ¿A dónde va {name} de vacaciones?
dream=Tu destino soñado || ¿Cuál es el destino soñado de {name}?
honeymoon=Tu luna de miel || ¿Dónde es la luna de miel de {name}?
friends=El viaje con tus mejores amigos || ¿A dónde va {name} con sus amigos?
move=A dónde te mudarías mañana || ¿A dónde se mudaría {name} mañana?
solo=Tu viaje en solitario || ¿A dónde viaja {name} en solitario?
free=El viaje que reservarías si hoy los vuelos fueran gratis || ¿A dónde volaría {name} hoy gratis?
postcard=El lugar desde donde mandarías una postal || ¿Desde dónde te mandaría {name} una postal?
food=El lugar al que irías por la comida || ¿A dónde iría {name} por la comida?
parents=El lugar al que llevarías a tus padres || ¿A dónde llevaría {name} a sus padres?
friends2=El lugar al que irías con tus mejores amigos || ¿A dónde iría {name} con sus mejores amigos?
visionboard=El lugar que pondrías en tu tablero de sueños || ¿Qué lugar está en el tablero de sueños de {name}?
solo2=El lugar al que irías sin compañía || ¿A dónde viajaría {name} sin compañía?
year=El lugar al que te mudarías por un año || ¿A dónde se mudaría {name} por un año?
partner=El lugar con el que sorprenderías a tu pareja || ¿Con qué viaje sorprendería {name} a su pareja?
getover=El lugar al que irías para olvidar a alguien || ¿A dónde va {name} para olvidar a alguien?
romance=El lugar donde tendrías un amor de vacaciones || ¿Dónde tendría {name} un amor de vacaciones?
lastday=El lugar donde gastarías tu último día de vacaciones del año || ¿Dónde pasa {name} su último día de vacaciones del año?
hide=El lugar donde te esconderías si tuvieras que desaparecer || ¿Dónde se escondería {name} para desaparecer?
passport=El lugar donde perderías tu pasaporte || ¿Dónde perdería {name} su pasaporte?
tattoo=El lugar de donde volverías con un tatuaje || ¿De qué viaje vuelve {name} con un tatuaje?
complain=El lugar donde más te quejarías || ¿Dónde se quejaría más {name}?
neverback=El lugar del que nunca volverías || ¿De qué viaje no volvería nunca {name}?
savings=El lugar donde gastarías todos tus ahorros || ¿Dónde gastaría {name} todos sus ahorros?`,
  ),
  movies: deck(
    'Género de cine',
    'horror=Terror; romcom=Comedia romántica; action=Acción; scifi=Ciencia ficción; fantasy=Fantasía; comedy=Comedia; animated=Animación; mystery=Misterio; superhero=Superhéroes; western=Western; musical=Musical; documentary=Documental; heist=Atracos; disaster=Catástrofes; war=Bélica; drama=Drama',
    `fav=Tu género de cine favorito || ¿Cuál es el género favorito de {name}?
friday=Lo que pones el viernes por la noche || ¿Qué pone {name} el viernes por la noche?
cry=El género que te hace llorar || ¿Qué género hace llorar a {name}?
star=El género que protagonizarías || ¿Qué género protagonizaría {name}?
life=El género que sería tu vida || ¿Qué género es la vida de {name}?
never=El género con el que te duermes || ¿Con qué género se duerme {name}?
sick=Lo que pones cuando estás en casa con gripe || ¿Qué ve {name} cuando está en casa con gripe?
flight=Lo que verías en un vuelo largo || ¿Qué ve {name} en un vuelo largo?
opening=Lo que verías en el cine la noche del estreno || ¿Qué vería {name} la noche del estreno?
family=Lo que verías con tu familia || ¿Qué ve {name} con su familia?
tentimes=Lo que podrías ver diez veces || ¿Qué tipo de película podría ver {name} diez veces?
sleepover=Lo que elegirías para una pijamada || ¿Qué elegiría {name} para una pijamada?
never2=Lo que pones para dormir || ¿Qué pone {name} para dormir?
firstdate=Lo que elegirías para una primera cita en el cine || ¿Qué elige {name} para una primera cita en el cine?
claim=Lo que dices que amas pero nunca ves || ¿Qué dice {name} que ama pero nunca ve?
cry2=Lo que siempre te hace llorar || ¿Qué tipo de película siempre hace llorar a {name}?
shush=Lo que nadie puede interrumpirte || ¿Durante qué película te callaría {name}?
write=Lo que escribirías si fueras guionista || ¿Qué tipo de película escribiría {name}?
dating=El género de tu historial amoroso || ¿Qué género es el historial amoroso de {name}?
diefirst=El tipo de película donde morirías primero || ¿En qué tipo de película moriría primero {name}?
villain=El tipo de película donde serías el villano || ¿En qué tipo de película {name} hace de villano?
gatherings=El género de tus reuniones familiares || ¿Qué género son las reuniones familiares de {name}?
deny=Lo que ves y niegas haber visto || ¿Qué ve {name} y luego lo niega?
vacation=El género de tus últimas vacaciones || ¿De qué género fueron las últimas vacaciones de {name}?`,
  ),
  music: deck(
    'Género musical',
    'pop=Pop; hiphop=Hip-hop; rock=Rock; country=Country; edm=EDM; rnb=R&B; jazz=Jazz; classical=Clásica; reggaeton=Reguetón; metal=Metal; indie=Indie; kpop=K-pop; reggae=Reggae; punk=Punk; lofi=Lo-fi; latin=Salsa',
    `fav=Tu género favorito || ¿Cuál es el género favorito de {name}?
car=Lo que pones a todo volumen en el coche || ¿Qué pone {name} a todo volumen en el coche?
shower=Lo que cantas en la ducha || ¿Qué canta {name} en la ducha?
gym=Tu playlist del gimnasio || ¿Cuál es la playlist del gimnasio de {name}?
guilty=Tu placer culpable || ¿Cuál es el placer culpable de {name}?
band=El género que tocaría tu banda || ¿Qué toca la banda de {name}?
cooking=Lo que pones mientras cocinas || ¿Qué pone {name} mientras cocina?
morning=Lo primero que pones en la mañana || ¿Qué es lo primero que pone {name} en la mañana?
speaker=Lo que pones cuando te dan la bocina || ¿Qué pone {name} cuando le dan la bocina?
gym2=Lo que escuchas en el gimnasio || ¿Qué pone {name} en el gimnasio?
parents=Lo que ponían tus padres en el auto || ¿Qué ponían los padres de {name} en el auto?
live=Lo que verías en vivo mañana || ¿Qué vería {name} en vivo mañana?
impress=Lo que pones para impresionar a alguien en tu auto || ¿Qué pone {name} para impresionar a alguien en el auto?
wedding=Lo que quieres que suene en tu boda || ¿Qué quiere {name} que suene en su boda?
cleaning=Lo que pones cuando limpias la casa || ¿Qué pone {name} mientras limpia?
skip=Lo que saltas todas las veces || ¿Qué salta {name} todas las veces?
instrument=Lo que aprenderías a tocar con un instrumento || ¿Qué aprendería {name} a tocar con un instrumento?
oneam=Lo que pones a la 1 de la mañana con la luz apagada || ¿Qué pone {name} a la 1 de la mañana con la luz apagada?
heartbroken=Lo que pones cuando quieres sufrir por amor a propósito || ¿Qué pone {name} para sufrir por amor a propósito?
aux=Lo que haría que te quitaran el control de la música || ¿Por qué música le quitarían el control a {name}?
dance=Lo que bailarías frente a desconocidos || ¿Qué haría bailar a {name} frente a desconocidos?
hide=Lo que escondes de tu historial de música || ¿Qué esconde {name} de su historial de música?
funeral=Lo que quieres que suene en tu funeral || ¿Qué quiere {name} que suene en su funeral?
argument=Lo que suena en tu cabeza durante una discusión || ¿Qué suena en la cabeza de {name} durante una discusión?`,
  ),
  powers: deck(
    'Superpoder',
    'fly=Volar; invisible=Invisibilidad; teleport=Teletransporte; strength=Superfuerza; time=Viajar en el tiempo; mind=Leer mentes; speed=Supervelocidad; shapeshift=Cambiar de forma; water=Respirar bajo el agua; heal=Curar; fire=Controlar el fuego; weather=Controlar el clima; xray=Visión de rayos X; freeze=Congelar el tiempo; animals=Hablar con animales; luck=Suerte infinita',
    `pick=El superpoder que elegirías || ¿Qué poder elegiría {name}?
commute=El poder que usarías para ir al trabajo || ¿Qué poder usaría {name} para ir al trabajo?
abuse=El poder del que más abusarías || ¿De qué poder abusaría {name}?
villain=Tu poder si fueras villano || ¿Cuál es el poder de villano de {name}?
date=El poder que usarías en una primera cita || ¿Qué poder usaría {name} en una cita?
secret=El poder que guardarías en secreto para siempre || ¿Qué poder guardaría {name} en secreto?
commute2=El poder que usarías camino al trabajo || ¿Qué poder usaría {name} camino al trabajo?
kid=El poder que deseabas en tu infancia || ¿Qué poder deseaba {name} en su infancia?
vacation=El poder que usarías en vacaciones || ¿Qué poder usaría {name} en vacaciones?
party=El poder que presumirías en una fiesta || ¿Qué poder presumiría {name} en una fiesta?
oneday=El poder que querrías por un solo día || ¿Qué poder querría {name} por un día?
chores=El poder que usarías para librarte de las tareas || ¿Qué poder usaría {name} para librarse de las tareas?
wedding=El poder que usarías para escapar de una boda aburrida || ¿Qué poder usaría {name} para escapar de una boda aburrida?
partner=El poder que le ocultarías a tu pareja || ¿Qué poder le ocultaría {name} a su pareja?
rich=El poder que usarías para hacerte rico || ¿Qué poder usaría {name} para hacerse rico?
arguments=El poder que usarías para ganar todas las discusiones || ¿Qué poder usaría {name} para ganar discusiones?
regret=El poder que te arrepentirías de tener || ¿Qué poder se arrepentiría de tener {name}?
prank=El poder que usarías para hacerles bromas a tus amigos || ¿Qué poder usaría {name} para hacerte una broma?
evil=El poder que te volvería malvado || ¿Qué poder volvería malvado a {name}?
ex=El poder que usarías con tu ex || ¿Qué poder usaría {name} con su ex?
arrested=El poder por el que te arrestarían primero || ¿Por qué poder arrestarían primero a {name}?
waste=El poder que usarías por la razón más tonta || ¿Qué poder desperdiciaría {name} en una tontería?
already=El poder que ya actúas como si tuvieras || ¿Qué poder actúa {name} como si ya tuviera?
trust=El poder que nadie debería confiarte || ¿Qué poder no se le debería confiar a {name}?`,
  ),
  shoes: deck(
    'Zapatos',
    'whitesneaker=Tenis blancos; hightop=Tenis de bota; running=Zapatillas para correr; cowboy=Botas vaqueras; combat=Botas militares; heels=Tacones; loafers=Mocasines; slides=Chanclas de pala; flipflops=Chanclas; clogs=Zuecos de espuma; chelsea=Botas Chelsea; skate=Zapatillas de skate; hiking=Botas de montaña; flats=Bailarinas; platform=Tenis de plataforma; oxfords=Zapatos de vestir',
    `everyday=Tus zapatos de todos los días || ¿Cuáles son los zapatos diarios de {name}?
closet=Los zapatos que más tienes || ¿De qué zapatos tiene más {name}?
wedding=Lo que llevarías a una boda || ¿Qué llevaría {name} a una boda?
vacation=El único par que llevas de vacaciones || ¿Qué par lleva {name} de vacaciones?
never=Los zapatos que nunca te pondrías || ¿Qué no se pondría nunca {name}?
personality=Los zapatos que van con tu personalidad || ¿Qué zapatos se parecen a {name}?
door=Los zapatos junto a tu puerta ahora mismo || ¿Qué zapatos hay junto a la puerta de {name}?
trip=Los zapatos que llevas a todos los viajes || ¿Qué zapatos lleva {name} a todos los viajes?
summer=Los zapatos que usarías todo el verano || ¿Qué zapatos usa {name} todo el verano?
twocolors=Los zapatos que comprarías en dos colores || ¿Qué zapatos compraría {name} en dos colores?
highschool=Los zapatos que más usaste en la prepa || ¿Qué zapatos usaba siempre {name} en la prepa?
errands=Los zapatos que usarías para hacer mandados || ¿Qué zapatos usa {name} para hacer mandados?
firstdate=Los zapatos que usarías en una primera cita || ¿Qué zapatos usa {name} en una primera cita?
unworn=Los zapatos que compras y nunca usas || ¿Qué zapatos compra {name} y nunca usa?
ownwedding=Los zapatos que usarías en tu propia boda || ¿Qué zapatos usa {name} en su propia boda?
paycheck=Los zapatos en los que gastarías un sueldo entero || ¿En qué zapatos gastaría {name} un sueldo?
interview=Los zapatos que usarías en una entrevista de trabajo || ¿Qué zapatos usa {name} en una entrevista?
hurt=Los zapatos que conservas aunque te duelan || ¿Qué zapatos conserva {name} aunque le duelan?
judge=Los zapatos por los que juzgarías a una cita || ¿Por qué zapatos juzgaría {name} a una cita?
lose=Los zapatos que perderías en una noche de fiesta || ¿Qué zapatos perdería {name} en una noche de fiesta?
buried=Los zapatos con los que te enterrarían || ¿Con qué zapatos enterrarían a {name}?
police=Los zapatos con los que huirías de la policía || ¿Qué zapatos lleva {name} en una persecución policial?
stairs=Los zapatos con los que te caerías por las escaleras || ¿Con qué zapatos se caería {name} por las escaleras?
breakup=Los zapatos que te harían terminar con alguien || ¿Por qué zapatos terminaría {name} con alguien?`,
  ),
  sunday: deck(
    'Domingo por la mañana',
    'sleepin=Dormir hasta tarde; market=Mercado de agricultores; brunch=Brunch con amigos; run=Correr por la mañana; yoga=Yoga; book=Café y un libro; games=Videojuegos; cartoons=Caricaturas en el sofá; hike=Caminata; beach=Playa; gym=Gimnasio; clean=Limpiar la casa; golf=Golf; garden=Jardinería; bigbreakfast=Cocinar un gran desayuno; fishing=Pescar',
    `ideal=Tu domingo por la mañana ideal || ¿Cuál es el domingo ideal de {name}?
actual=Cómo es tu domingo en realidad || ¿Cómo es en realidad el domingo de {name}?
hungover=Tu domingo después de una gran noche || ¿Qué hace {name} después de una gran noche?
together=El plan de domingo que quieres con tu persona || ¿Qué domingo quiere {name} con su persona?
retired=Tu domingo a los 70 || ¿Cómo es el domingo de {name} a los 70?
pretend=Lo que dices que hiciste el domingo || ¿Qué dice {name} que hizo el domingo?
rainy=Tu domingo cuando llueve || ¿Qué hace {name} un domingo lluvioso?
sunny=Tu domingo cuando el clima es perfecto || ¿Qué hace {name} un domingo soleado?
kid=Lo que hacías los domingos en tu infancia || ¿Qué hacía {name} los domingos en su infancia?
dayoff=Lo que harías con un día libre sorpresa || ¿Qué haría {name} con un día libre sorpresa?
visit=Lo que harías con un amigo que viene de visita || ¿Qué haría {name} contigo si vas de visita?
lookforward=Lo que esperas con ganas toda la semana || ¿Qué espera {name} con ganas toda la semana?
hungover2=Tu domingo después de un sábado salvaje || ¿Qué hace {name} después de un sábado salvaje?
monday=Lo que haces para no pensar en el lunes || ¿Qué hace {name} para no pensar en el lunes?
plannever=Lo que dices que harás y luego no haces || ¿Qué planea {name} para el domingo y nunca hace?
someonenew=El domingo que querrías con alguien nuevo || ¿Qué hace {name} el domingo con alguien nuevo?
post=Lo que publicarías para parecer productivo || ¿Qué publicaría {name} para verse productivo?
deadphone=Lo que harías si tu celular no tuviera batería || ¿Qué haría {name} con el celular sin batería?
pretend2=Lo que dirías que hiciste, mintiendo || ¿Sobre qué mentiría {name} de su domingo?
lottery=Lo que harías si ganaras la lotería el sábado por la noche || ¿Qué hace {name} el domingo después de ganar la lotería?
breakup=Lo que harías para superar una ruptura || ¿Qué hace {name} el domingo después de una ruptura?
trouble=Lo que te metería en problemas || ¿Qué plan de domingo metería a {name} en problemas?
terrible=Lo que se te daría fatal || ¿Cuál se le daría fatal a {name}?
retired2=Lo que harás todos los domingos a los 80 || ¿Qué hace {name} todos los domingos a los 80?`,
  ),
  holidays: deck(
    'Fiestas',
    "christmas=Navidad; halloween=Halloween; thanksgiving=Acción de Gracias; nye=Nochevieja; july4=4 de julio; valentines=San Valentín; easter=Pascua; stpatricks=San Patricio; birthday=Tu cumpleaños; hanukkah=Janucá; diwali=Diwali; lunarny=Año Nuevo Lunar; mardigras=Carnaval; dayofdead=Día de Muertos; superbowl=Domingo de Super Bowl; summer=Primer día de verano",
    `fav=Tu fiesta favorita || ¿Cuál es la fiesta favorita de {name}?
food=La fiesta con la mejor comida || ¿Qué fiesta tiene la mejor comida para {name}?
extra=La fiesta que celebras a lo grande || ¿Qué fiesta celebra {name} a lo grande?
skip=La fiesta que podrías saltarte || ¿Qué fiesta se saltaría {name}?
everyday=La fiesta que querrías cada semana || ¿Qué fiesta querría {name} cada semana?
host=La fiesta que organizarías para todos || ¿Qué fiesta organizaría {name}?
countdown=La fiesta para la que cuentas los días || ¿Para qué fiesta cuenta los días {name}?
music=La fiesta con la mejor música || ¿Qué fiesta tiene la mejor música, según {name}?
kid=La fiesta que más amabas en tu infancia || ¿Qué fiesta amaba más {name} en su infancia?
decorate=La fiesta para la que decorarías toda la casa || ¿Para qué fiesta decora {name} toda la casa?
week=La fiesta que harías durar una semana entera || ¿Qué fiesta alargaría {name} una semana?
camera=La fiesta con las mejores fotos en tu celular || ¿Qué fiesta llena de fotos el celular de {name}?
bringhome=La fiesta en la que presentarías a alguien a tu familia || ¿En qué fiesta llevaría {name} a alguien a casa?
overspend=La fiesta en la que siempre gastas de más || ¿En qué fiesta gasta de más {name}?
friends=La fiesta que preferirías pasar con amigos y no con familia || ¿Qué fiesta preferiría pasar {name} con amigos?
late=La fiesta que arruinarías por llegar tarde || ¿A qué fiesta llegaría tarde {name}?
dressup=La fiesta para la que más te arreglas || ¿Para qué fiesta se arregla más {name}?
world=La fiesta por la que cruzarías el mundo || ¿Por qué fiesta cruzaría {name} el mundo?
fight=La fiesta con más probabilidad de acabar en pelea || ¿Qué fiesta acabaría en pelea para {name}?
regret=La fiesta de la que te arrepientes al despertar || ¿De qué fiesta se arrepiente {name} al despertar?
cancel=La fiesta que cancelarías para siempre || ¿Qué fiesta cancelaría {name} para siempre?
dumped=La fiesta en la que te dejaría tu pareja || ¿En qué fiesta dejarían a {name}?
forget=La fiesta que olvidarías hasta el último minuto || ¿Qué fiesta olvida {name} hasta el último minuto?
callsick=La fiesta tras la que faltarías al trabajo || ¿Después de qué fiesta falta {name} al trabajo?`,
  ),
  houses: deck(
    'Casa soñada',
    'modern=Casa moderna de cristal; cabin=Cabaña de troncos; beachhouse=Casa en la playa; penthouse=Ático en la ciudad; farmhouse=Casa de campo; victorian=Casa victoriana; spanish=Villa española; treehouse=Casa del árbol; tiny=Casa diminuta; castle=Castillo; aframe=Cabaña en A; bungalow=Bungaló; japanese=Minimalista japonesa; lakehouse=Casa en el lago; mansion=Mansión; desert=Refugio en el desierto',
    `dream=Tu casa soñada || ¿Cuál es la casa soñada de {name}?
vacation=Tu casa de vacaciones || ¿Cuál es la casa de vacaciones de {name}?
raise=Dónde criarías a tu familia || ¿Dónde criaría {name} a su familia?
party=La casa donde harías fiestas || ¿Dónde haría fiestas {name}?
hide=Dónde te esconderías del mundo || ¿Dónde se escondería {name} del mundo?
personality=La casa que va con tu personalidad || ¿Qué casa se parece a {name}?
kid=La casa que dibujabas en tu infancia || ¿Con qué casa soñaba {name} en su infancia?
weekend=La casa que rentarías un fin de semana con amigos || ¿Qué casa rentaría {name} un fin de semana con amigos?
summer=La casa donde pasarías el verano || ¿Dónde pasa {name} el verano?
winter=La casa donde pasarías el invierno || ¿Dónde pasa {name} el invierno?
party2=La casa donde harías una fiesta || ¿En qué casa haría {name} una fiesta?
stopcar=La casa que te haría parar el auto para mirarla || ¿Por qué casa pararía {name} el auto?
raise2=La casa donde criarías una familia || ¿En qué casa criaría {name} una familia?
bestfriend=La casa que comprarías con tu mejor amigo || ¿Qué casa compraría {name} con su mejor amigo?
clean=La casa que nunca podrías mantener limpia || ¿Qué casa no podría mantener limpia {name}?
debt=La casa por la que te endeudarías || ¿Por qué casa se endeudaría {name}?
retire=La casa donde te jubilarías || ¿En qué casa se jubila {name}?
datehome=La casa a la que llevarías a una cita || ¿A qué casa llevaría {name} a una cita?
ghost=La casa donde seguro verías un fantasma || ¿En qué casa vería {name} un fantasma?
zombie=La casa donde sobrevivirías a un apocalipsis zombi || ¿Dónde sobrevive {name} a un apocalipsis zombi?
ex=La casa que comprarías para darle celos a tu ex || ¿Qué casa compraría {name} para darle celos a su ex?
crazy=La casa donde enloquecerías tras una semana sin nadie || ¿En qué casa enloquecería {name} tras una semana sin nadie?
neighbors=La casa donde te odiarían los vecinos || ¿Dónde odiarían los vecinos a {name}?
haunt=La casa que embrujarías || ¿Qué casa embrujaría {name}?`,
  ),
  dogs: deck(
    'Perros',
    'golden=Golden retriever; frenchie=Bulldog francés; husky=Husky; corgi=Corgi; dachshund=Salchicha; pug=Pug; bernese=Boyero de Berna; germanshep=Pastor alemán; yellowlab=Labrador dorado; blacklab=Labrador negro; chocolab=Labrador chocolate; aussie=Pastor australiano; poodle=Caniche; beagle=Beagle; bordercollie=Border collie; rottweiler=Rottweiler; shihtzu=Shih tzu; chihuahua=Chihuahua; pitbull=Pit bull; boxer=Bóxer; doberman=Dóberman; greatdane=Gran danés; cavalier=Cavalier King Charles; pomeranian=Pomerania; goldendoodle=Goldendoodle; shiba=Shiba Inu; bulldog=Bulldog inglés; yorkie=Yorkie; samoyed=Samoyedo; bostonterrier=Boston terrier',
    `adopt=El perro que adoptarías hoy || ¿Qué perro adoptaría {name} hoy?
walk=El perro que quieres en tu paseo matutino || ¿Qué perro quiere {name} para pasear?
match=El perro que va con tu personalidad || ¿Qué perro se parece más a {name}?
handle=El perro que de verdad podrías cuidar ahora || ¿Qué perro podría cuidar {name} de verdad?
lastlife=El perro que fuiste en otra vida || ¿Qué perro fue {name} en otra vida?
famous=El perro que harías famoso en Instagram || ¿Qué perro haría famoso {name}?
street=El perro que pararías a acariciar en la calle || ¿Qué perro pararía a acariciar {name} en la calle?
bed=El perro que querrías durmiendo en tu cama || ¿Qué perro dejaría {name} dormir en su cama?
beach=El perro que llevarías a la playa || ¿Qué perro llevaría {name} a la playa?
ageten=El perro que querías a los diez años || ¿Qué perro pedía {name} a los diez años?
halloween=El perro que disfrazarías en Halloween || ¿Qué perro disfrazaría {name} en Halloween?
follow=El perro que seguirías en redes || ¿Qué perro seguiría {name} en redes?
guard=El perro en el que confiarías para cuidar tu casa || ¿En qué perro confiaría {name} para cuidar la casa?
firstdate=El perro que llevarías a una primera cita || ¿Qué perro llevaría {name} a una primera cita?
shoes=El perro que podría morder tus mejores zapatos sin castigo || ¿Qué perro podría morder los mejores zapatos de {name} sin castigo?
office=El perro que llevarías a la oficina todos los días || ¿Qué perro llevaría {name} a la oficina?
babytalk=El perro al que le hablarías como bebé en público || ¿A qué perro le hablaría {name} como bebé en público?
running=El perro que elegirías para salir a correr || ¿Con qué perro sale a correr {name}?
face=El perro que tiene tu misma cara antes del café || ¿Qué perro tiene la cara de {name} antes del café?
leftfor=El perro por el que te dejaría tu pareja || ¿Por qué perro dejarían a {name}?
doorbell=El perro que serías si tocaran el timbre || ¿Qué perro es {name} cuando tocan el timbre?
money=El perro al que le dejarías tu dinero || ¿A qué perro le dejaría {name} su dinero?
judge=El perro que juzgaría a tus citas || ¿Qué perro juzgaría a las citas de {name}?
party=El perro que se porta como tú en una fiesta || ¿Qué perro se porta como {name} en una fiesta?`,
  ),
  cats: deck(
    'Gatos',
    'tabby=Gato naranja atigrado; blackcat=Gato negro; persian=Gato blanco peludo; siamese=Siamés; mainecoon=Maine Coon; ragdoll=Ragdoll; bengal=Bengalí; sphynx=Esfinge; scottishfold=Scottish fold; britishshort=Británico de pelo corto; russianblue=Azul ruso; calico=Gato calicó; tuxedo=Gato esmoquin; graytabby=Gato gris atigrado; tortie=Carey; abyssinian=Abisinio; norwegian=Bosque de Noruega; siberian=Siberiano; devonrex=Devon rex; exotic=Exótico de pelo corto; birman=Sagrado de Birmania; savannah=Savannah; himalayan=Himalayo; burmese=Burmés; munchkin=Munchkin; snowshoe=Snowshoe; egyptianmau=Mau egipcio',
    `adopt=El gato que adoptarías hoy || ¿Qué gato adoptaría {name} hoy?
lap=El gato que quieres en tu regazo || ¿Qué gato quiere {name} en su regazo?
match=El gato que va con tu personalidad || ¿Qué gato se parece más a {name}?
roommate=El gato que querrías de compañero de piso || ¿Qué gato querría {name} de compañero?
lastlife=El gato que fuiste en otra vida || ¿Qué gato fue {name} en otra vida?
famous=El gato que harías famoso en Instagram || ¿Qué gato haría famoso {name}?
sleepface=El gato que dejarías dormir en tu cara || ¿Qué gato podría dormir en la cara de {name}?
photo=El gato que fotografiarías en vacaciones || ¿A qué gato le tomaría fotos {name} en vacaciones?
window=El gato que querrías en tu ventana || ¿Qué gato quiere {name} en la ventana?
sweater=El gato al que le comprarías un suéter chiquito || ¿A qué gato le compraría {name} un suéter chiquito?
rainy=El gato que querrías un domingo lluvioso || ¿Qué gato quiere {name} un domingo lluvioso?
mascot=El gato que elegirías como mascota de una cafetería || ¿Qué gato elegiría {name} como mascota de una cafetería?
couch=El gato al que le perdonarías arañar el sofá || ¿A qué gato le perdonaría {name} destrozar el sofá?
secret=El gato al que le confiarías un secreto || ¿A qué gato le confiaría {name} un secreto?
call=El gato que dejarías sentarse en tu laptop durante una llamada || ¿Qué gato puede interrumpir la videollamada de {name}?
cancel=El gato que elegirías antes que salir de noche || ¿Por qué gato cancelaría {name} una salida?
household=El gato que mandaría en tu casa || ¿Qué gato mandaría en la casa de {name}?
impress=El gato que elegirías para impresionar a una cita || ¿Con qué gato impresionaría {name} a una cita?
restingface=El gato que tiene tu misma cara de nada || ¿Qué gato tiene la cara de nada de {name}?
ignores=El gato que ignora mensajes igual que tú || ¿Qué gato ignora mensajes como {name}?
wakeup=El gato que serías si mañana despertaras siendo uno || ¿Qué gato sería {name} al despertar?
plot=El gato que seguro conspira contra ti || ¿Qué gato conspiraría contra {name}?
hatesdates=El gato que odiaría a todas tus citas || ¿Qué gato odiaría a todas las citas de {name}?
fiveat60=El gato del que tendrías cinco a los 60 || ¿De qué gato tendrá cinco {name} a los 60?`,
  ),
  babies: deck(
    'Cachorros y gatitos',
    'goldenpup=Cachorro golden; huskypup=Cachorro husky; frenchiepup=Cachorro bulldog francés; corgipup=Cachorro corgi; labpup=Cachorro labrador negro; doxiepup=Cachorro salchicha; pugpup=Cachorro pug; shepherdpup=Cachorro pastor alemán; bernesepup=Cachorro boyero de Berna; aussiepup=Cachorro pastor australiano; tabbykit=Gatito naranja; blackkit=Gatito negro; siamesekit=Gatito siamés; calicokit=Gatito calicó; ragdollkit=Gatito ragdoll; coonkit=Gatito Maine Coon; persiankit=Gatito persa; foldkit=Gatito scottish fold; sphynxkit=Gatito esfinge; tuxkit=Gatito esmoquin',
    `adopt=El que te llevarías a casa ahora mismo || ¿Cuál se llevaría {name} a casa ahora?
cutest=El más tierno de todos || ¿Cuál le parece más tierno a {name}?
match=El que va con tu energía || ¿Cuál tiene la energía de {name}?
cantsayno=Al que nunca le dirías que no || ¿A cuál nunca le diría que no {name}?
baby=El que eras de bebé || ¿Cuál era {name} de bebé?
famous=El que harías famoso en Instagram || ¿Cuál haría famoso {name}?
asleep=El que querrías que se durmiera en tu pecho || ¿Cuál querría {name} dormido en su pecho?
lockscreen=El que pondrías en tu pantalla de bloqueo || ¿Cuál está en la pantalla de bloqueo de {name}?
fiveseconds=El que elegirías en el refugio en cinco segundos || ¿Cuál elegiría {name} en cinco segundos?
groupchat=El que mandarías al chat del grupo || ¿Cuál mandaría {name} al chat del grupo?
humanname=El que tendría nombre de persona || ¿A cuál le pondría {name} un nombre de persona, como Kevin?
tote=El que llevarías en una bolsa de tela || ¿A cuál llevaría {name} en una bolsa de tela?
threeam=El que te haría levantarte a las 3 de la mañana || ¿Por cuál se levantaría {name} a las 3 de la mañana?
surprise=El que le darías de sorpresa a tu pareja || ¿Con cuál sorprendería {name} a su pareja?
destroy=El que destruiría tu casa más rápido || ¿Cuál destruiría la casa de {name} más rápido?
landlord=El que esconderías de tu casero || ¿Cuál escondería {name} de su casero?
birthday=El que tendría su propia fiesta de cumpleaños || ¿A cuál le haría {name} una fiesta de cumpleaños?
strangers=El que te haría hablar con desconocidos || ¿Cuál haría que {name} hablara con desconocidos?
tantrum=El que hace berrinches igual que tú || ¿Cuál hace berrinches como {name}?
hungry=El que eres cuando tienes hambre || ¿Cuál es {name} cuando tiene hambre?
quitjob=El que te haría dejar el trabajo para criarlo || ¿Por cuál dejaría {name} su trabajo?
cry=El que te haría llorar con solo mirarte || ¿Cuál haría llorar a {name} con una mirada?
attention=El que eres cuando otra persona se lleva la atención || ¿Cuál es {name} cuando otra persona se lleva la atención?
momsfave=El que tu mamá querría más que a ti || ¿A cuál querría la mamá de {name} más que a {name}?`,
  ),
  smallpets: deck(
    'Mascotas pequeñas',
    'bunny=Conejo; hamster=Hámster; parrot=Loro; goldfish=Pez dorado; turtle=Tortuga; hedgehog=Erizo; lizard=Dragón barbudo; guineapig=Cobaya; ferret=Hurón; chinchilla=Chinchilla; cockatiel=Cacatúa ninfa; budgie=Periquito; betta=Pez betta; gecko=Gecko leopardo; python=Pitón bola; hermitcrab=Cangrejo ermitaño; axolotl=Ajolote; tarantula=Tarántula; treefrog=Rana arborícola; rat=Rata mascota; minipig=Minicerdo; chicken=Gallina; duck=Pato',
    `adopt=La mascota pequeña que tendrías hoy || ¿Qué mascota pequeña tendría {name} hoy?
childhood=La mascota que querías de niño || ¿Qué mascota quería {name} de niño?
alive=La mascota que de verdad podrías mantener viva || ¿Qué mascota podría mantener viva {name}?
match=La mascota que va con tu personalidad || ¿Qué mascota se parece más a {name}?
work=La mascota que llevarías al trabajo || ¿Qué mascota llevaría {name} al trabajo?
lastlife=La mascota que fuiste en otra vida || ¿Qué mascota fue {name} en otra vida?
shoulder=La mascota que dejarías ir en tu hombro || ¿Qué mascota iría en el hombro de {name}?
showoff=La mascota que presumirías primero a tus amigos || ¿Qué mascota presumiría {name} primero?
dorm=La mascota que querrías en tu cuarto de la universidad || ¿Qué mascota escondería {name} en su cuarto de la universidad?
mansion=La mascota a la que le harías una casa de lujo || ¿A qué mascota le haría {name} una mansión?
celebrity=La mascota a la que le pondrías nombre de famoso || ¿A qué mascota le pondría {name} nombre de famoso?
hold=La mascota que cargarías sin pensarlo dos veces || ¿Qué mascota cargaría {name} sin pensarlo dos veces?
nearbed=La mascota que nunca dejarías cerca de tu cama || ¿Qué mascota nunca dejaría {name} cerca de su cama?
annoy=La mascota que tendrías para molestar a tu compañero de casa || ¿Con qué mascota molestaría {name} a su compañero de casa?
lose=La mascota que perderías en casa en una semana || ¿Qué mascota perdería {name} en una semana?
babysit=La mascota que le dejarías cuidar a tu mejor amigo || ¿Qué mascota te pediría {name} que cuidaras?
problems=La mascota a la que le contarías tus problemas || ¿Qué mascota escucha los problemas de {name}?
travel=La mascota con la que cruzarías el país || ¿Con qué mascota cruzaría {name} el país?
scream=La mascota que te haría gritar si se escapa || ¿Qué mascota suelta haría gritar a {name}?
blame=La mascota a la que culparías del desastre || ¿A qué mascota culparía {name} del desastre?
morning=La mascota que tiene tu energía de la mañana || ¿Qué mascota tiene la energía de {name} por la mañana?
villain=La mascota que sería tu cómplice de villano || ¿Qué mascota es la cómplice de {name} en el mal?
dealbreaker=La mascota que arruinaría una cita para ti || ¿Qué mascota sería un no rotundo para {name}?
will=La mascota que pondrías en tu testamento || ¿Qué mascota sale en el testamento de {name}?`,
  ),
  wildpets: deck(
    'Mascotas salvajes',
    'capybara=Capibara; sloth=Perezoso; fennec=Zorro fénec; redpanda=Panda rojo; alpaca=Alpaca; owl=Búho; otter=Nutria; raccoon=Mapache; skunk=Mofeta; penguin=Pingüino; koala=Koala; kangaroo=Canguro; tigercub=Cachorro de tigre; monkey=Mono; minihorse=Caballo miniatura; goat=Cabra enana; llama=Llama; flamingo=Flamenco',
    `adopt=El animal salvaje que tendrías si fuera legal || ¿Qué animal salvaje tendría {name} de mascota?
cuddle=El animal que abrazarías primero || ¿Qué animal abrazaría primero {name}?
spirit=Tu animal espiritual || ¿Cuál es el animal espiritual de {name}?
match=El animal que va con tu personalidad || ¿Qué animal se parece más a {name}?
lastlife=El animal que fuiste en otra vida || ¿Qué animal fue {name} en otra vida?
famous=El animal que harías famoso en Instagram || ¿Qué animal haría famoso {name}?
zoo=El animal al que correrías primero en el zoológico || ¿A qué animal corre primero {name} en el zoológico?
selfie=El animal con el que querrías una selfie || ¿Con qué animal quiere {name} una selfie?
stuffed=El animal que comprarías de peluche || ¿Qué animal compraría {name} de peluche?
backyard=El animal que querrías viviendo en tu patio || ¿Qué animal querría {name} en su patio?
documentary=El animal del que verías un documental || ¿De qué animal vería {name} un documental?
feed=El animal al que querrías darle de comer en la mano || ¿A qué animal le daría {name} de comer en la mano?
plusone=El animal que llevarías de acompañante a una boda || ¿Con qué animal va {name} a una boda?
barfight=El animal que querrías en tu equipo en una pelea de bar || ¿Qué animal quiere {name} en una pelea de bar?
bathtub=El animal que dejarías vivir en tu bañera || ¿Qué animal podría vivir en la bañera de {name}?
commercial=El animal que adoptarías por un comercial triste || ¿Qué animal adoptaría {name} por un comercial triste?
getaway=El animal que querrías al volante en la huida || ¿Qué animal maneja el auto de huida de {name}?
crest=El animal que pondrías en tu escudo familiar || ¿Qué animal está en el escudo familiar de {name}?
beforenoon=El animal que se mueve como tú antes del mediodía || ¿Qué animal se mueve como {name} antes del mediodía?
foodtaken=El animal en el que te conviertes si te quitan la comida || ¿Qué animal es {name} cuando le quitan la comida?
flirts=El animal que coquetea como tú || ¿Qué animal coquetea como {name}?
homealone=El animal que eres cuando nadie más está en casa || ¿Qué animal es {name} cuando no hay nadie en casa?
argument=El animal que te ganaría una discusión || ¿Qué animal le ganaría una discusión a {name}?
friendssay=El animal que tus amigos dirían que eres || ¿Qué animal dicen sus amigos que es {name}?`,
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
