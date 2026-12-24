// Stops clearly sexual or hateful words in text that other players will see:
// player names, deck names, photo labels and typed questions.
//
// The words were picked from the "List of Dirty, Naughty, Obscene and Otherwise
// Bad Words" (LDNOOBW, CC BY 4.0) and cover the app's five languages. Words that
// are harmless in one of them (German "dick", Spanish "negro") are left out.
// It can't read photos, and it won't catch everything: reports cover the rest.

const LIST = `
acrotomophilia, alabama hot pocket, alaskan pipeline, anal, anilingus, anus, apeshit, arschficker, arschlecker, arschloch, arsehole, asshole,
assmunch, auto erotic, autoerotic, baby batter, baby juice, ball gag, ball gravy, ball licking, ball sack, ball sucking, bangbros, bangbus, bbw, bdsm,
beaner, beaners, beastiality, beaver lips, bestiality, big breasts, big dick, big tits, bitch, bitches, black cock, blonde on blonde action, blow job,
blow your load, blowjob, blue waffle, blumpkin, boceta, boner, branler, branlette, buceta, bukkake, bullshit, bung hole, bunghole, busty, buttcheeks,
butthole, cacete, camel toe, camgirl, camslut, camwhore, caralho, carpet muncher, carpetmuncher, chupapollas, circlejerk, cleveland steamer, clit,
clitoris, clusterfuck, cock, cocks, concha de tu madre, connard, connasse, cono de tu madre, coprolagnia, coprophilia, creampie, cum, cumming,
cumshot, cumshots, cunnilingus, cunt, darkie, date rape, daterape, deep throat, deepthroat, dick pic, dick pics, dildo, dirty pillows, dirty sanchez,
doggie style, doggiestyle, doggy style, doggystyle, dolcett, dominatrix, donkey punch, double dong, double penetration, dry hump, eat my ass,
ejaculation, encule, enculee, enculeur, erotic, fag, faggot, felch, fellatio, feltch, female squirting, femdom, fick, ficken, filho da puta, fille de
pute, fils de pute, fingerbang, fisting, foda se, foder, follador, follar, foot fetish, footjob, fotze, frotting, fuck, fuckin, fucking, fucktards,
fudge packer, fudgepacker, futanari, g spot, gang bang, gangbang, gay sex, giant cock, gilipollas, girl on top, goatcx, goatse, gokkun, golden shower,
goregasm, gouine, group sex, hacer una paja, hand job, handjob, hentai, hija de puta, hijaputa, hijo de puta, hijoputa, his dick, homoerotic, hot
carl, hure, hurensohn, incest, jack off, jail bait, jailbait, jerk off, jigaboo, jiggaboo, jiggerboo, jizz, kampflesbe, kanake, kike, kill yourself,
knobbing, kys, livesex, male squirting, maricon, mariconazo, masturbate, masturbating, masturbation, menage a trois, mierda, milf, missionary
position, motherfucker, mound of venus, muff diver, muffdiving, my dick, nambla, neger, neonazi, nig nog, nigga, nigger, nimphomania, nipple, nipples,
nique ta mere, nique ta race, nsfw, nudity, nutte, nympho, nymphomania, omorashi, one cup two girls, orgasm, orgy, paedophile, paki, paneleiro,
pedobear, pedophile, pegging, penis, phone sex, piece of shit, pikey, piss pig, pisspig, pole smoker, ponyplay, poon, poontang, poop chute, poopchute,
porn, porno, pornography, porra, pouffiasse, pthc, pubes, pussy, puta, puta que pariu, putas, pute, queaf, queef, raghead, raging boner, rape, raping,
rapist, reverse cowgirl, rimjob, rosy palm, rusty trombone, sac a foutre, sale negre, sale pede, salope, scheisse, schlampe, schlong, schwanzlutscher,
schwuchtel, sex, sexcam, sexo oral, sexual, sexually, shaved beaver, shaved pussy, shemale, shit, shitblimp, shitty, shota, slanteye, slut, sodomize,
sodomy, soplapollas, spic, splooge, splooge moose, spooge, spread legs, strap on, strapon, style doggy, suck dick, sultry women, swastika, tea
bagging, tetas grandes, threesome, thumbzilla, tit, tits, titten, titties, titty, towelhead, tranny, tribadism, trou du cul, tub girl, tubgirl, twat,
two girls one cup, upskirt, urethra play, urophilia, vagina, vai te foder, vai tomar no cu, venus mound, vete a la mierda, viado, vibrator,
vorarephilia, voyeurweb, vulva, wet dream, wetback, white power, whore, wichsen, wichser, worldsex, wrinkled starfish, xochota, xxx, yellow showers,
yiffy, your dick, zoophilia
`;

const WORDS = LIST.split(',').map((w) => w.trim().replace(/\s+/g, ' '));
const SINGLE = new Set(WORDS.filter((w) => !w.includes(' ')));
const PHRASES = WORDS.filter((w) => w.includes(' '));
/** Never part of a harmless word, so they count anywhere: "motherfuckers". */
const STEMS = ['fuck', 'nigger', 'nigga', 'faggot', 'arschloch', 'hurensohn'];
const LOOKALIKES: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's', '!': 'i' };

export function isBlocked(text: string): boolean {
  const tokens = text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9@$!]+/)
    // "really!" is a word with a full stop, but "sh!t" is not. "2024" is just a number.
    .map((w) => w.replace(/!+$/, ''))
    .map((w) => (/[a-z]/.test(w) ? w.replace(/[013457@$!]/g, (c) => LOOKALIKES[c]!) : w))
    .filter(Boolean);
  // "f u c k" and "f.u.c.k"
  const spelled = tokens.join(' ').replace(/\b(?:[a-z] ){2,}[a-z]\b/g, (run) => run.replace(/ /g, ''));
  // "fuuuck"
  const squeezed = spelled.replace(/([a-z])\1{2,}/g, '$1');
  return [spelled, squeezed].some((s) => s.split(' ').some((w) => SINGLE.has(w) || STEMS.some((x) => w.includes(x))) || PHRASES.some((p) => ` ${s} `.includes(` ${p} `)));
}
