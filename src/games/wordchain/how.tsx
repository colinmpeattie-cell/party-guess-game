import { View, useWindowDimensions } from 'react-native';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Enter, POP } from '../../ui/motion.tsx';
import { AVATAR_COLORS, GUTTER, MAX_W } from '../../ui/theme.ts';
import type { HowCard } from '../screens.tsx';
import { WordRow, sideLook, type Tone } from './Chain.tsx';
import { CHAINS_PER_GAME, TURN_MS } from './rules.ts';

const FACES = ['cat', 'fox', 'panda', 'trex'].map((face, i) => ({ emoji: '', face, color: AVATAR_COLORS[i * 2]! }));

function Example({ rows }: { rows: [string, Tone, number?][] }) {
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, MAX_W) - 2 * GUTTER;
  const h = Math.min(54, height * 0.066);
  return (
    <View style={{ gap: 6, alignSelf: 'stretch' }}>
      {rows.map(([word, tone, from], i) => (
        <Enter key={i} delay={i * 110} x={-120}>
          <WordRow word={word} tone={tone} from={from} height={tone === 'now' ? h * 1.4 : h} width={w} longest={6} />
        </Enter>
      ))}
    </View>
  );
}

export const howWordChain = (): HowCard[] => [
  {
    title: t('Each word goes with the next'),
    body: t('Camp, fire: campfire. Fire, work: firework. You see the first letter of each word and how long it is.'),
    art: <Example rows={[['CAMP', 'lost'], ['FIRE', 'mine'], ['WORK', 'now', 1], ['O__', 'open'], ['S___', 'open']]} />,
  },
  {
    title: t('Get it right and go again'),
    body: t('You have {n} seconds to type the next word. Get it wrong, and one more letter opens for the other side.', { n: TURN_MS / 1000 }),
    art: <Example rows={[['FIRE', 'mine'], ['WORK', 'mine'], ['OUT', 'theirs'], ['SI__', 'now']]} />,
  },
  {
    title: t('Most words wins'),
    body: t('Every word is a point, over {n} chains. With three or more you play in two teams and take turns typing. Anyone can call out ideas.', { n: CHAINS_PER_GAME }),
    art: (
      <View style={{ alignSelf: 'stretch', gap: 8 }}>
        {[true, false].map((mine, i) => (
          <Enter key={i} delay={i * 140} x={mine ? -200 : 200}>
            <View style={{ backgroundColor: sideLook(mine).bg, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 }}>
              {FACES.slice(i * 2, i * 2 + 2).map((a, k) => (
                <Enter key={a.face} delay={300 + k * 120} scale={0.4} spring={POP}>
                  <Avatar avatar={a} size={64} />
                </Enter>
              ))}
              <Txt f="l" size={54} c={sideLook(mine).fg} style={{ marginLeft: 'auto' }}>
                {mine ? 9 : 7}
              </Txt>
            </View>
          </Enter>
        ))}
      </View>
    ),
  },
];
