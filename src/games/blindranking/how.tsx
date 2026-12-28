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
import { PLACES, PLACE_MS, TOPICS, VOTE_MS } from './rules.ts';

const ITEMS = ['desserts/donut', 'desserts/brownie', 'desserts/cheesecake', 'desserts/sundae', 'desserts/cookies'].map((k) => optionArt(k)!);
const FACES = ['cat', 'fox', 'panda'].map((face, i) => ({ emoji: '', face, color: AVATAR_COLORS[i * 2]! }));
const LISTS = [[0, 1, 2, 3, 4], [3, 1, 4, 0, 2], [2, 4, 0, 1, 3]];

const useWidth = () => Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER;

/** A picture, and the places it can go. Two are taken. */
function Placing() {
  const w = useWidth();
  const cell = (w - (PLACES - 1) * 6) / PLACES;
  return (
    <View style={{ gap: 12 }}>
      <Enter x={200} turn={6}>
        <OptionCard art={ITEMS[0]!} size={w} height={Math.min(180, w * 0.5)} />
      </Enter>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: PLACES }, (_, i) => {
          const art = i === 1 ? ITEMS[1] : i === 4 ? ITEMS[4] : undefined;
          return (
            <Enter key={i} delay={200 + i * 80} y={80}>
              <View style={{ width: cell, height: cell, overflow: 'hidden', backgroundColor: C.line }}>{art && <Stage art={art} />}</View>
              <View style={{ width: cell, backgroundColor: C.ink, alignItems: 'center' }}>
                <Txt f="l" size={26} c={C.surface}>
                  {i + 1}
                </Txt>
              </View>
            </Enter>
          );
        })}
      </View>
    </View>
  );
}

/** Lists beside each other. `two`: only two, with the places they share marked. */
function Lists({ two }: { two?: boolean }) {
  const w = useWidth();
  const cell = (w - 52 - PLACES * 4) / PLACES;
  const lists = two ? [LISTS[0]!, [0, 2, 1, 3, 4]] : LISTS;
  return (
    <View style={{ gap: 8 }}>
      {lists.map((list, row) => (
        <Enter key={row} delay={row * 120} x={row % 2 ? -200 : 200}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 52 }}>
              <Avatar avatar={FACES[row]!} size={46} />
            </View>
            {list.map((x, i) => (
              <View key={i} style={{ width: cell, height: cell * 1.15 }}>
                <View style={{ width: cell, height: cell * 1.15, overflow: 'hidden', opacity: two && lists.some((l) => l[i] !== x) ? 0.45 : 1 }}>
                  <Stage art={ITEMS[x]!} />
                </View>
                {(two ? row === 1 && lists[0]![i] === x : row === 1 && i === PLACES - 1) && (
                  <Enter delay={500 + (two ? i * 120 : 0)} scale={0.2} spring={POP} style={{ position: 'absolute', right: 0, bottom: 0 }}>
                    <Badge name="tick" size={26} />
                  </Enter>
                )}
              </View>
            ))}
          </View>
        </Enter>
      ))}
    </View>
  );
}

export const howBlindRanking = (): HowCard[] => [
  {
    title: t('Rank it blind'),
    body: t('Five pictures come up, one at a time. Put each in a place from 1 to 5. You have {n} seconds, and it can’t be moved.', { n: PLACE_MS / 1000 }),
    art: <Placing />,
  },
  { title: t('Vote for the best list'), body: t('Then you see everyone’s lists. Vote for the best one that isn’t yours within {n} seconds. Each vote is a point.', { n: VOTE_MS / 1000 }), art: <Lists /> },
  {
    title: t('Two players are a team'),
    body: t('You both score for every picture you put in the same place. Can you get all {n} over {rounds} rounds?', { n: TOPICS * PLACES, rounds: TOPICS }),
    art: <Lists two />,
  },
];
