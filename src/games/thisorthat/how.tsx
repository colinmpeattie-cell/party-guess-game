import { View, useWindowDimensions } from 'react-native';
import { optionArt } from '../../game/content.ts';
import { ROUND_MULTIPLIER } from '../../game/rules.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { OptionCard } from '../../ui/OptionCard.tsx';
import { Plate } from '../../ui/Plate.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Enter, POP } from '../../ui/motion.tsx';
import { AVATAR_COLORS, C, GUTTER, MAX_W } from '../../ui/theme.ts';
import type { HowCard } from '../screens.tsx';
import { EXACT, GUESS_MS, PICK_MS } from './rules.ts';

const SIDES = ['breakfast/pancakes', 'breakfast/waffles'];
const FACES = ['cat', 'fox', 'panda', 'trex'].map((face, i) => ({ emoji: '', face, color: AVATAR_COLORS[i * 2]! }));

/** The two pictures, with the first one picked or with everyone on their side. */
function Example({ split }: { split?: boolean }) {
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, MAX_W) - 2 * GUTTER;
  return (
    <View style={{ gap: 8 }}>
      {SIDES.map((k, side) => {
        const faces = side ? FACES.slice(3) : FACES.slice(0, 3);
        return (
          <Enter key={k} x={side ? 200 : -200}>
            <View style={{ opacity: !split && side ? 0.45 : 1 }}>
              <OptionCard art={optionArt(k)!} size={w} height={Math.min(170, height * 0.2)} picked={!split && !side} />
            </View>
            {!split && !side && (
              <View style={{ position: 'absolute', right: 0, top: 0 }}>
                <Badge name="tick" size={44} />
              </View>
            )}
            {split && (
              <View style={{ position: 'absolute', left: 8, top: 8, flexDirection: 'row', gap: 6 }}>
                {faces.map((a, i) => (
                  <Enter key={a.face} delay={300 + (side * 3 + i) * 140} y={side ? -120 : 120} scale={0.4} spring={POP}>
                    <Avatar avatar={a} size={48} ring={C.surface} />
                  </Enter>
                ))}
              </View>
            )}
            {split && (
              <View style={{ position: 'absolute', right: 0, top: 0, width: 60, height: 66, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface }}>
                <Txt f="l" size={42}>
                  {faces.length}
                </Txt>
              </View>
            )}
          </Enter>
        );
      })}
    </View>
  );
}

export const howThisOrThat = (): HowCard[] => [
  { title: t('Pick a side in secret'), body: t('Two pictures come up. Tap the one that’s you. You have {n} seconds.', { n: PICK_MS / 1000 }), art: <Example /> },
  { title: t('Guess how the room splits'), body: t('Tap the pictures to set how many people you think are on each. You have {n} seconds. With two players, you guess if they picked the same as you.', { n: GUESS_MS / 1000 }), art: <Example split /> },
  {
    title: t('Exactly right scores big'),
    body: t('With five or more playing, one person off still earns a little. The most points after 3 rounds wins.'),
    art: (
      <View style={{ alignSelf: 'stretch', gap: 8 }}>
        {ROUND_MULTIPLIER.map((x, i) => (
          <Enter key={x} delay={i * 110} x={-120}>
            <Plate inner={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 }}>
              <Txt f="m">{t('Round {n}', { n: i + 1 })}</Txt>
              <Txt f="l">{`+${(EXACT * x).toLocaleString()}`}</Txt>
            </Plate>
          </Enter>
        ))}
      </View>
    ),
  },
];
