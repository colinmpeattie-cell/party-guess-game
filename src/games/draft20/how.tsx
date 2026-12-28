import { View, useWindowDimensions } from 'react-native';
import { optionArt } from '../../game/content.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { OptionCard, Stage } from '../../ui/OptionCard.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Enter, POP } from '../../ui/motion.tsx';
import { AVATAR_COLORS, C, GUTTER, MAX_W } from '../../ui/theme.ts';
import type { HowCard } from '../screens.tsx';
import { BID_MS, MONEY, TEAM } from './rules.ts';

const FACES = ['cat', 'trex', 'fox', 'panda', 'bunny'].map((face, i) => ({ emoji: '', face, color: AVATAR_COLORS[i]! }));
const TEAMS = [
  ['fastfood/burger', 'drinks/lemonade', 'desserts/brownie', 'fastfood/wings', 'fastfood/nachos'],
  ['fastfood/hotdog', 'desserts/applepie', 'drinks/sweettea', 'fastfood/chilifries', 'desserts/cupcake'],
];

const useAcross = () => Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER;

/** A picture that is up, with bids landing on it. */
function Bids() {
  const w = useAcross();
  const { height } = useWindowDimensions();
  return (
    <Enter x={200}>
      <OptionCard art={optionArt('fastfood/burger')!} size={w} height={Math.min(300, height * 0.34)} />
      <View style={{ position: 'absolute', right: 0, top: 0, gap: 6, alignItems: 'flex-end' }}>
        {[4, 7].map((n, i) => (
          <Enter key={n} delay={400 + i * 500} scale={0.4} spring={POP}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, backgroundColor: C.surface }}>
              <Avatar avatar={FACES[i]!} size={42} />
              <Txt f="l" size={36}>
                ${n}
              </Txt>
            </View>
          </Enter>
        ))}
      </View>
    </Enter>
  );
}

/** Two teams of five beside their drafters, or with the votes. */
function Teams({ voted }: { voted?: boolean }) {
  const w = useAcross();
  const thumb = (w - 12 - 4 * (TEAM - 1)) / TEAM;
  return (
    <View style={{ gap: 12, alignSelf: 'stretch' }}>
      {TEAMS.map((team, x) => (
        <Enter key={x} delay={x * 120} x={x ? 200 : -200}>
          <View style={{ backgroundColor: voted && !x ? C.pop : C.surface, padding: 6, gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 }}>
              <Avatar avatar={FACES[x]!} size={46} />
              {!voted ? (
                <Txt f="l" size={34}>
                  ${x ? 3 : 0}
                </Txt>
              ) : (
                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 4 }}>
                  {(x ? FACES.slice(4) : FACES.slice(2, 4)).map((a, i) => (
                    <Enter key={a.face} delay={500 + (x * 2 + i) * 250} y={100} scale={0.4} spring={POP}>
                      <Avatar avatar={a} size={40} />
                    </Enter>
                  ))}
                  {!x && <Badge name="star" size={40} />}
                </View>
              )}
            </View>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {team.map((k) => (
                <View key={k} style={{ width: thumb, height: thumb, overflow: 'hidden' }}>
                  <Stage art={optionArt(k)} />
                </View>
              ))}
            </View>
          </View>
        </Enter>
      ))}
    </View>
  );
}

export const howDraft20 = (): HowCard[] => [
  {
    title: t('Bid on each pick'),
    body: t('Two players get a pretend ${n} each. Ten pictures come up one at a time. Take turns raising until one says “Take it”. You have {s} seconds per turn.', { n: MONEY, s: BID_MS / 1000 }),
    art: <Bids />,
  },
  {
    title: t('Build a team of five'),
    body: t('Out of money? You only get what the other one passes on. Once a team is full, the rest go to the other player for free.'),
    art: <Teams />,
  },
  {
    title: t('Everyone else votes'),
    body: t('The better team wins. If the vote is tied, more money left wins. With only two playing, share both teams and let your friends decide.'),
    art: <Teams voted />,
  },
];
