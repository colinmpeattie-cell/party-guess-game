import { View, useWindowDimensions } from 'react-native';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Plate } from '../../ui/Plate.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Enter, POP } from '../../ui/motion.tsx';
import { AVATAR_COLORS, C } from '../../ui/theme.ts';
import type { HowCard } from '../screens.tsx';
import { Huge } from './Play.tsx';
import { ideasFor } from './asks.ts';
import { ASK_MS, GUESS_MS, NO_GUESS_OFF, pointsFor } from './rules.ts';

const face = (name: string, i: number) => ({ emoji: '', face: name, color: AVATAR_COLORS[i]! });

/** A player with their phone on their forehead. */
function OnForehead() {
  const size = Math.min(210, useWindowDimensions().height * 0.26);
  return (
    <View style={{ alignItems: 'center' }}>
      <Enter scale={0.4} spring={POP}>
        <Avatar avatar={face('fox', 0)} size={size} />
      </Enter>
      <Enter delay={350} y={-120} style={{ position: 'absolute', top: -size * 0.12 }}>
        <View style={{ backgroundColor: C.surface, borderWidth: 6, borderColor: C.ink }}>
          <Huge n={47} width={size * 0.62} height={size * 0.36} />
        </View>
      </Enter>
    </View>
  );
}

function Questions() {
  return (
    <View style={{ alignSelf: 'stretch', gap: 10 }}>
      {ideasFor(0).map((x, i) => (
        <Enter key={x} delay={i * 160} x={i % 2 ? 160 : -160}>
          <View style={{ flexDirection: i % 2 ? 'row-reverse' : 'row', alignItems: 'center', gap: 10 }}>
            <Avatar avatar={face('fox', 0)} size={48} />
            <Plate style={{ flex: 1 }} inner={{ padding: 10 }}>
              <Txt>{x}</Txt>
            </Plate>
          </View>
        </Enter>
      ))}
    </View>
  );
}

function Scores() {
  return (
    <View style={{ alignSelf: 'stretch', gap: 8 }}>
      {[0, 6, 30].map((off, i) => (
        <Enter key={off} delay={i * 110} x={-120}>
          <Plate face={i ? C.surface : C.pop} inner={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 }}>
            <Txt f="m">{off ? t('{n} away', { n: off }) : t('Exactly right')}</Txt>
            <Txt f="l">{`+${pointsFor(off)}`}</Txt>
          </Plate>
        </Enter>
      ))}
    </View>
  );
}

export const howMyNumber = (): HowCard[] => [
  { title: t('Everyone sees your number but you'), body: t('On your turn, hold the phone to your forehead. It shows a number from 1 to 100. The others see it on their phones too.'), art: <OnForehead /> },
  { title: t('Ask your way to it'), body: t('You have {n} seconds. The others answer honestly, but can’t say a number, “higher” or “lower”.', { n: ASK_MS / 1000 }), art: <Questions /> },
  { title: t('Closest wins'), body: t('Tap to hide the number, then guess within {a} seconds. You get 100 points minus how far off you were. No guess counts as {b} off.', { a: GUESS_MS / 1000, b: NO_GUESS_OFF }), art: <Scores /> },
];
