// Portuguese (Brazil) deck text. See deckText.ts for the format.
import { deck, type DeckTexts } from './deckText.ts';

export const DECKS_PT: DeckTexts = {
  colors: deck(
    'Cores',
    'cherry=Vermelho cereja; burgundy=Bordô; coral=Coral; orange=Laranja; mustard=Mostarda; yellow=Amarelo sol; lime=Verde-limão; forest=Verde floresta; sage=Verde sálvia; teal=Azul petróleo; sky=Azul céu; cobalt=Azul cobalto; navy=Azul-marinho; lavender=Lavanda; purple=Roxo real; hotpink=Pink; blush=Rosa claro; black=Preto; white=Branco; gray=Grafite; brown=Chocolate; gold=Dourado',
    `fav=Sua cor favorita || Qual é a cor favorita de {name}?
wear=A cor que você mais usa || Qual cor {name} mais usa?
wall=A cor da parede do seu quarto || Qual cor de parede {name} escolheria?
car=A cor do seu carro || Qual cor de carro {name} escolheria?
vibe=A cor que combina com sua vibe || Qual cor é a vibe de {name}?
hair=A tinta de cabelo que você testaria por um mês || Qual tinta de cabelo {name} testaria?`,
  ),
  pets: deck(
    'Pets',
    'golden=Golden retriever; frenchie=Buldogue francês; husky=Husky; corgi=Corgi; dachshund=Salsicha; pug=Pug; tabby=Gato rajado; blackcat=Gato preto; persian=Gato branco peludo; bunny=Coelho; hamster=Hamster; parrot=Papagaio; goldfish=Peixinho dourado; turtle=Tartaruga; hedgehog=Ouriço; lizard=Dragão-barbudo',
    `adopt=O pet que você adotaria hoje || Qual pet {name} adotaria hoje?
childhood=O pet que você queria quando criança || Qual pet {name} queria quando criança?
match=O pet que combina com sua personalidade || Qual pet combina mais com {name}?
apartment=O pet que você daria conta agora || Qual pet {name} daria conta de cuidar?
lastlife=O pet que você foi em outra vida || Qual pet {name} foi em outra vida?
famous=O pet que você faria famoso no Instagram || Qual pet {name} faria famoso?`,
  ),
  flowers: deck(
    'Flores',
    'rose=Rosa vermelha; sunflower=Girassol; tulip=Tulipa; lily=Lírio; daisy=Margarida; orchid=Orquídea; peony=Peônia; lavender=Lavanda; cherry=Flor de cerejeira; lotus=Lótus; hibiscus=Hibisco; hydrangea=Hortênsia; dahlia=Dália; poppy=Papoula; carnation=Cravo; wildflowers=Flores do campo',
    `fav=Sua flor favorita || Qual é a flor favorita de {name}?
bouquet=As flores que você quer ganhar de surpresa || Com quais flores você surpreenderia {name}?
vibe=A flor que combina com sua vibe || Qual flor é a vibe de {name}?
garden=A flor que encheria seu jardim || Qual flor enche o jardim de {name}?
tattoo=A flor que você tatuaria || Qual flor {name} tatuaria?
wedding=A flor do seu casamento dos sonhos || Qual flor está no casamento dos sonhos de {name}?`,
  ),
  sports: deck(
    'Esportes',
    'basketball=Basquete; soccer=Futebol; football=Futebol americano; baseball=Beisebol; tennis=Tênis; golf=Golfe; hockey=Hóquei; volleyball=Vôlei; boxing=Boxe; surfing=Surfe; skate=Skate; snowboard=Snowboard; swim=Natação; bowling=Boliche; pickleball=Pickleball; racing=Corrida de carros',
    `watch=O esporte que você realmente assistiria || Qual esporte {name} realmente assistiria?
play=O esporte que você jogaria neste fim de semana || Qual esporte {name} jogaria neste fim de semana?
best=O esporte em que você seria o melhor || Em qual esporte {name} seria o melhor?
pro=O esporte em que você seria profissional por um dia || Em qual esporte {name} seria pro por um dia?
worst=O esporte em que você seria o pior || Em qual esporte {name} seria o pior?
date=O esporte que você escolheria para um encontro || Qual esporte {name} escolheria para um encontro?`,
  ),
  fastfood: deck(
    'Fast food',
    'burger=Cheeseburger; nuggets=Nuggets; chickensando=Sanduíche de frango; burrito=Burrito; tacos=Tacos; pizza=Fatia de pizza; hotdog=Cachorro-quente; bucket=Frango frito; sub=Sanduíche natural; chilifries=Batata com chili e queijo; onionrings=Anéis de cebola; shake=Milkshake; tenders=Tirinhas de frango; quesadilla=Quesadilla; teriyaki=Bowl teriyaki; wings=Asinhas apimentadas',
    `latenight=Seu pedido de madrugada || Qual é o pedido de madrugada de {name}?
roadtrip=Seu pedido na estrada || Qual é o pedido de {name} na estrada?
badday=Seu pedido depois de um dia ruim || Qual é o pedido de {name} num dia ruim?
share=O pedido que você não divide || O que {name} não dividiria?
last=Sua última refeição no drive-thru || Qual seria a última refeição de {name} no drive-thru?
hide=O pedido que você esconde dos amigos || Que pedido {name} esconde dos amigos?`,
  ),
  breakfast: deck(
    'Café da manhã',
    'pancakes=Panquecas; waffles=Waffles; frenchtoast=Rabanada; benedict=Ovos Benedict; avotoast=Torrada com abacate; baconeggs=Ovos com bacon; burrito=Burrito de café da manhã; bagel=Bagel; cereal=Cereal; parfait=Iogurte com granola; oatmeal=Mingau de aveia; croissant=Croissant; acai=Tigela de açaí; chickenwaffles=Frango com waffles; omelette=Omelete; biscuits=Biscoitos com molho',
    `weekday=Seu café da manhã de dia útil || O que {name} come no café da manhã durante a semana?
brunch=Seu pedido no brunch || O que {name} pede no brunch?
hangover=Seu café da manhã de ressaca || Qual é o café de ressaca de {name}?
diner=Seu pedido às 2 da manhã || O que {name} pede às 2 da manhã?
bed=O café na cama que te conquista || Qual café na cama conquista {name}?
forever=O único café da manhã que você comeria para sempre || Qual café da manhã {name} comeria para sempre?`,
  ),
  desserts: deck(
    'Sobremesas',
    'chococake=Bolo de chocolate; cheesecake=Cheesecake; sundae=Sundae; applepie=Torta de maçã; tiramisu=Tiramisù; cookies=Cookies; brownie=Brownie; donut=Donut; macarons=Macarons; churros=Churros; bruleee=Crème brûlée; cupcake=Cupcake; bananasplit=Banana split; keylime=Torta de limão; mochi=Mochi; cinnamonroll=Rolinho de canela',
    `fav=Sua sobremesa preferida || Qual é a sobremesa preferida de {name}?
birthday=Sua sobremesa de aniversário || Qual é a sobremesa de aniversário de {name}?
restaurant=A sobremesa que você pede mesmo cheio || O que {name} pede mesmo cheio?
midnight=Seu desejo da meia-noite || Qual é o desejo da meia-noite de {name}?
steal=A sobremesa que você roubaria do prato de alguém || Qual sobremesa {name} roubaria do seu prato?
vibe=A sobremesa que combina com sua personalidade || Qual sobremesa combina com {name}?`,
  ),
  drinks: deck(
    'Bebidas',
    'icedcoffee=Café gelado; boba=Bubble tea; lemonade=Limonada; cola=Refrigerante de cola; sparkling=Água com gás; oj=Suco de laranja; energy=Energético; matcha=Matcha latte; smoothie=Smoothie; hotchoc=Chocolate quente; margarita=Margarita; beer=Cerveja; wine=Vinho tinto; mojito=Mojito; pinacolada=Piña colada; sweettea=Chá gelado doce',
    `order=Sua bebida de sempre || Qual é a bebida de sempre de {name}?
summer=Sua bebida de verão || Qual é a bebida de verão de {name}?
party=O que está na sua mão numa festa || O que {name} segura numa festa?
stress=Sua bebida para o estresse || Qual é a bebida de {name} para o estresse?
desert=A única bebida numa ilha deserta || Qual bebida {name} levaria para uma ilha deserta?
personality=A bebida que combina com sua personalidade || Qual bebida combina com {name}?`,
  ),
  pizza: deck(
    'Coberturas de pizza',
    'pepperoni=Pepperoni; sausage=Linguiça; mushroom=Cogumelos; pineapple=Abacaxi; bacon=Bacon; olives=Azeitonas pretas; jalapeno=Jalapeños; onion=Cebola; peppers=Pimentão; spinach=Espinafre; cheese=Queijo extra; bbqchicken=Frango barbecue; anchovies=Anchovas; margherita=Marguerita; hothoney=Mel picante; buffalo=Frango búfalo',
    `musthave=Sua cobertura obrigatória || Qual é a cobertura obrigatória de {name}?
order=O que você pede para o grupo || O que {name} pediria para o grupo?
defend=A cobertura que você defenderia numa discussão || Qual cobertura {name} defenderia?
secret=A cobertura que você ama em segredo || Qual cobertura {name} ama em segredo?
cold=A melhor gelada na manhã seguinte || Qual {name} come gelada na manhã seguinte?
personality=A pizza que combina com sua personalidade || Qual pizza combina com {name}?`,
  ),
  coffee: deck(
    'Pedido de café',
    'black=Café preto; latte=Latte; cappuccino=Cappuccino; icedlatte=Latte gelado; coldbrew=Cold brew; espresso=Espresso; americano=Americano; caramel=Macchiato de caramelo; mocha=Mocha; flatwhite=Flat white; frappe=Frappé; pumpkin=Latte de abóbora; vanilla=Café gelado de baunilha; affogato=Affogato; chai=Chai latte; noCoffee=Sem café, obrigado',
    `usual=Seu café de sempre || Qual é o café de sempre de {name}?
monday=Seu pedido de segunda de manhã || O que {name} pede na segunda?
treat=Seu pedido para se mimar || O que {name} pede para se mimar?
date=O que você pede num encontro no café || O que {name} pede num encontro no café?
allnighter=Seu combustível para virar a noite || O que {name} toma para virar a noite?
personality=O café que combina com sua personalidade || Qual café combina com {name}?`,
  ),
  datenight: deck(
    'Noite a dois',
    'candlelit=Jantar à luz de velas; movies=Cinema; bowling=Boliche; arcade=Fliperama; picnic=Piquenique; stargazing=Ver as estrelas; minigolf=Minigolfe; cooking=Cozinhar em casa; karaoke=Karaokê; comedy=Show de comédia; rooftop=Bar no terraço; skating=Patinação no gelo; concert=Show; beachwalk=Caminhada na praia ao pôr do sol; escape=Escape room; drivein=Cinema drive-in',
    `first=Seu primeiro encontro ideal || Qual é o primeiro encontro ideal de {name}?
tonight=O encontro de hoje à noite || Aonde {name} vai hoje à noite?
anniversary=Seu encontro de aniversário de namoro || Qual é o encontro de aniversário de {name}?
cheap=O melhor encontro gastando pouco || Qual é o encontro econômico de {name}?
nervous=O encontro que mais te deixa nervoso || Qual encontro deixa {name} nervoso?
impress=Aonde você leva alguém para impressionar || Aonde {name} vai para impressionar alguém?`,
  ),
  cars: deck(
    'Carro dos sonhos',
    'convertible=Conversível; sedan=Sedã de luxo; truck=Picape elevada; muscle=Muscle car; camper=Motorhome; electric=Carro elétrico; offroad=Off-road; supercar=Superesportivo; lowrider=Lowrider; minivan=Minivan; motorcycle=Moto; oldpickup=Picape antiga; suv=SUV de luxo; tiny=Carrinho urbano; tuner=Cupê tunado; golfcart=Carrinho de golfe',
    `dream=Seu carro dos sonhos || Qual é o carro dos sonhos de {name}?
roadtrip=Seu carro para pegar a estrada || Com qual carro {name} pega a estrada?
lottery=O primeiro carro que você compra se ganhar na loteria || O que {name} compra se ganhar na loteria?
actually=O carro que você realmente usaria todo dia || Qual carro {name} realmente usaria?
personality=O carro que combina com sua personalidade || Qual carro combina com {name}?
apocalypse=Seu carro de fuga no apocalipse zumbi || Qual é o carro de fuga zumbi de {name}?`,
  ),
  travel: deck(
    'Destino de viagem',
    'greece=Ilhas gregas; tokyo=Tóquio; paris=Paris; bali=Bali; hawaii=Havaí; alps=Alpes suíços; nyc=Nova York; iceland=Islândia; maldives=Maldivas; rome=Roma; cancun=Cancún; dubai=Dubai; machupicchu=Machu Picchu; safari=Safári; london=Londres; vegas=Las Vegas',
    `next=Suas próximas férias || Para onde {name} vai nas próximas férias?
dream=Seu destino dos sonhos || Qual é o destino dos sonhos de {name}?
honeymoon=Sua lua de mel || Onde é a lua de mel de {name}?
friends=A viagem com seus melhores amigos || Para onde {name} vai com os amigos?
move=Para onde você se mudaria amanhã || Para onde {name} se mudaria amanhã?
solo=Sua viagem sozinho || Para onde {name} viaja sozinho?`,
  ),
  movies: deck(
    'Gênero de filme',
    'horror=Terror; romcom=Comédia romântica; action=Ação; scifi=Ficção científica; fantasy=Fantasia; comedy=Comédia; animated=Animação; mystery=Mistério; superhero=Super-herói; western=Faroeste; musical=Musical; documentary=Documentário; heist=Assalto; disaster=Catástrofe; war=Guerra; drama=Drama',
    `fav=Seu gênero de filme favorito || Qual é o gênero favorito de {name}?
friday=O que você coloca na sexta à noite || O que {name} coloca na sexta à noite?
cry=O gênero que te faz chorar || Qual gênero faz {name} chorar?
star=O gênero em que você seria o protagonista || Em qual gênero {name} seria protagonista?
life=O gênero que seria sua vida || Qual gênero é a vida de {name}?
never=O gênero que te faz dormir || Com qual gênero {name} dorme?`,
  ),
  music: deck(
    'Gênero musical',
    'pop=Pop; hiphop=Hip-hop; rock=Rock; country=Country; edm=Eletrônica; rnb=R&B; jazz=Jazz; classical=Clássica; reggaeton=Reggaeton; metal=Metal; indie=Indie; kpop=K-pop; reggae=Reggae; punk=Punk; lofi=Lo-fi; latin=Salsa',
    `fav=Seu gênero favorito || Qual é o gênero favorito de {name}?
car=O que você ouve no último volume no carro || O que {name} ouve alto no carro?
shower=O que você canta no chuveiro || O que {name} canta no chuveiro?
gym=Sua playlist da academia || Qual é a playlist de academia de {name}?
guilty=Seu prazer culposo || Qual é o prazer culposo de {name}?
band=O gênero que sua banda tocaria || O que a banda de {name} toca?`,
  ),
  powers: deck(
    'Superpoder',
    'fly=Voar; invisible=Invisibilidade; teleport=Teletransporte; strength=Superforça; time=Viajar no tempo; mind=Ler mentes; speed=Supervelocidade; shapeshift=Mudar de forma; water=Respirar debaixo d’água; heal=Cura; fire=Controlar o fogo; weather=Controlar o clima; xray=Visão de raio X; freeze=Congelar o tempo; animals=Falar com animais; luck=Sorte infinita',
    `pick=O superpoder que você escolheria || Qual poder {name} escolheria?
commute=O poder que você usaria no trajeto para o trabalho || Qual poder {name} usaria no trajeto?
abuse=O poder de que você mais abusaria || De qual poder {name} abusaria?
villain=Seu poder se fosse vilão || Qual é o poder de vilão de {name}?
date=O poder que você usaria num primeiro encontro || Qual poder {name} usaria num encontro?
secret=O poder que você guardaria em segredo para sempre || Qual poder {name} guardaria em segredo?`,
  ),
  shoes: deck(
    'Sapatos',
    'whitesneaker=Tênis branco; hightop=Tênis cano alto; running=Tênis de corrida; cowboy=Bota de caubói; combat=Coturno; heels=Salto alto; loafers=Mocassim; slides=Chinelo slide; flipflops=Chinelo de dedo; clogs=Babuche de espuma; chelsea=Bota Chelsea; skate=Tênis de skate; hiking=Bota de trilha; flats=Sapatilha; platform=Tênis plataforma; oxfords=Sapato social',
    `everyday=Seu sapato do dia a dia || Qual é o sapato do dia a dia de {name}?
closet=O sapato que você mais tem || Que sapato {name} mais tem?
wedding=O que você usaria num casamento || O que {name} usaria num casamento?
vacation=O único par que você leva nas férias || Qual par {name} leva nas férias?
never=O sapato que você nunca usaria || O que {name} nunca usaria?
personality=O sapato que combina com sua personalidade || Qual sapato combina com {name}?`,
  ),
  sunday: deck(
    'Domingo de manhã',
    'sleepin=Dormir até tarde; market=Feira; brunch=Brunch com amigos; run=Corrida matinal; yoga=Ioga; book=Café e um livro; games=Videogame; cartoons=Desenho no sofá; hike=Trilha; beach=Praia; gym=Academia; clean=Faxina; golf=Golfe; garden=Jardinagem; bigbreakfast=Fazer um baita café da manhã; fishing=Pescaria',
    `ideal=Seu domingo de manhã ideal || Qual é o domingo ideal de {name}?
actual=Como é seu domingo de verdade || Como é o domingo de {name} na real?
hungover=Seu domingo depois de uma noitada || O que {name} faz depois de uma noitada?
together=O domingo que você quer com seu amor || Que domingo {name} quer com seu amor?
retired=Seu domingo aos 70 || Como é o domingo de {name} aos 70?
pretend=O que você diz que fez no domingo || O que {name} diz que fez no domingo?`,
  ),
  holidays: deck(
    'Feriados e datas',
    "christmas=Natal; halloween=Halloween; thanksgiving=Dia de Ação de Graças; nye=Réveillon; july4=4 de julho; valentines=Dia dos Namorados; easter=Páscoa; stpatricks=Dia de São Patrício; birthday=Seu aniversário; hanukkah=Hanucá; diwali=Diwali; lunarny=Ano-Novo Lunar; mardigras=Carnaval; dayofdead=Dia de Finados; superbowl=Domingo de Super Bowl; summer=Primeiro dia de verão",
    `fav=Sua data favorita || Qual é a data favorita de {name}?
food=A data com a melhor comida || Qual data tem a melhor comida para {name}?
extra=A data que você comemora com tudo || Qual data {name} comemora com tudo?
skip=A data que você poderia pular || Qual data {name} pularia?
everyday=A data que você queria toda semana || Qual data {name} queria toda semana?
host=A data que você receberia todo mundo em casa || Qual data {name} faria em casa?`,
  ),
  houses: deck(
    'Casa dos sonhos',
    'modern=Casa moderna de vidro; cabin=Cabana de madeira; beachhouse=Casa de praia; penthouse=Cobertura na cidade; farmhouse=Casa de fazenda; victorian=Casa vitoriana; spanish=Villa espanhola; treehouse=Casa na árvore; tiny=Casa minúscula; castle=Castelo; aframe=Chalé em A; bungalow=Bangalô; japanese=Minimalista japonesa; lakehouse=Casa no lago; mansion=Mansão; desert=Refúgio no deserto',
    `dream=Sua casa dos sonhos || Qual é a casa dos sonhos de {name}?
vacation=Sua casa de férias || Qual é a casa de férias de {name}?
raise=Onde você criaria sua família || Onde {name} criaria a família?
party=A casa onde você daria festas || Onde {name} daria festas?
hide=Onde você se esconderia do mundo || Onde {name} se esconderia do mundo?
personality=A casa que combina com sua personalidade || Qual casa combina com {name}?`,
  ),
};
