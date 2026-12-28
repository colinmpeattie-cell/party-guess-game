import { View, useWindowDimensions } from 'react-native';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Enter, Hop, POP } from '../../ui/motion.tsx';
import { AVATAR_COLORS, C } from '../../ui/theme.ts';
import type { HowCard } from '../screens.tsx';
import { TARGETS, TEAM_MS } from './rules.ts';
import { RECORD_MS } from './useTurn.ts';

const face = (k: string, i: number) => ({ emoji: '', face: k, color: AVATAR_COLORS[i]! });
const [CAT, FOX, PANDA] = [face('cat', 0), face('fox', 2), face('panda', 4)];

function Faces() {
  const size = Math.min(120, useWindowDimensions().height * 0.16);
  return (
    <Hop>
      <Avatar avatar={PANDA} size={size * 1.4} />
    </Hop>
  );
}

/** A word and its reverse, one above the other. */
function Words() {
  return (
    <View style={{ alignSelf: 'stretch', gap: 8 }}>
      {[false, true].map((mirror) => (
        <Enter key={String(mirror)} delay={mirror ? 500 : 0} x={mirror ? 200 : -200}>
          <View style={{ backgroundColor: C.ink, alignItems: 'center', paddingVertical: 16 }}>
            <Txt f="l" size={52} c={mirror ? C.pop : C.surface} style={{ transform: mirror ? [{ scaleX: -1 }] : undefined }}>
              Banana
            </Txt>
          </View>
        </Enter>
      ))}
    </View>
  );
}

export const howBackwards = (): HowCard[] => [
  { title: t('The guesser covers their ears'), body: t('With three or more, one person guesses the whole game. The others take turns to speak.'), art: <Faces /> },
  { title: t('Say the word backwards'), body: t('Your phone plays a word, then plays it backwards. Copy those sounds. You have {n} seconds, and one recording. The words are in English.', { n: RECORD_MS / 1000 }), art: <Words /> },
  {
    title: t('They hear it in reverse'),
    body: t('Your phone flips your recording. If the guesser can tell the word, you get the point. The recording stays on your phone and is deleted after the turn.'),
    art: (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Avatar avatar={CAT} size={104} />
        <Enter delay={400} scale={0.2} spring={POP}>
          <View style={{ backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 10 }}>
            <Txt f="l" size={34}>
              Banana?
            </Txt>
          </View>
        </Enter>
      </View>
    ),
  },
  {
    title: t('First to {a} or {b} wins', { a: TARGETS[0], b: TARGETS[1] }),
    body: t('Only two of you? Then you’re a team. Swap after every word, and get as many as you can in {n} minutes.', { n: TEAM_MS / 60_000 }),
    art: (
      <View style={{ alignSelf: 'stretch', gap: 8 }}>
        {[[CAT, 3], [FOX, 1]].map(([a, score], i) => (
          <Enter key={i} delay={i * 110} x={-120}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface, padding: 10 }}>
              <Avatar avatar={a as typeof CAT} size={52} />
              <View style={{ flex: 1 }} />
              {[0, 1, 2].map((n) => (
                <View key={n} style={{ width: 34, height: 34, backgroundColor: C.line }}>
                  {n < (score as number) && <Badge name="tick" size={34} />}
                </View>
              ))}
            </View>
          </Enter>
        ))}
      </View>
    ),
  },
];
