import { View } from 'react-native';
import { t } from '../../i18n/index.ts';
import type { Player } from '../../game/types.ts';
import { Plate } from '../../ui/Plate.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Enter } from '../../ui/motion.tsx';
import { AVATAR_COLORS } from '../../ui/theme.ts';
import type { HowCard } from '../screens.tsx';
import { TYPE_MS, pointsOn } from './rules.ts';
import { WordRow } from './words.tsx';

const hanna = { id: 'a', name: 'Hanna', avatar: { emoji: '', face: 'p:w:wavy:1:10:3:1:0', color: AVATAR_COLORS[1]! } } as Player;
const theo = { id: 'b', name: 'Theo', avatar: { emoji: '', face: 'trex', color: AVATAR_COLORS[4]! } } as Player;

const Example = ({ a, b, match }: { a: string; b: string; match?: boolean }) => (
  <View style={{ alignSelf: 'stretch', gap: 8 }}>
    <Enter x={-200}>
      <WordRow p={hanna} word={a} height={92} pick={match} />
    </Enter>
    <Enter x={200} delay={120}>
      <WordRow p={theo} word={b} height={92} pick={match} />
    </Enter>
  </View>
);

export const howSameWord = (): HowCard[] => [
  { title: t('Both say any word'), body: t('You play in pairs. Type the first word you think of. You see each other’s word at the same time.'), art: <Example a={t('Beach')} b={t('Snow')} /> },
  { title: t('Now find the word in between'), body: t('What links the two? Type it. You keep going until you both say the same word, and you have {n} seconds each time.', { n: TYPE_MS / 1000 }), art: <Example a={t('Vacation')} b={t('Vacation')} match /> },
  {
    title: t('Fewer tries, more points'),
    body: t('There are 3 rounds. With four or more playing, you get a new partner each time.'),
    art: (
      <View style={{ alignSelf: 'stretch', gap: 8 }}>
        {[1, 2, 3, 10].map((n, i) => (
          <Enter key={n} delay={i * 110} x={-120}>
            <Plate inner={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 }}>
              <Txt f="m">{t('Try {n}', { n })}</Txt>
              <Txt f="l">{`+${pointsOn(n)}`}</Txt>
            </Plate>
          </Enter>
        ))}
      </View>
    ),
  },
];
