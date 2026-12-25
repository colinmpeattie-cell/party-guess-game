import { View, useWindowDimensions } from 'react-native';
import { optionArt } from '../../game/content.ts';
import { GUESS_SECONDS, ROUND_MULTIPLIER } from '../../game/rules.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { OptionCard } from '../../ui/OptionCard.tsx';
import { Plate } from '../../ui/Plate.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Enter, POP } from '../../ui/motion.tsx';
import { AVATAR_COLORS, C, GUTTER, MAX_W } from '../../ui/theme.ts';
import type { HowCard } from '../screens.tsx';
import { Crossed } from './Gone.tsx';

const FOUR = ['desserts/donut', 'desserts/cookies', 'desserts/churros', 'desserts/brownie'];
/** The one that goes. */
const OUT = 2;
const FACES = ['cat', 'fox', 'panda'].map((face, i) => ({ emoji: '', face, color: AVATAR_COLORS[i * 2]! }));
/** What each of them guesses. */
const GUESSES = [2, 0, 2];

/** Four desserts: one picked in secret, then guessed at, then crossed out. */
function Example({ show }: { show: 'pick' | 'guess' | 'gone' }) {
  const { width, height } = useWindowDimensions();
  const w = Math.min((Math.min(width, MAX_W) - 2 * GUTTER - 4) / 2, height * 0.22);
  return (
    <View style={{ width: w * 2 + 4, flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
      {FOUR.map((k, i) => (
        <Enter key={k} delay={i * 70} scale={0.6} spring={POP}>
          <OptionCard art={optionArt(k)!} size={w} picked={show === 'pick' && i === OUT} over={show === 'gone' && i === OUT && <Crossed size={w * 0.8} delay={700} />} />
          {show === 'pick' && i === OUT && (
            <View style={{ position: 'absolute', right: 0, top: 0 }}>
              <Badge name="cross" size={40} />
            </View>
          )}
          {show === 'guess' && (
            <View style={{ position: 'absolute', left: 6, top: 6, flexDirection: 'row', gap: 4 }}>
              {FACES.map((a, n) =>
                GUESSES[n] === i ? (
                  <Enter key={a.face} delay={450 + n * 200} y={80} scale={0.4} spring={POP}>
                    <Avatar avatar={a} size={44} ring={C.surface} />
                  </Enter>
                ) : null,
              )}
            </View>
          )}
        </Enter>
      ))}
    </View>
  );
}

export const howOneHasToGo = (): HowCard[] => [
  { title: t('Pick one to drop, in secret'), body: t('Before each round you get a few questions of your own. Tap the picture you’d get rid of.'), art: <Example show="pick" /> },
  { title: t('Guess what the others drop'), body: t('Each question is about one player. You get {a} seconds in round 1, {b} in round 2 and {c} in round 3.', { a: GUESS_SECONDS[0]!, b: GUESS_SECONDS[1]!, c: GUESS_SECONDS[2]! }), art: <Example show="guess" /> },
  { title: t('Then it’s gone'), body: t('Their pick gets crossed out. If you guessed it, you score, and more if you were fast.'), art: <Example show="gone" /> },
  {
    title: t('Every round counts more'),
    body: t('After 3 rounds, the most points wins. You also see how well your friends really know you.'),
    art: (
      <View style={{ alignSelf: 'stretch', gap: 8 }}>
        {ROUND_MULTIPLIER.map((x, i) => (
          <Enter key={x} delay={i * 110} x={-120}>
            <Plate inner={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 }}>
              <Txt f="m">{t('Round {n}', { n: i + 1 })}</Txt>
              <Txt f="l">{`${x}x`}</Txt>
            </Plate>
          </Enter>
        ))}
      </View>
    ),
  },
];
