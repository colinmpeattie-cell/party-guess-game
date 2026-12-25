// Portuguese (Brazil) deck text. See deckText.ts for the format.
import { deck, withItems, type DeckTexts } from './deckText.ts';

const BASE: DeckTexts = {
  colors: deck(
    'Cores',
    'cherry=Vermelho cereja; burgundy=Bordô; coral=Coral; orange=Laranja; mustard=Mostarda; yellow=Amarelo sol; lime=Verde-limão; forest=Verde floresta; sage=Verde sálvia; teal=Azul petróleo; sky=Azul céu; cobalt=Azul cobalto; navy=Azul-marinho; lavender=Lavanda; purple=Roxo real; hotpink=Pink; blush=Rosa claro; black=Preto; white=Branco; gray=Grafite; brown=Chocolate; gold=Dourado',
    `fav=Sua cor favorita || Qual é a cor favorita de {name}?
wear=A cor que você mais usa || Qual cor {name} mais usa?
wall=A cor da parede do seu quarto || Qual cor de parede {name} escolheria?
car=A cor do seu carro || Qual cor de carro {name} escolheria?
vibe=A cor que combina com sua vibe || Qual cor é a vibe de {name}?
hair=A tinta de cabelo que você testaria por um mês || Qual tinta de cabelo {name} testaria?
phonecase=A cor da capinha do seu celular || Qual é a cor da capinha do celular de {name}?
nails=A cor com que você pintaria as unhas ou o tênis || De que cor {name} pintaria as unhas ou o tênis?
balloons=A cor dos balões na sua festa de aniversário || De que cor são os balões no aniversário de {name}?
bottle=A cor da sua garrafinha de água || Que cor de garrafinha {name} compraria?
hoodie=A cor do moletom que você roubaria de um amigo || Que cor de moletom {name} roubaria de você?
crayon=A primeira cor que você pega na caixa de giz de cera || Qual giz de cera {name} pega primeiro?
couch=A cor de sofá com que você se comprometeria de verdade || Com que cor de sofá {name} se comprometeria?
powerful=A cor que você usaria para parecer poderoso numa reunião || Que cor {name} usa para se sentir poderoso?
door=A cor da porta de entrada dos seus sonhos || Qual é a cor da porta dos sonhos de {name}?
looksbest=A cor que mais combina com você, segundo todo mundo || Que cor todo mundo diz que fica melhor em {name}?
suitcase=A cor de mala que você acharia fácil no aeroporto || Qual é a cor da mala de {name}?
weddingparty=A cor que todos os seus padrinhos e madrinhas usariam || De que cor vão os padrinhos do casamento de {name}?
mondaymood=A cor do seu humor numa segunda às 9 da manhã || Qual é a cor do humor de {name} na segunda de manhã?
lovelife=A cor da sua vida amorosa agora || Qual é a cor da vida amorosa de {name} agora?
exsays=A cor que seu ex usaria para descrever você || Que cor o ex de {name} usaria para descrever {name}?
ban=A cor que você baniria do planeta || Que cor {name} baniria do planeta?
redflag=A cor do sinal de alerta que você vive ignorando || Qual é a cor do maior sinal de alerta de {name}?
aura=A cor da sua aura depois de três drinks || Qual é a cor da aura de {name} depois de três drinks?`,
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
wedding=A flor do seu casamento dos sonhos || Qual flor está no casamento dos sonhos de {name}?
table=A flor que você colocaria na mesa da cozinha || Qual flor está na mesa da cozinha de {name}?
smell=A flor que você pararia para cheirar || Qual flor {name} pararia para cheirar?
photo=A flor que você fotografaria num passeio || Qual flor {name} fotografaria num passeio?
mom=A flor que você daria à sua mãe || Qual flor {name} daria à mãe?
wallpaper=A flor que você queria de papel de parede || Qual flor é o papel de parede do celular de {name}?
perfume=A flor que você escolheria para um perfume || Qual flor {name} usaria como perfume?
forgive=As flores que fariam você perdoar alguém || Quais flores fariam {name} perdoar você?
daughter=A flor que daria nome à sua filha || Qual flor daria nome à filha de {name}?
kill=A planta que você mataria em uma semana || Qual {name} mataria em uma semana?
festival=A flor que você usaria no cabelo num festival || Qual flor {name} usaria num festival?
crush=A flor que você mandaria ao seu crush sem assinar || Qual flor {name} mandaria a um crush sem assinar?
badweek=A flor que você se daria depois de uma semana ruim || Qual flor {name} compra depois de uma semana ruim?
funeral=A flor que você queria no seu funeral || Qual flor {name} quer no próprio funeral?
maintenance=A flor que dá tanto trabalho quanto você || Qual flor dá tanto trabalho quanto {name}?
valentine=A flor que você odiaria ganhar no Dia dos Namorados || Qual flor {name} odiaria no Dia dos Namorados?
ex=A flor que seu ex merece || Qual flor {name} mandaria para um ex?
groupphoto=A flor que é você numa foto em grupo || Qual flor é {name} numa foto em grupo?
neighbor=A flor que você roubaria do jardim do vizinho || Qual flor {name} roubaria de um vizinho?`,
  ),
  sports: deck(
    'Esportes',
    'basketball=Basquete; soccer=Futebol; football=Futebol americano; baseball=Beisebol; tennis=Tênis; golf=Golfe; hockey=Hóquei; volleyball=Vôlei; boxing=Boxe; surfing=Surfe; skate=Skate; snowboard=Snowboard; swim=Natação; bowling=Boliche; pickleball=Pickleball; racing=Corrida de carros',
    `watch=O esporte que você realmente assistiria || Qual esporte {name} realmente assistiria?
play=O esporte que você jogaria neste fim de semana || Qual esporte {name} jogaria neste fim de semana?
best=O esporte em que você seria o melhor || Em qual esporte {name} seria o melhor?
pro=O esporte em que você seria profissional por um dia || Em qual esporte {name} seria pro por um dia?
worst=O esporte em que você seria o pior || Em qual esporte {name} seria o pior?
date=O esporte que você escolheria para um encontro || Qual esporte {name} escolheria para um encontro?
school=O esporte em que você era melhor na escola || Em qual esporte {name} era melhor na escola?
vacation=O esporte que você faria no primeiro dia de férias || Qual esporte {name} faria no primeiro dia de férias?
freetickets=O jogo a que você iria se o ingresso fosse de graça || A qual evento {name} iria com ingresso grátis?
outfit=O esporte com o melhor uniforme || Qual esporte tem o melhor uniforme, segundo {name}?
weekly=O esporte que você jogaria com os amigos toda semana || Qual esporte {name} jogaria com os amigos toda semana?
olympics=A prova olímpica que você nunca perderia || Qual {name} nunca perderia na TV?
meetpeople=O esporte que você começaria só para conhecer gente || Qual esporte {name} começaria para conhecer gente?
crush=O esporte que você jogaria para impressionar um crush || Qual esporte {name} jogaria para impressionar um crush?
fakeinjury=O esporte de que você fugiria fingindo uma lesão || Em qual esporte {name} fingiria uma lesão?
expert=O esporte de que você fala como especialista || Sobre qual esporte {name} fala como especialista?
gear=O esporte para o qual você compraria tudo e desistiria || Para qual esporte {name} compraria tudo e desistiria?
kid=O esporte que você faria seu filho praticar || Qual esporte {name} faria o filho praticar?
hospital=O esporte que mandaria você para o hospital || Qual esporte mandaria {name} para o hospital?
ejected=O esporte de que você seria expulso por discutir || De qual esporte {name} levaria expulsão por discutir?
beatfriends=O esporte em que você ganharia de todos os amigos || Em qual esporte {name} ganharia de você?
cry=O esporte em que você choraria por perder || Em qual esporte {name} choraria por perder?
at80=O esporte que você ainda jogaria aos 80 || Qual esporte {name} ainda joga aos 80?
enemy=O esporte que você jogaria contra seu pior inimigo || Qual esporte {name} jogaria contra um inimigo?`,
  ),
  fastfood: deck(
    'Fast food',
    'burger=Cheeseburger; nuggets=Nuggets; chickensando=Sanduíche de frango; burrito=Burrito; tacos=Tacos; pizza=Fatia de pizza; hotdog=Cachorro-quente; bucket=Frango frito; sub=Sanduíche natural; chilifries=Batata com chili e queijo; onionrings=Anéis de cebola; shake=Milkshake; tenders=Tirinhas de frango; quesadilla=Quesadilla; teriyaki=Bowl teriyaki; wings=Asinhas apimentadas',
    `latenight=Seu pedido de madrugada || Qual é o pedido de madrugada de {name}?
roadtrip=Seu pedido na estrada || Qual é o pedido de {name} na estrada?
badday=Seu pedido depois de um dia ruim || Qual é o pedido de {name} num dia ruim?
share=O pedido que você não divide || O que {name} não dividiria?
last=Sua última refeição no drive-thru || Qual seria a última refeição de {name} no drive-thru?
hide=O pedido que você esconde dos amigos || Que pedido {name} esconde dos amigos?
paying=O que você pede quando outra pessoa paga || O que {name} pede quando você paga?
lunch=Seu almoço rápido num dia corrido || Qual é o almoço rápido de {name} num dia corrido?
car=O que você come no carro antes de chegar em casa || O que {name} acaba no carro antes de chegar em casa?
beach=O que você pede depois da praia || O que {name} pede depois da praia?
airport=O que você comeria num aeroporto às 6 da manhã || O que {name} comeria no aeroporto às 6 da manhã?
biggame=O que você quer enquanto vê o grande jogo || O que {name} come durante o grande jogo?
threeam=O que você pede às 3 da manhã depois de sair || O que {name} pede às 3 da manhã depois de sair?
hour=Pelo que você dirigiria uma hora || Por qual comida {name} dirigiria uma hora?
firstdate=O que você pede para não se sujar num primeiro encontro || O que {name} pede num primeiro encontro?
diet=O que você come no minuto em que a dieta acaba || O que {name} come no minuto em que a dieta acaba?
everytime=O que você sempre pede no mesmo lugar || O que {name} pede todas as vezes?
sendback=O que você devolveria se viesse errado || O que {name} devolveria se viesse errado?
parkinglot=O que você comeria chorando num estacionamento || O que {name} come chorando num estacionamento?
lastbite=O que faria você brigar com um amigo pela última mordida || Pela última mordida de quê {name} brigaria com você?
floor=O que você comeria do chão se ninguém visse || O que {name} comeria do chão se ninguém visse?
daily=O que você comeria todo dia por um ano por dinheiro || O que {name} comeria todo dia por um ano por dinheiro?
menuname=O que teria o seu nome num cardápio || Qual item do cardápio deveria se chamar {name}?
regret=O que você se arrepende de pedir e pede de novo || O que {name} se arrepende de pedir e pede de novo?`,
  ),
  breakfast: deck(
    'Café da manhã',
    'pancakes=Panquecas; waffles=Waffles; frenchtoast=Rabanada; benedict=Ovos Benedict; avotoast=Torrada com abacate; baconeggs=Ovos com bacon; burrito=Burrito de café da manhã; bagel=Bagel; cereal=Cereal; parfait=Iogurte com granola; oatmeal=Mingau de aveia; croissant=Croissant; acai=Tigela de açaí; chickenwaffles=Frango com waffles; omelette=Omelete; biscuits=Biscoitos com molho',
    `weekday=Seu café da manhã de dia útil || O que {name} come no café da manhã durante a semana?
brunch=Seu pedido no brunch || O que {name} pede no brunch?
hangover=Seu café da manhã de ressaca || Qual é o café de ressaca de {name}?
diner=Seu pedido às 2 da manhã || O que {name} pede às 2 da manhã?
bed=O café na cama que te conquista || Qual café na cama conquista {name}?
forever=O único café da manhã que você comeria para sempre || Qual café da manhã {name} comeria para sempre?
buffet=Seu primeiro prato no buffet do hotel || O que está no primeiro prato de {name} no buffet do hotel?
late=O que você come em pé quando está sem tempo || O que {name} come em pé quando está sem tempo?
birthday=Seu café da manhã de aniversário || Qual é o café da manhã de aniversário de {name}?
childhood=O que você comia toda manhã na infância || O que {name} comia toda manhã na infância?
snowday=Seu café da manhã num dia de neve || Qual é o café da manhã de {name} num dia de neve?
sleepover=O que você faria para um amigo que dormiu na sua casa || O que {name} faria para você depois de uma festa do pijama?
dinner=O que você janta quando desiste de cozinhar || Qual café da manhã {name} come no jantar?
healthy=O que você pede para parecer saudável || O que {name} pede para parecer saudável?
famousdiner=O que você pede quando o lugar é famoso por isso || O que {name} pede numa lanchonete famosa?
showoff=O que você cozinha quando quer se exibir || O que {name} cozinha para se exibir?
wakeup=Pelo que você acordaria cedo || Por qual café da manhã {name} acordaria cedo?
unfinished=O café da manhã que você pede e nunca termina || O que {name} pede e nunca termina?
morningafter=O que você prepara para alguém na manhã seguinte || O que {name} prepara na manhã seguinte?
liferightnow=O café da manhã que descreve sua vida agora || Qual café da manhã é a vida de {name} agora?
burn=O que você queimaria na primeira tentativa || O que {name} queimaria na primeira tentativa?
inlaws=O que você serviria para impressionar os sogros || O que {name} serve para impressionar os sogros?
ban=O café da manhã que você baniria da mesa || Qual café da manhã {name} baniria?
problems=O que você come quando foge dos seus problemas || O que {name} come para fugir dos problemas?`,
  ),
  desserts: deck(
    'Sobremesas',
    'chococake=Bolo de chocolate; cheesecake=Cheesecake; sundae=Sundae; applepie=Torta de maçã; tiramisu=Tiramisù; cookies=Cookies; brownie=Brownie; donut=Donut; macarons=Macarons; churros=Churros; bruleee=Crème brûlée; cupcake=Cupcake; bananasplit=Banana split; keylime=Torta de limão; mochi=Mochi; cinnamonroll=Rolinho de canela',
    `fav=Sua sobremesa preferida || Qual é a sobremesa preferida de {name}?
birthday=Sua sobremesa de aniversário || Qual é a sobremesa de aniversário de {name}?
restaurant=A sobremesa que você pede mesmo cheio || O que {name} pede mesmo cheio?
midnight=Seu desejo da meia-noite || Qual é o desejo da meia-noite de {name}?
steal=A sobremesa que você roubaria do prato de alguém || Qual sobremesa {name} roubaria do seu prato?
vibe=A sobremesa que combina com sua personalidade || Qual sobremesa combina com {name}?
truck=O que você pede no carrinho de sorvete ou na confeitaria || O que {name} escolhe quando toda sobremesa parece boa?
movienight=O que você quer na noite de filme || O que {name} quer na noite de filme?
grandma=A sobremesa que você pede para sua avó fazer || Qual sobremesa {name} pede para a avó?
bring=A sobremesa que você levaria a uma festa || Qual sobremesa {name} leva a uma festa?
hotday=A sobremesa que você comeria num dia quente || O que {name} come num dia quente?
snowyday=A sobremesa que você comeria num dia de neve || O que {name} come num dia de neve?
breakup=A sobremesa que você comeria depois de um término || Qual é a sobremesa de término de {name}?
share=A sobremesa que você diz que vai dividir e não divide || Qual sobremesa {name} promete dividir e não divide?
bake=A sobremesa que você aprenderia a fazer por alguém || Qual sobremesa {name} aprenderia a fazer por alguém?
weddingcake=A sobremesa que você serviria no lugar do bolo de casamento || O que {name} serve no lugar do bolo de casamento?
breakfast=A sobremesa que você comeria no café da manhã || Qual sobremesa {name} comeria no café da manhã?
fridge=A sobremesa que você esconderia no fundo da geladeira || O que {name} esconde no fundo da geladeira?
dating=A sobremesa que você seria num perfil de namoro || Qual sobremesa {name} seria num perfil de namoro?
diet=A sobremesa que acabaria com sua dieta em um segundo || Qual sobremesa acaba com a dieta de {name} em um segundo?
bathroom=A sobremesa que você comeria no banheiro para ninguém pedir || O que {name} comeria no banheiro para não dividir?
sellout=A sobremesa pela qual você entregaria um amigo || Por qual sobremesa {name} entregaria você?
pretend=A sobremesa de que você finge gostar || De qual sobremesa {name} finge gostar?
funeral=A sobremesa que você quer na recepção do seu funeral || Qual sobremesa {name} quer no próprio funeral?`,
  ),
  drinks: deck(
    'Bebidas',
    'icedcoffee=Café gelado; boba=Bubble tea; lemonade=Limonada; cola=Refrigerante de cola; sparkling=Água com gás; oj=Suco de laranja; energy=Energético; matcha=Matcha latte; smoothie=Smoothie; hotchoc=Chocolate quente; margarita=Margarita; beer=Cerveja; wine=Vinho tinto; mojito=Mojito; pinacolada=Piña colada; sweettea=Chá gelado doce',
    `order=Sua bebida de sempre || Qual é a bebida de sempre de {name}?
summer=Sua bebida de verão || Qual é a bebida de verão de {name}?
party=O que está na sua mão numa festa || O que {name} segura numa festa?
stress=Sua bebida para o estresse || Qual é a bebida de {name} para o estresse?
desert=A única bebida numa ilha deserta || Qual bebida {name} levaria para uma ilha deserta?
personality=A bebida que combina com sua personalidade || Qual bebida combina com {name}?
gasstation=O que você pega num posto de gasolina || O que {name} pega num posto de gasolina?
pool=O que você pede na beira da piscina || O que {name} pede na beira da piscina?
burger=O que você bebe com um hambúrguer || O que {name} bebe com um hambúrguer?
home=O que você quer assim que chega em casa || O que {name} quer assim que chega em casa?
plane=O que você bebe no avião || O que {name} bebe no avião?
fridge=O que você sempre tem na geladeira || O que sempre tem na geladeira de {name}?
fancy=O que você pede para parecer chique || O que {name} pede para parecer chique?
firstdate=O que você pede num primeiro encontro || O que {name} pede num primeiro encontro?
twenty=Pelo que você pagaria 20 dólares || Por qual bebida {name} pagaria 20 dólares?
sick=O que você bebe quando está doente no sofá || O que {name} bebe quando está doente?
driver=O que você pede quando é a sua vez de dirigir || O que {name} pede quando é sua vez de dirigir?
stranger=O que você pediria para um estranho num bar || O que {name} mandaria para um estranho no bar?
baddecision=O que está na sua mão antes de uma má decisão || O que está na mão de {name} antes de uma má decisão?
textex=O que você beberia antes de mandar mensagem ao ex || O que {name} bebe antes de mandar mensagem ao ex?
spill=O que você derramaria num sofá branco || O que {name} derramaria num sofá branco?
neveragain=A bebida que você nunca mais vai tocar || Em qual bebida {name} nunca mais vai tocar?
twoam=A bebida com a sua energia às 2 da manhã || Qual bebida é {name} às 2 da manhã?
giveup=A última que você largaria se tivesse que largar todas || Qual bebida {name} largaria por último?`,
  ),
  pizza: deck(
    'Coberturas de pizza',
    'pepperoni=Pepperoni; sausage=Linguiça; mushroom=Cogumelos; pineapple=Abacaxi; bacon=Bacon; olives=Azeitonas pretas; jalapeno=Jalapeños; onion=Cebola; peppers=Pimentão; spinach=Espinafre; cheese=Queijo extra; bbqchicken=Frango barbecue; anchovies=Anchovas; margherita=Marguerita; hothoney=Mel picante; buffalo=Frango búfalo',
    `musthave=Sua cobertura obrigatória || Qual é a cobertura obrigatória de {name}?
order=O que você pede para o grupo || O que {name} pediria para o grupo?
defend=A cobertura que você defenderia numa discussão || Qual cobertura {name} defenderia?
secret=A cobertura que você ama em segredo || Qual cobertura {name} ama em segredo?
cold=A melhor gelada na manhã seguinte || Qual {name} come gelada na manhã seguinte?
personality=A pizza que combina com sua personalidade || Qual pizza combina com {name}?
first=A cobertura que você pede primeiro com os amigos || Qual cobertura {name} pede primeiro?
frozen=A cobertura que você colocaria numa pizza congelada || Qual cobertura {name} coloca numa pizza congelada?
kid=A cobertura que você amava na infância || Qual cobertura {name} amava na infância?
double=A cobertura que você pediria em dobro || Qual cobertura {name} pediria em dobro?
garlicbread=A cobertura que você colocaria no pão de alho || Qual cobertura {name} colocaria no pão de alho?
gamenight=A cobertura que não pode faltar na noite de jogos || Qual cobertura {name} quer na noite de jogos?
pretend=A cobertura de que você finge gostar para parecer chique || De qual cobertura {name} finge gostar?
pickoff=A cobertura que você tira e deixa no prato || Qual cobertura {name} tira?
firstdate=A cobertura que você pediria para dividir num primeiro encontro || Qual cobertura {name} pede num primeiro encontro?
extra=A cobertura pela qual você sempre pagaria a mais || Por qual cobertura {name} sempre paga a mais?
defend2=A cobertura que você defenderia no grupo || Qual cobertura {name} defenderia no grupo?
cold2=A cobertura que você comeria gelada na manhã seguinte || Qual cobertura {name} come gelada na manhã seguinte?
friendship=A cobertura que acabaria com uma amizade || Qual cobertura acabaria com uma amizade com {name}?
bag=A cobertura que você comeria direto do pacote à meia-noite || Qual cobertura {name} come direto do pacote à meia-noite?
personality2=A cobertura que é basicamente a sua personalidade || Qual cobertura é a personalidade de {name}?
trick=A cobertura que você enganaria um inimigo para comer || Qual cobertura {name} faria um inimigo comer?
marry=A cobertura com que você se casaria || Com qual cobertura {name} se casaria?
giveup=A cobertura que você largaria para sempre por 1.000 dólares || Qual cobertura {name} largaria para sempre por 1.000 dólares?`,
  ),
  coffee: deck(
    'Pedido de café',
    'black=Café preto; latte=Latte; cappuccino=Cappuccino; icedlatte=Latte gelado; coldbrew=Cold brew; espresso=Espresso; americano=Americano; caramel=Macchiato de caramelo; mocha=Mocha; flatwhite=Flat white; frappe=Frappé; pumpkin=Latte de abóbora; vanilla=Café gelado de baunilha; affogato=Affogato; chai=Chai latte; noCoffee=Sem café, obrigado',
    `usual=Seu café de sempre || Qual é o café de sempre de {name}?
monday=Seu pedido de segunda de manhã || O que {name} pede na segunda?
treat=Seu pedido para se mimar || O que {name} pede para se mimar?
date=O que você pede num encontro no café || O que {name} pede num encontro no café?
allnighter=Seu combustível para virar a noite || O que {name} toma para virar a noite?
personality=O café que combina com sua personalidade || Qual café combina com {name}?
monday2=Seu pedido numa segunda de manhã || O que {name} pede numa segunda de manhã?
hotday=Seu pedido numa tarde quente || O que {name} pede numa tarde quente?
airport=Seu café de aeroporto || Qual é o café de aeroporto de {name}?
roadtrip=O que você pediria para uma viagem de carro || O que {name} pede para uma viagem de carro?
learn=O que você aprenderia a fazer em casa || Qual {name} aprenderia a fazer em casa?
paying=O que você pede quando um amigo paga || O que {name} pede quando você paga?
together=O que você pede para parecer que tem a vida em ordem || O que {name} pede para parecer que tem a vida em ordem?
barista=O que você pede quando um barista gato está olhando || O que {name} pede para um barista gato?
line=Pelo que você esperaria 30 minutos na fila || Por qual {name} esperaria 30 minutos na fila?
tired=O que você pede depois de quatro horas de sono || O que {name} pede depois de quatro horas de sono?
photo=O que você pede só pela foto || O que {name} pede só pela foto?
sendback=O que você devolveria se fizessem errado || O que {name} devolveria se viesse errado?
shaking=O que deixaria você tremendo ao meio-dia || Qual deixaria {name} tremendo ao meio-dia?
teased=O pedido que faz seus amigos zoarem você || Por qual pedido você zoa {name}?
judge=O que você julgaria alguém por pedir num encontro || Por pedir qual {name} julgaria alguém num encontro?
quitjob=O que você beberia antes de pedir demissão || O que {name} bebe antes de pedir demissão?
before8=O que é você antes das 8 da manhã || Qual é {name} antes das 8 da manhã?
spill=O que você derramaria no seu chefe || Qual {name} derramaria no chefe?`,
  ),
  datenight: deck(
    'Noite a dois',
    'candlelit=Jantar à luz de velas; movies=Cinema; bowling=Boliche; arcade=Fliperama; picnic=Piquenique; stargazing=Ver as estrelas; minigolf=Minigolfe; cooking=Cozinhar em casa; karaoke=Karaokê; comedy=Show de comédia; rooftop=Bar no terraço; skating=Patinação no gelo; concert=Show; beachwalk=Caminhada na praia ao pôr do sol; escape=Escape room; drivein=Cinema drive-in',
    `first=Seu primeiro encontro ideal || Qual é o primeiro encontro ideal de {name}?
tonight=O encontro de hoje à noite || Aonde {name} vai hoje à noite?
anniversary=Seu encontro de aniversário de namoro || Qual é o encontro de aniversário de {name}?
cheap=O melhor encontro gastando pouco || Qual é o encontro econômico de {name}?
nervous=O encontro que mais te deixa nervoso || Qual encontro deixa {name} nervoso?
impress=Aonde você leva alguém para impressionar || Aonde {name} vai para impressionar alguém?
friday=Sua noite de sexta ideal com alguém de quem você gosta || Qual é o encontro ideal de {name} numa sexta à noite?
shortnotice=O encontro que você planejaria de um dia para o outro || Qual encontro {name} planejaria de um dia para o outro?
winter=O encontro que você teria no inverno || Qual encontro {name} escolheria no inverno?
summer=O encontro que você teria no verão || Qual encontro {name} escolheria no verão?
bestfriend=O encontro que você faria com seu melhor amigo || Qual encontro {name} faria com o melhor amigo?
post=O encontro que você postaria || Qual encontro {name} postaria?
stranger=O primeiro encontro que você aceitaria de um estranho || Qual primeiro encontro {name} aceitaria de um estranho?
hidenerves=O encontro que você sugeriria para esconder o nervosismo || Qual encontro {name} escolhe quando bate o nervosismo?
anniversary2=O encontro que você planejaria para um aniversário de namoro || Qual encontro {name} planeja para um aniversário de namoro?
fall=O encontro em que você se apaixonaria || Em qual encontro {name} se apaixonaria?
fight=O encontro que você teria depois de uma briga feia || Qual encontro {name} planejaria depois de uma briga feia?
dressup=O encontro para o qual você mais se arruma || Para qual encontro {name} mais se arruma?
escape=O encontro de que você fugiria pela janela do banheiro || De qual encontro {name} fugiria pela janela do banheiro?
embarrass=O encontro em que você passaria vergonha || Em qual encontro {name} passaria vergonha?
cancel=O encontro que você cancelaria uma hora antes || Qual encontro {name} cancelaria uma hora antes?
ex=O encontro em que você toparia com seu ex || Onde {name} toparia com um ex?
lie=O encontro de que você mentiria que gostou || De qual encontro {name} mentiria que gostou?
propose=O encontro em que você faria o pedido de casamento || Em qual encontro {name} faria o pedido de casamento?`,
  ),
  cars: deck(
    'Carro dos sonhos',
    'convertible=Conversível; sedan=Sedã de luxo; truck=Picape elevada; muscle=Muscle car; camper=Motorhome; electric=Carro elétrico; offroad=Off-road; supercar=Superesportivo; lowrider=Lowrider; minivan=Minivan; motorcycle=Moto; oldpickup=Picape antiga; suv=SUV de luxo; tiny=Carrinho urbano; tuner=Cupê tunado; golfcart=Carrinho de golfe',
    `dream=Seu carro dos sonhos || Qual é o carro dos sonhos de {name}?
roadtrip=Seu carro para pegar a estrada || Com qual carro {name} pega a estrada?
lottery=O primeiro carro que você compra se ganhar na loteria || O que {name} compra se ganhar na loteria?
actually=O carro que você realmente usaria todo dia || Qual carro {name} realmente usaria?
personality=O carro que combina com sua personalidade || Qual carro combina com {name}?
apocalypse=Seu carro de fuga no apocalipse zumbi || Qual é o carro de fuga zumbi de {name}?
roadtrip2=O carro que você usaria para cruzar o país || Com qual carro {name} cruzaria o país?
rental=O carro que você queria alugar nas férias || Qual carro {name} alugaria nas férias?
toy=O carro que você tinha em pôster ou de brinquedo || Qual carro {name} tinha de brinquedo?
beach=O carro que você levaria à praia || Com qual carro {name} vai à praia?
actually2=O carro que você dirigiria todo dia || Qual carro {name} dirigiria todo dia?
pickup=O carro em que você buscaria os amigos || Em qual carro {name} busca você?
reunion=O carro em que você chegaria ao reencontro da escola || Em qual carro {name} chega ao reencontro da escola?
firstdate=O carro que você levaria a um primeiro encontro || Com qual carro {name} vai a um primeiro encontro?
midlife=O carro que você compraria na crise da meia-idade || Qual carro é a crise da meia-idade de {name}?
park=O carro que você teria medo de estacionar || Qual carro {name} teria medo de estacionar?
teenager=O carro que você daria ao seu filho adolescente || Qual carro {name} daria a um adolescente?
livein=O carro em que você moraria por um mês || Em qual carro {name} moraria por um mês?
speeding=O carro em que você levaria mais multas || Em qual carro {name} leva mais multas por velocidade?
wedding=O carro em que você fugiria do próprio casamento || Em qual carro {name} fugiria de um casamento?
text=O carro que dirige como você manda mensagem || Qual carro tem a energia de {name}?
crash=O carro que você bateria na primeira semana || Qual carro {name} bateria na primeira semana?
neverdead=O carro em que ninguém nunca veria você || Em qual carro {name} não entraria de jeito nenhum?
cry=O carro em que você choraria depois do trabalho || Em qual carro {name} choraria depois do trabalho?`,
  ),
  travel: deck(
    'Destino de viagem',
    'greece=Ilhas gregas; tokyo=Tóquio; paris=Paris; bali=Bali; hawaii=Havaí; alps=Alpes suíços; nyc=Nova York; iceland=Islândia; maldives=Maldivas; rome=Roma; cancun=Cancún; dubai=Dubai; machupicchu=Machu Picchu; safari=Safári; london=Londres; vegas=Las Vegas',
    `next=Suas próximas férias || Para onde {name} vai nas próximas férias?
dream=Seu destino dos sonhos || Qual é o destino dos sonhos de {name}?
honeymoon=Sua lua de mel || Onde é a lua de mel de {name}?
friends=A viagem com seus melhores amigos || Para onde {name} vai com os amigos?
move=Para onde você se mudaria amanhã || Para onde {name} se mudaria amanhã?
solo=Sua viagem sozinho || Para onde {name} viaja sozinho?
free=A viagem que você faria se os voos fossem de graça hoje || Para onde {name} voaria hoje de graça?
postcard=O lugar de onde você mandaria um cartão-postal || De onde {name} mandaria um cartão-postal para você?
food=O lugar aonde você iria pela comida || Para onde {name} iria pela comida?
parents=O lugar aonde você levaria seus pais || Para onde {name} levaria os pais?
friends2=O lugar aonde você iria com os melhores amigos || Para onde {name} iria com os melhores amigos?
visionboard=O lugar que você colocaria no seu mural dos sonhos || Qual lugar está no mural dos sonhos de {name}?
solo2=O lugar aonde você iria sem companhia || Para onde {name} viajaria sem companhia?
year=O lugar para onde você se mudaria por um ano || Para onde {name} se mudaria por um ano?
partner=O lugar com que você surpreenderia seu amor || Com qual viagem {name} surpreenderia seu amor?
getover=O lugar aonde você iria para esquecer alguém || Para onde {name} vai para esquecer alguém?
romance=O lugar onde você teria um amor de férias || Onde {name} teria um amor de férias?
lastday=O lugar onde você gastaria seu último dia de férias do ano || Onde {name} passa o último dia de férias do ano?
hide=O lugar onde você se esconderia se precisasse sumir || Onde {name} se esconderia para sumir?
passport=O lugar onde você perderia o passaporte || Onde {name} perderia o passaporte?
tattoo=O lugar de onde você voltaria com uma tatuagem || De qual viagem {name} volta com uma tatuagem?
complain=O lugar onde você mais reclamaria || Onde {name} reclamaria mais?
neverback=O lugar de onde você nunca voltaria || De qual viagem {name} nunca voltaria?
savings=O lugar onde você gastaria todas as economias || Onde {name} gastaria todas as economias?`,
  ),
  movies: deck(
    'Gênero de filme',
    'horror=Terror; romcom=Comédia romântica; action=Ação; scifi=Ficção científica; fantasy=Fantasia; comedy=Comédia; animated=Animação; mystery=Mistério; superhero=Super-herói; western=Faroeste; musical=Musical; documentary=Documentário; heist=Assalto; disaster=Catástrofe; war=Guerra; drama=Drama',
    `fav=Seu gênero de filme favorito || Qual é o gênero favorito de {name}?
friday=O que você coloca na sexta à noite || O que {name} coloca na sexta à noite?
cry=O gênero que te faz chorar || Qual gênero faz {name} chorar?
star=O gênero em que você seria o protagonista || Em qual gênero {name} seria protagonista?
life=O gênero que seria sua vida || Qual gênero é a vida de {name}?
never=O gênero que te faz dormir || Com qual gênero {name} dorme?
sick=O que você coloca quando está doente em casa || O que {name} vê quando está doente em casa?
flight=O que você veria num voo longo || O que {name} vê num voo longo?
opening=O que você veria no cinema na estreia || O que {name} veria na noite de estreia?
family=O que você veria com a família || O que {name} vê com a família?
tentimes=O que você poderia ver dez vezes || Que tipo de filme {name} poderia ver dez vezes?
sleepover=O que você escolheria para uma festa do pijama || O que {name} escolheria para uma festa do pijama?
never2=O que você coloca para dormir || O que {name} coloca para dormir?
firstdate=O que você escolheria para um primeiro encontro no cinema || O que {name} escolhe para um primeiro encontro no cinema?
claim=O que você diz que ama mas nunca vê || O que {name} diz que ama mas nunca vê?
cry2=O que sempre faz você chorar || Que tipo de filme sempre faz {name} chorar?
shush=O que ninguém pode interromper || Durante qual filme {name} pediria silêncio?
write=O que você escreveria se fosse roteirista || Que tipo de filme {name} escreveria?
dating=O gênero do seu histórico amoroso || Qual gênero é o histórico amoroso de {name}?
diefirst=O tipo de filme em que você morreria primeiro || Em que tipo de filme {name} morreria primeiro?
villain=O tipo de filme em que você seria o vilão || Em que tipo de filme {name} faz o papel de vilão?
gatherings=O gênero das suas reuniões de família || Qual gênero são as reuniões de família de {name}?
deny=O que você vê e nega que vê || O que {name} vê e nega?
vacation=O gênero das suas últimas férias || De qual gênero foram as últimas férias de {name}?`,
  ),
  music: deck(
    'Gênero musical',
    'pop=Pop; hiphop=Hip-hop; rock=Rock; country=Country; edm=Eletrônica; rnb=R&B; jazz=Jazz; classical=Clássica; reggaeton=Reggaeton; metal=Metal; indie=Indie; kpop=K-pop; reggae=Reggae; punk=Punk; lofi=Lo-fi; latin=Salsa',
    `fav=Seu gênero favorito || Qual é o gênero favorito de {name}?
car=O que você ouve no último volume no carro || O que {name} ouve alto no carro?
shower=O que você canta no chuveiro || O que {name} canta no chuveiro?
gym=Sua playlist da academia || Qual é a playlist de academia de {name}?
guilty=Seu prazer culposo || Qual é o prazer culposo de {name}?
band=O gênero que sua banda tocaria || O que a banda de {name} toca?
cooking=O que você coloca enquanto cozinha || O que {name} coloca enquanto cozinha?
morning=O que você coloca logo de manhã || O que {name} coloca primeiro de manhã?
speaker=O que você coloca quando assume a caixa de som || O que {name} coloca quando assume a caixa de som?
gym2=O que você ouve na academia || O que {name} ouve na academia?
parents=O que seus pais tocavam no carro || O que os pais de {name} tocavam no carro?
live=O que você veria ao vivo amanhã || O que {name} veria ao vivo amanhã?
impress=O que você coloca para impressionar alguém no seu carro || O que {name} coloca para impressionar alguém no carro?
wedding=O que você quer tocando no seu casamento || O que {name} quer tocando no próprio casamento?
cleaning=O que você coloca quando limpa a casa || O que {name} coloca enquanto limpa?
skip=O que você pula toda vez || O que {name} pula toda vez?
instrument=O que você aprenderia a tocar num instrumento || O que {name} aprenderia a tocar num instrumento?
oneam=O que você coloca à 1 da manhã com a luz apagada || O que {name} coloca à 1 da manhã com a luz apagada?
heartbroken=O que você coloca quando quer sofrer por amor de propósito || O que {name} coloca para sofrer por amor de propósito?
aux=O que faria você perder o controle do som || O que faria {name} perder o controle do som?
dance=O que você dançaria na frente de estranhos || O que faria {name} dançar na frente de estranhos?
hide=O que você esconde do seu histórico de músicas || O que {name} esconde do histórico de músicas?
funeral=O que você quer que toque no seu funeral || O que {name} quer que toque no próprio funeral?
argument=O que toca na sua cabeça durante uma discussão || O que toca na cabeça de {name} durante uma discussão?`,
  ),
  powers: deck(
    'Superpoder',
    'fly=Voar; invisible=Invisibilidade; teleport=Teletransporte; strength=Superforça; time=Viajar no tempo; mind=Ler mentes; speed=Supervelocidade; shapeshift=Mudar de forma; water=Respirar debaixo d’água; heal=Cura; fire=Controlar o fogo; weather=Controlar o clima; xray=Visão de raio X; freeze=Congelar o tempo; animals=Falar com animais; luck=Sorte infinita',
    `pick=O superpoder que você escolheria || Qual poder {name} escolheria?
commute=O poder que você usaria no trajeto para o trabalho || Qual poder {name} usaria no trajeto?
abuse=O poder de que você mais abusaria || De qual poder {name} abusaria?
villain=Seu poder se fosse vilão || Qual é o poder de vilão de {name}?
date=O poder que você usaria num primeiro encontro || Qual poder {name} usaria num encontro?
secret=O poder que você guardaria em segredo para sempre || Qual poder {name} guardaria em segredo?
commute2=O poder que você usaria a caminho do trabalho || Qual poder {name} usaria a caminho do trabalho?
kid=O poder que você queria na infância || Qual poder {name} queria na infância?
vacation=O poder que você usaria nas férias || Qual poder {name} usaria nas férias?
party=O poder que você exibiria numa festa || Qual poder {name} exibiria numa festa?
oneday=O poder que você queria por um dia só || Qual poder {name} queria por um dia?
chores=O poder que você usaria para fugir das tarefas || Qual poder {name} usaria para fugir das tarefas?
wedding=O poder que você usaria para escapar de um casamento chato || Qual poder {name} usaria para escapar de um casamento chato?
partner=O poder que você esconderia do seu amor || Qual poder {name} esconderia do seu amor?
rich=O poder que você usaria para ficar rico || Qual poder {name} usaria para ficar rico?
arguments=O poder que você usaria para ganhar toda discussão || Qual poder {name} usaria para ganhar discussões?
regret=O poder que você se arrependeria de ter || Qual poder {name} se arrependeria de ter?
prank=O poder que você usaria para pregar peças nos amigos || Qual poder {name} usaria para pregar uma peça em você?
evil=O poder que deixaria você do mal || Qual poder deixaria {name} do mal?
ex=O poder que você usaria no seu ex || Qual poder {name} usaria num ex?
arrested=O poder que levaria você à prisão primeiro || Qual poder levaria {name} à prisão primeiro?
waste=O poder que você usaria pelo motivo mais bobo || Qual poder {name} desperdiçaria com uma bobagem?
already=O poder que você já age como se tivesse || Qual poder {name} age como se já tivesse?
trust=O poder que ninguém deveria confiar a você || Qual poder ninguém deveria confiar a {name}?`,
  ),
  shoes: deck(
    'Sapatos',
    'whitesneaker=Tênis branco; hightop=Tênis cano alto; running=Tênis de corrida; cowboy=Bota de caubói; combat=Coturno; heels=Salto alto; loafers=Mocassim; slides=Chinelo slide; flipflops=Chinelo de dedo; clogs=Babuche de espuma; chelsea=Bota Chelsea; skate=Tênis de skate; hiking=Bota de trilha; flats=Sapatilha; platform=Tênis plataforma; oxfords=Sapato social',
    `everyday=Seu sapato do dia a dia || Qual é o sapato do dia a dia de {name}?
closet=O sapato que você mais tem || Que sapato {name} mais tem?
wedding=O que você usaria num casamento || O que {name} usaria num casamento?
vacation=O único par que você leva nas férias || Qual par {name} leva nas férias?
never=O sapato que você nunca usaria || O que {name} nunca usaria?
personality=O sapato que combina com sua personalidade || Qual sapato combina com {name}?
door=Os sapatos na sua porta agora || Quais sapatos estão na porta de {name}?
trip=Os sapatos que você leva em toda viagem || Quais sapatos {name} leva em toda viagem?
summer=Os sapatos que você usaria o verão todo || Quais sapatos {name} usa o verão todo?
twocolors=Os sapatos que você compraria em duas cores || Quais sapatos {name} compraria em duas cores?
highschool=Os sapatos que você mais usou no ensino médio || Quais sapatos {name} vivia usando no ensino médio?
errands=Os sapatos que você usaria para resolver coisas na rua || Quais sapatos {name} usa para resolver coisas na rua?
firstdate=Os sapatos que você usaria num primeiro encontro || Quais sapatos {name} usa num primeiro encontro?
unworn=Os sapatos que você compra e nunca usa || Quais sapatos {name} compra e nunca usa?
ownwedding=Os sapatos que você usaria no próprio casamento || Quais sapatos {name} usa no próprio casamento?
paycheck=Os sapatos em que você gastaria um salário inteiro || Em quais sapatos {name} gastaria um salário?
interview=Os sapatos que você usaria numa entrevista de emprego || Quais sapatos {name} usa numa entrevista?
hurt=Os sapatos que você guarda mesmo machucando || Quais sapatos {name} guarda mesmo machucando?
judge=Os sapatos que fariam você julgar alguém num encontro || Por quais sapatos {name} julgaria alguém num encontro?
lose=Os sapatos que você perderia numa noitada || Quais sapatos {name} perderia numa noitada?
buried=Os sapatos com que você seria enterrado || Com quais sapatos enterrariam {name}?
police=Os sapatos com que você fugiria da polícia || Quais sapatos {name} usa numa fuga da polícia?
stairs=Os sapatos com que você cairia da escada || Com quais sapatos {name} cairia da escada?
breakup=Os sapatos que fariam você terminar com alguém || Por quais sapatos {name} terminaria com alguém?`,
  ),
  sunday: deck(
    'Domingo de manhã',
    'sleepin=Dormir até tarde; market=Feira; brunch=Brunch com amigos; run=Corrida matinal; yoga=Ioga; book=Café e um livro; games=Videogame; cartoons=Desenho no sofá; hike=Trilha; beach=Praia; gym=Academia; clean=Faxina; golf=Golfe; garden=Jardinagem; bigbreakfast=Fazer um baita café da manhã; fishing=Pescaria',
    `ideal=Seu domingo de manhã ideal || Qual é o domingo ideal de {name}?
actual=Como é seu domingo de verdade || Como é o domingo de {name} na real?
hungover=Seu domingo depois de uma noitada || O que {name} faz depois de uma noitada?
together=O domingo que você quer com seu amor || Que domingo {name} quer com seu amor?
retired=Seu domingo aos 70 || Como é o domingo de {name} aos 70?
pretend=O que você diz que fez no domingo || O que {name} diz que fez no domingo?
rainy=Seu domingo quando chove || O que {name} faz num domingo de chuva?
sunny=Seu domingo quando o tempo está perfeito || O que {name} faz num domingo de sol?
kid=O que você fazia aos domingos na infância || O que {name} fazia aos domingos na infância?
dayoff=O que você faria com uma folga surpresa || O que {name} faria com uma folga surpresa?
visit=O que você faria com um amigo de fora visitando || O que {name} faria com você numa visita?
lookforward=O que você espera a semana inteira || O que {name} espera a semana inteira?
hungover2=Seu domingo depois de um sábado louco || O que {name} faz depois de um sábado louco?
monday=O que você faz para não pensar na segunda || O que {name} faz para não pensar na segunda?
plannever=O que você diz que vai fazer e não faz || O que {name} planeja para domingo e nunca faz?
someonenew=O domingo que você queria com alguém novo || O que {name} faz no domingo com alguém novo?
post=O que você postaria para parecer produtivo || O que {name} postaria para parecer produtivo?
deadphone=O que você faria se o celular estivesse sem bateria || O que {name} faria com o celular sem bateria?
pretend2=O que você mentiria que fez || O que {name} mentiria que fez no domingo?
lottery=O que você faria se ganhasse na loteria sábado à noite || O que {name} faz no domingo depois de ganhar na loteria?
breakup=O que você faria para superar um término || O que {name} faz no domingo depois de um término?
trouble=O que colocaria você em apuros || Qual plano de domingo colocaria {name} em apuros?
terrible=O que você faria muito mal || Qual {name} faria muito mal?
retired2=O que você vai fazer todo domingo aos 80 || O que {name} faz todo domingo aos 80?`,
  ),
  holidays: deck(
    'Feriados e datas',
    "christmas=Natal; halloween=Halloween; thanksgiving=Dia de Ação de Graças; nye=Réveillon; july4=4 de julho; valentines=Dia dos Namorados; easter=Páscoa; stpatricks=Dia de São Patrício; birthday=Seu aniversário; hanukkah=Hanucá; diwali=Diwali; lunarny=Ano-Novo Lunar; mardigras=Carnaval; dayofdead=Dia de Finados; superbowl=Domingo de Super Bowl; summer=Primeiro dia de verão",
    `fav=Sua data favorita || Qual é a data favorita de {name}?
food=A data com a melhor comida || Qual data tem a melhor comida para {name}?
extra=A data que você comemora com tudo || Qual data {name} comemora com tudo?
skip=A data que você poderia pular || Qual data {name} pularia?
everyday=A data que você queria toda semana || Qual data {name} queria toda semana?
host=A data que você receberia todo mundo em casa || Qual data {name} faria em casa?
countdown=A data para a qual você faz contagem regressiva || Para qual data {name} faz contagem regressiva?
music=A data com a melhor música || Qual data tem a melhor música, segundo {name}?
kid=A data que você mais amava na infância || Qual data {name} mais amava na infância?
decorate=A data para a qual você decoraria a casa toda || Para qual data {name} decora a casa toda?
week=A data que você faria durar uma semana inteira || Qual data {name} esticaria por uma semana?
camera=A data com as melhores fotos do seu celular || Qual data enche o celular de {name} de fotos?
bringhome=A data em que você apresentaria alguém à família || Em qual data {name} levaria alguém para casa?
overspend=A data em que você sempre gasta demais || Em qual data {name} gasta demais?
friends=A data que você prefere passar com amigos, não com a família || Qual data {name} prefere passar com amigos?
late=A data que você estragaria chegando tarde || Em qual data {name} chegaria tarde?
dressup=A data para a qual você mais se arruma || Para qual data {name} mais se arruma?
world=A data pela qual você cruzaria o mundo || Por qual data {name} cruzaria o mundo?
fight=A data com mais chance de acabar em briga || Qual data acabaria em briga para {name}?
regret=A data de que você se arrepende ao acordar || De qual data {name} se arrepende ao acordar?
cancel=A data que você cancelaria para sempre || Qual data {name} cancelaria para sempre?
dumped=A data em que você levaria um fora || Em qual data {name} levaria um fora?
forget=A data que você esqueceria até o último minuto || Qual data {name} esquece até o último minuto?
callsick=A data depois da qual você faltaria ao trabalho || Depois de qual data {name} falta ao trabalho?`,
  ),
  houses: deck(
    'Casa dos sonhos',
    'modern=Casa moderna de vidro; cabin=Cabana de madeira; beachhouse=Casa de praia; penthouse=Cobertura na cidade; farmhouse=Casa de fazenda; victorian=Casa vitoriana; spanish=Villa espanhola; treehouse=Casa na árvore; tiny=Casa minúscula; castle=Castelo; aframe=Chalé em A; bungalow=Bangalô; japanese=Minimalista japonesa; lakehouse=Casa no lago; mansion=Mansão; desert=Refúgio no deserto',
    `dream=Sua casa dos sonhos || Qual é a casa dos sonhos de {name}?
vacation=Sua casa de férias || Qual é a casa de férias de {name}?
raise=Onde você criaria sua família || Onde {name} criaria a família?
party=A casa onde você daria festas || Onde {name} daria festas?
hide=Onde você se esconderia do mundo || Onde {name} se esconderia do mundo?
personality=A casa que combina com sua personalidade || Qual casa combina com {name}?
kid=A casa que você desenhava na infância || Com qual casa {name} sonhava na infância?
weekend=A casa que você alugaria num fim de semana com amigos || Qual casa {name} alugaria num fim de semana com amigos?
summer=A casa em que você passaria o verão || Onde {name} passa o verão?
winter=A casa em que você passaria o inverno || Onde {name} passa o inverno?
party2=A casa em que você daria uma festa || Em qual casa {name} daria uma festa?
stopcar=A casa que faria você parar o carro para olhar || Por qual casa {name} pararia o carro?
raise2=A casa em que você criaria uma família || Em qual casa {name} criaria uma família?
bestfriend=A casa que você compraria com seu melhor amigo || Qual casa {name} compraria com o melhor amigo?
clean=A casa que você nunca conseguiria manter limpa || Qual casa {name} nunca conseguiria manter limpa?
debt=A casa pela qual você se endividaria || Por qual casa {name} se endividaria?
retire=A casa em que você se aposentaria || Em qual casa {name} se aposenta?
datehome=A casa para onde você levaria alguém depois de um encontro || Para qual casa {name} levaria alguém depois de um encontro?
ghost=A casa em que você com certeza veria um fantasma || Em qual casa {name} veria um fantasma?
zombie=A casa em que você sobreviveria a um apocalipse zumbi || Onde {name} sobrevive a um apocalipse zumbi?
ex=A casa que você compraria para fazer ciúme no ex || Qual casa {name} compraria para fazer ciúme num ex?
crazy=A casa que enlouqueceria você em uma semana sem ninguém || Qual casa enlouqueceria {name} em uma semana sem ninguém?
neighbors=A casa em que os vizinhos odiariam você || Onde os vizinhos odiariam {name}?
haunt=A casa que você assombraria || Qual casa {name} assombraria?`,
  ),
  dogs: deck(
    'Cachorros',
    'golden=Golden retriever; frenchie=Buldogue francês; husky=Husky; corgi=Corgi; dachshund=Dachshund; pug=Pug; bernese=Boiadeiro bernês; germanshep=Pastor alemão; yellowlab=Labrador amarelo; blacklab=Labrador preto; chocolab=Labrador chocolate; aussie=Pastor australiano; poodle=Poodle; beagle=Beagle; bordercollie=Border collie; rottweiler=Rottweiler; shihtzu=Shih tzu; chihuahua=Chihuahua; pitbull=Pit bull; boxer=Boxer; doberman=Dobermann; greatdane=Dogue alemão; cavalier=Cavalier King Charles; pomeranian=Lulu da Pomerânia; goldendoodle=Goldendoodle; shiba=Shiba Inu; bulldog=Buldogue inglês; yorkie=Yorkshire; samoyed=Samoieda; bostonterrier=Boston terrier',
    `adopt=O cachorro que você adotaria hoje || Qual cachorro {name} adotaria hoje?
walk=O cachorro que você quer na caminhada da manhã || Qual cachorro {name} quer na caminhada?
match=O cachorro que combina com sua personalidade || Qual cachorro mais combina com {name}?
handle=O cachorro que você daria conta agora || Qual cachorro {name} daria conta de verdade?
lastlife=O cachorro que você foi em outra vida || Qual cachorro {name} foi em outra vida?
famous=O cachorro que você deixaria famoso no Instagram || Qual cachorro {name} deixaria famoso?
street=O cachorro que você pararia para acariciar na rua || Qual cachorro {name} pararia para acariciar na rua?
bed=O cachorro que você queria dormindo na sua cama || Qual cachorro {name} deixa dormir na cama?
beach=O cachorro que você levaria à praia || Qual cachorro {name} levaria à praia?
ageten=O cachorro que você queria aos dez anos || Qual cachorro {name} implorava para ter aos dez anos?
halloween=O cachorro que você fantasiaria no Halloween || Qual cachorro {name} fantasiaria no Halloween?
follow=O cachorro que você seguiria nas redes || Qual cachorro {name} seguiria nas redes?
guard=O cachorro em que você confiaria para guardar a casa || Em qual cachorro {name} confiaria para guardar a casa?
firstdate=O cachorro que você levaria a um primeiro encontro || Qual cachorro {name} levaria a um primeiro encontro?
shoes=O cachorro que roeria seu melhor sapato e sairia impune || Qual cachorro roeria o melhor sapato de {name} e sairia impune?
office=O cachorro que você levaria ao escritório todo dia || Qual cachorro {name} levaria ao escritório?
babytalk=O cachorro com quem você falaria com voz de bebê em público || Com qual cachorro {name} falaria com voz de bebê em público?
running=O cachorro que você escolheria para correr junto || Qual cachorro corre com {name}?
face=O cachorro que tem a sua cara antes do café || Qual cachorro tem a cara de {name} antes do café?
leftfor=O cachorro por quem seu amor deixaria você || Por qual cachorro {name} levaria um fora?
doorbell=O cachorro que você seria se tocassem a campainha || Qual cachorro é {name} quando toca a campainha?
money=O cachorro para quem você deixaria seu dinheiro || Para qual cachorro {name} deixaria seu dinheiro?
judge=O cachorro que julgaria seus encontros || Qual cachorro julgaria os encontros de {name}?
party=O cachorro que age como você numa festa || Qual cachorro age como {name} numa festa?`,
  ),
  cats: deck(
    'Gatos',
    'tabby=Gato laranja rajado; blackcat=Gato preto; persian=Gato branco peludo; siamese=Siamês; mainecoon=Maine Coon; ragdoll=Ragdoll; bengal=Bengal; sphynx=Sphynx; scottishfold=Scottish fold; britishshort=British shorthair; russianblue=Azul russo; calico=Gato tricolor; tuxedo=Gato frajola; graytabby=Gato cinza rajado; tortie=Escaminha; abyssinian=Abissínio; norwegian=Gato da floresta norueguesa; siberian=Siberiano; devonrex=Devon rex; exotic=Exótico; birman=Sagrado da Birmânia; savannah=Savannah; himalayan=Himalaio; burmese=Burmês; munchkin=Munchkin; snowshoe=Snowshoe; egyptianmau=Mau egípcio',
    `adopt=O gato que você adotaria hoje || Qual gato {name} adotaria hoje?
lap=O gato que você quer no colo || Qual gato {name} quer no colo?
match=O gato que combina com sua personalidade || Qual gato mais combina com {name}?
roommate=O gato que você queria de colega de quarto || Qual gato {name} queria de colega?
lastlife=O gato que você foi em outra vida || Qual gato {name} foi em outra vida?
famous=O gato que você deixaria famoso no Instagram || Qual gato {name} deixaria famoso?
sleepface=O gato que você deixaria dormir na sua cara || Qual gato poderia dormir na cara de {name}?
photo=O gato que você fotografaria nas férias || Qual gato {name} fotografaria nas férias?
window=O gato que você queria na sua janela || Qual gato {name} quer na janela?
sweater=O gato para quem você compraria um suéter pequenininho || Para qual gato {name} compraria um suéter pequenininho?
rainy=O gato que você queria num domingo de chuva || Qual gato {name} quer num domingo de chuva?
mascot=O gato que você escolheria como mascote de uma cafeteria || Qual gato {name} escolheria como mascote de uma cafeteria?
couch=O gato que você perdoaria por arranhar o sofá || Qual gato {name} perdoaria por destruir o sofá?
secret=O gato a quem você confiaria um segredo || A qual gato {name} confiaria um segredo?
call=O gato que você deixaria sentar no notebook durante uma chamada || Qual gato pode interromper a chamada de vídeo de {name}?
cancel=O gato que você escolheria em vez de sair à noite || Por qual gato {name} cancelaria uma noitada?
household=O gato que mandaria na sua casa || Qual gato mandaria na casa de {name}?
impress=O gato que você escolheria para impressionar alguém num encontro || Com qual gato {name} impressionaria alguém num encontro?
restingface=O gato que tem a sua cara de paisagem || Qual gato tem a cara de paisagem de {name}?
ignores=O gato que ignora mensagens igual a você || Qual gato ignora mensagens como {name}?
wakeup=O gato que você seria se acordasse gato amanhã || Qual gato {name} seria ao acordar?
plot=O gato com mais chance de tramar contra você || Qual gato tramaria contra {name}?
hatesdates=O gato que odiaria todo mundo com quem você sai || Qual gato odiaria todo mundo com quem {name} sai?
fiveat60=O gato de que você teria cinco aos 60 || De qual gato {name} vai ter cinco aos 60?`,
  ),
  babies: deck(
    'Filhotes',
    'goldenpup=Filhote de golden; huskypup=Filhote de husky; frenchiepup=Filhote de buldogue francês; corgipup=Filhote de corgi; labpup=Filhote de labrador preto; doxiepup=Filhote de dachshund; pugpup=Filhote de pug; shepherdpup=Filhote de pastor alemão; bernesepup=Filhote de boiadeiro bernês; aussiepup=Filhote de pastor australiano; tabbykit=Gatinho laranja; blackkit=Gatinho preto; siamesekit=Gatinho siamês; calicokit=Gatinho tricolor; ragdollkit=Gatinho ragdoll; coonkit=Gatinho Maine Coon; persiankit=Gatinho persa; foldkit=Gatinho scottish fold; sphynxkit=Gatinho sphynx; tuxkit=Gatinho frajola',
    `adopt=O que você levaria pra casa agora || Qual {name} levaria pra casa agora?
cutest=O mais fofo daqui || Qual {name} acha o mais fofo?
match=O que combina com sua energia || Qual tem a energia de {name}?
cantsayno=O que você nunca conseguiria negar nada || Para qual {name} nunca diria não?
baby=O que você era quando bebê || Qual {name} era quando bebê?
famous=O que você deixaria famoso no Instagram || Qual {name} deixaria famoso?
asleep=O que você queria dormindo no seu peito || Qual {name} queria dormindo no peito?
lockscreen=O que você colocaria na tela de bloqueio || Qual está na tela de bloqueio de {name}?
fiveseconds=O que você escolheria no abrigo em cinco segundos || Qual {name} escolheria em cinco segundos?
groupchat=O que você mandaria no grupo || Qual {name} mandaria no grupo?
humanname=O que ganharia um nome bem de gente || Qual ganharia de {name} um nome de gente, tipo Kevin?
tote=O que você carregaria numa ecobag || Qual {name} carregaria numa ecobag?
threeam=O que faria você acordar às 3 da manhã || Por qual {name} acordaria às 3 da manhã?
surprise=O que você daria de surpresa ao seu amor || Com qual {name} faria uma surpresa ao seu amor?
destroy=O que destruiria sua casa mais rápido || Qual destruiria a casa de {name} mais rápido?
landlord=O que você esconderia do dono do apartamento || Qual {name} esconderia do dono do apartamento?
birthday=O que ganharia uma festa de aniversário || Qual ganha uma festa de aniversário de {name}?
strangers=O que faria você falar com estranhos || Qual faria {name} falar com estranhos?
tantrum=O que faz birra igualzinho a você || Qual faz birra como {name}?
hungry=O que você vira quando está com fome || Qual é {name} com fome?
quitjob=O que faria você largar o emprego para criar || Por qual {name} largaria o emprego?
cry=O que faria você chorar só de olhar || Qual faria {name} chorar com um olhar?
attention=O que você vira quando outra pessoa ganha atenção || Qual é {name} quando outra pessoa ganha atenção?
momsfave=O que sua mãe amaria mais do que você || Qual a mãe de {name} amaria mais do que {name}?`,
  ),
  smallpets: deck(
    'Pets pequenos',
    'bunny=Coelho; hamster=Hamster; parrot=Papagaio; goldfish=Peixinho dourado; turtle=Tartaruga; hedgehog=Ouriço; lizard=Dragão barbudo; guineapig=Porquinho-da-índia; ferret=Furão; chinchilla=Chinchila; cockatiel=Calopsita; budgie=Periquito; betta=Peixe betta; gecko=Lagartixa-leopardo; python=Píton-bola; hermitcrab=Caranguejo-eremita; axolotl=Axolote; tarantula=Tarântula; treefrog=Perereca; rat=Rato de estimação; minipig=Mini porco; chicken=Galinha; duck=Pato',
    `adopt=O pet pequeno que você teria hoje || Qual pet pequeno {name} teria hoje?
childhood=O pet que você queria quando criança || Qual pet {name} queria quando criança?
alive=O pet que você conseguiria manter vivo || Qual pet {name} conseguiria manter vivo?
match=O pet que combina com sua personalidade || Qual pet mais combina com {name}?
work=O pet que você levaria pro trabalho || Qual pet {name} levaria pro trabalho?
lastlife=O pet que você foi em outra vida || Qual pet {name} foi em outra vida?
shoulder=O pet que você deixaria andar no seu ombro || Qual pet andaria no ombro de {name}?
showoff=O pet que você mostraria primeiro aos amigos || Qual pet {name} mostraria primeiro?
dorm=O pet que você queria no quarto da faculdade || Qual pet {name} esconderia no quarto da faculdade?
mansion=O pet para quem você faria uma casa de luxo || Para qual pet {name} faria uma mansão?
celebrity=O pet que teria nome de famoso || A qual pet {name} daria nome de famoso?
hold=O pet que você pegaria no colo sem pensar duas vezes || Qual pet {name} pegaria no colo sem pensar duas vezes?
nearbed=O pet que você nunca deixaria perto da sua cama || Qual pet {name} nunca deixaria perto da cama?
annoy=O pet que você teria para irritar quem mora com você || Com qual pet {name} irritaria quem mora junto?
lose=O pet que você perderia dentro de casa em uma semana || Qual pet {name} perderia em uma semana?
babysit=O pet que você deixaria seu melhor amigo cuidar || De qual pet {name} pediria para você cuidar?
problems=O pet com quem você falaria dos seus problemas || Qual pet ouve todos os problemas de {name}?
travel=O pet com quem você cruzaria o país || Com qual pet {name} cruzaria o país?
scream=O pet que faria você gritar se escapasse || Qual pet solto faria {name} gritar?
blame=O pet que levaria a culpa pela bagunça || Qual pet {name} culparia pela bagunça?
morning=O pet que tem a sua energia de manhã || Qual pet tem a energia de {name} de manhã?
villain=O pet que seria seu comparsa de vilão || Qual pet é o comparsa de vilão de {name}?
dealbreaker=O pet que acabaria com um encontro para você || Qual pet seria inaceitável para {name}?
will=O pet que você colocaria no testamento || Qual pet entra no testamento de {name}?`,
  ),
  wildpets: deck(
    'Pets selvagens',
    'capybara=Capivara; sloth=Bicho-preguiça; fennec=Feneco; redpanda=Panda-vermelho; alpaca=Alpaca; owl=Coruja; otter=Lontra; raccoon=Guaxinim; skunk=Gambá; penguin=Pinguim; koala=Coala; kangaroo=Canguru; tigercub=Filhote de tigre; monkey=Macaco; minihorse=Mini cavalo; goat=Cabra anã; llama=Lhama; flamingo=Flamingo',
    `adopt=O animal selvagem que você teria se fosse legal || Qual animal selvagem {name} teria como pet?
cuddle=O animal que você abraçaria primeiro || Qual animal {name} abraçaria primeiro?
spirit=Seu animal espiritual || Qual é o animal espiritual de {name}?
match=O animal que combina com sua personalidade || Qual animal mais combina com {name}?
lastlife=O animal que você foi em outra vida || Qual animal {name} foi em outra vida?
famous=O animal que você deixaria famoso no Instagram || Qual animal {name} deixaria famoso?
zoo=O animal que você correria para ver primeiro no zoológico || Qual animal {name} corre para ver primeiro no zoológico?
selfie=O animal com quem você queria uma selfie || Com qual animal {name} quer uma selfie?
stuffed=O animal que você compraria de pelúcia || Qual animal {name} compraria de pelúcia?
backyard=O animal que você queria morando no seu quintal || Qual animal {name} queria no quintal?
documentary=O animal de que você veria um documentário || De qual animal {name} veria um documentário?
feed=O animal que você queria alimentar na mão || Qual animal {name} alimentaria na mão?
plusone=O animal que você levaria a um casamento || Qual animal vai com {name} a um casamento?
barfight=O animal que você queria no seu time numa briga de bar || Qual animal {name} quer numa briga de bar?
bathtub=O animal que você deixaria morar na sua banheira || Qual animal poderia morar na banheira de {name}?
commercial=O animal que você adotaria por causa de um comercial triste || Qual animal {name} adotaria por causa de um comercial triste?
getaway=O animal que você queria dirigindo o carro de fuga || Qual animal dirige o carro de fuga de {name}?
crest=O animal que você colocaria no brasão da família || Qual animal está no brasão da família de {name}?
beforenoon=O animal que se move como você antes do meio-dia || Qual animal se move como {name} antes do meio-dia?
foodtaken=O animal que você vira quando pegam sua comida || Qual animal é {name} quando pegam sua comida?
flirts=O animal que paquera como você || Qual animal paquera como {name}?
homealone=O animal que você vira quando não tem ninguém em casa || Qual animal é {name} quando não tem ninguém em casa?
argument=O animal que ganharia de você numa discussão || Qual animal ganharia de {name} numa discussão?
friendssay=O animal que seus amigos diriam que você é || Qual animal os amigos dizem que {name} é?`,
  ),
};

export const DECKS_PT = withItems(BASE, {
  colors: 'mint=Menta; peach=Pêssego; turquoise=Turquesa; maroon=Bordô; olive=Verde-oliva; beige=Bege; silver=Prata; magenta=Magenta; emerald=Esmeralda; rust=Ferrugem',
  flowers: 'plumeria=Plumeria; birdofparadise=Ave-do-paraíso; magnolia=Magnólia; gardenia=Gardênia; marigold=Calêndula; iris=Íris; ranunculus=Ranúnculo; protea=Protea rei; babysbreath=Mosquitinho; succulent=Suculenta',
  sports: 'padel=Padel; waterpolo=Polo aquático; beachvolley=Vôlei de praia; spikeball=Spikeball; gymnastics=Ginástica; cricket=Críquete; rugby=Rúgbi; lacrosse=Lacrosse; mma=MMA; track=Atletismo; cycling=Ciclismo; skiing=Esqui; figureskating=Patinação artística; climbing=Escalada; pingpong=Pingue-pongue; badminton=Badminton; softball=Softbol; discgolf=Disc golf; horseriding=Hipismo; wrestling=Luta livre',
  fastfood: 'kebab=Prato de kebab; gyro=Gyro; shawarma=Shawarma; falafel=Pita de falafel; poke=Poke; ramen=Lámen; padthai=Pad thai; orangechicken=Frango com laranja; fishchips=Fish and chips; cheesesteak=Philly cheesesteak; cornedog=Corn dog; nachos=Nachos completos; burritobowl=Bowl de burrito; banhmi=Bánh mì; sliders=Mini hambúrgueres; mozzsticks=Palitos de muçarela; spammusubi=Spam musubi; platelunch=Plate lunch havaiano',
  breakfast: 'huevos=Huevos rancheros; shakshuka=Shakshuka; lox=Bagel com salmão; bfsando=Sanduíche de café da manhã; chilaquiles=Chilaquiles; crepes=Crepes; hashbrowns=Hash browns; locomoco=Loco moco; fullenglish=Café inglês completo; smoothiebowl=Smoothie bowl; congee=Congee; cinnamontoast=Torrada com geleia; dutchbaby=Dutch baby; steakeggs=Bife com ovos',
  desserts: 'gelato=Gelato; baklava=Baklava; pannacotta=Panna cotta; shortcake=Torta de morango; redvelvet=Red velvet; lavacake=Petit gâteau; cobbler=Cobbler de pêssego; funnelcake=Funnel cake; shaveice=Raspadinha havaiana; malasada=Malassadas; pecanpie=Torta de nozes pecã; eclair=Bomba de chocolate; cannoli=Cannoli; flan=Pudim; tresleches=Bolo três leites; fruittart=Torta de frutas',
  drinks: 'espmartini=Espresso martini; oldfashioned=Old fashioned; kombucha=Kombucha; coconut=Água de coco; arnoldpalmer=Arnold Palmer; horchata=Horchata; rootbeer=Root beer com sorvete; thaitea=Chá tailandês gelado; maitai=Mai tai; sangria=Sangria; spritz=Aperol spritz; seltzer=Hard seltzer; whiskey=Uísque puro; champagne=Champanhe; chocmilk=Achocolatado; icedtea=Chá gelado',
  pizza: 'hawaiian=Havaiana; meatlovers=Carnes; supreme=Suprema; veggie=Vegetariana; fourcheese=Quatro queijos; white=Pizza branca; pesto=Pesto; cbr=Frango, bacon e ranch; prosciutto=Presunto parma e rúcula; sausagepep=Linguiça e pimentão; detroit=Estilo Detroit; deepdish=Deep dish de Chicago; nyslice=Fatia de Nova York; macncheese=Pizza de mac and cheese',
  coffee: 'matchalatte=Matcha latte gelado; cortado=Cortado; oatlatte=Latte com leite de aveia; dirtychai=Dirty chai; vietnamese=Café vietnamita gelado; nitro=Nitro cold brew; brownsugar=Espresso batido com açúcar mascavo; turkish=Café turco',
  datenight: 'wine=Degustação de vinhos; pottery=Aula de cerâmica; sunsetsail=Passeio de veleiro ao pôr do sol; aquarium=Aquário; amusement=Parque de diversões; hotspring=Águas termais; sushidate=Balcão de sushi; bookstore=Livraria e café',
  cars: 'jeep=Jipe 4x4; vintagebug=Carro bolha retrô; jdm=Esportivo dos anos 90; vespa=Lambreta; limo=Limusine; hotrod=Hot rod; cybertruck=Picape futurista; dunebuggy=Bugue',
  travel: 'amalfi=Costa Amalfitana; santorini=Santorini; bora=Bora Bora; seoul=Seul; barcelona=Barcelona; banff=Banff; cappadocia=Capadócia; kyoto=Quioto; tulum=Tulum; norway=Fiordes da Noruega',
  movies: 'crime=True crime; sports=Esportes; anime=Anime; period=Drama de época; zombie=Zumbi; spy=Espionagem',
  music: 'afrobeats=Afrobeats; latinpop=Pop latino; gospel=Gospel; folk=Folk; house=House; broadway=Musicais da Broadway; grunge=Grunge; islandreggae=Música das ilhas',
  powers: 'clone=Se clonar; tele=Telecinese; regen=Nunca se cansar; languages=Falar todas as línguas; plants=Controlar plantas; electric=Raios; portal=Portais; tiny=Encolher',
  shoes: 'crocs=Babuche com pingentes; uggs=Bota de pele de carneiro; jordans=Tênis de basquete retrô; birks=Sandália de cortiça; vans=Slip-on xadrez; docs=Coturno de couro; mules=Mules; rainboots=Galocha',
  sunday: 'church=Igreja; surf=Surfe ao amanhecer; pancakes=Café com panquecas; dogpark=Parque de cachorros; thrift=Brechó; football=Futebol americano na TV; crossword=Palavras cruzadas e café; carwash=Lavar o carro',
  holidays: 'mothersday=Dia das Mães; cincodemayo=Cinco de Mayo; oktoberfest=Oktoberfest; eid=Eid; graduation=Formatura',
  houses: 'brownstone=Brownstone; ranch=Casa térrea de rancho; mediterranean=Villa mediterrânea; houseboat=Casa flutuante; container=Casa contêiner; igloo=Iglu de vidro; plantation=Bangalô havaiano; loft=Loft industrial',
});
