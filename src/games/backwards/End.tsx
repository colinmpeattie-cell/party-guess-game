import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Player, RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { Confetti } from '../../ui/Confetti.tsx';
import { Txt, fitSize } from '../../ui/Txt.tsx';
import { Enter, POP, useAfter, useCountUp } from '../../ui/motion.tsx';
import { C, GUTTER, MAX_W } from '../../ui/theme.ts';
import { dataOf } from './rules.ts';

// When ending.wav has third place, second place and the winner (src/screens/Final.tsx).
const THIRD_AT = 1300;
const SECOND_AT = 3500;
const WINNER_AT = 7000;

/** The guesser doesn't score, so they get a thank you instead of last place. With two there is one score, and the best so far to beat. */
export function BackwardsEnd({ s, meId }: { s: RoomState; meId: string }) {
  return dataOf(s).team ? <Team s={s} meId={meId} /> : <Race s={s} />;
}

const useAcross = () => Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER;

function Race({ s }: { s: RoomState }) {
  const d = dataOf(s);
  const across = useAcross();
  const landed = useAfter(WINNER_AT);
  const ranked = s.players.filter((p) => d.order.includes(p.id)).sort((a, b) => b.score - a.score || a.seat - b.seat);
  const best = ranked[0]!.score;
  const winners = ranked.filter((p) => p.score === best);
  const guesser = s.players.find((p) => p.id === d.guesser);
  const title = !best ? t('Nobody got a word') : winners.length > 1 ? t('{names} tie!', { names: winners.map((p) => p.name).join(' & ') }) : t('{name} wins!', { name: winners[0]!.name });
  const at = (p: Player) => (p.score === best ? WINNER_AT : ranked.indexOf(p) === winners.length ? SECOND_AT : THIRD_AT + (ranked.length - 1 - ranked.indexOf(p)) * 250);
  return (
    <>
      <View style={{ minHeight: 60, justifyContent: 'center', zIndex: 1 }}>
        {landed && !!best && <Confetti rx={across * 0.55} ry={170} />}
        <Enter delay={WINNER_AT} scale={2.4} spring={POP}>
          <Txt f="l" size={fitSize(title, across, 1, 44, 22)} center lines={1}>
            {title}
          </Txt>
        </Enter>
      </View>
      <View style={{ gap: 8 }}>
        {ranked.map((p) => {
          const top = p.score === best && !!best;
          return (
            <Enter key={p.id} delay={at(p)} x={-300}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, backgroundColor: top ? C.pop : C.surface }}>
                <Avatar avatar={p.avatar} size={top ? 84 : 52} />
                <Txt f="m" size={top ? 28 : 21} lines={1} style={{ flex: 1 }}>
                  {p.name}
                </Txt>
                <Txt f="l" size={top ? 50 : 32}>
                  {p.score}
                </Txt>
              </View>
            </Enter>
          );
        })}
      </View>
      {guesser && (
        <Enter delay={WINNER_AT + 500} y={30} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <Avatar avatar={guesser.avatar} size={40} />
          <Txt size={17} style={{ flexShrink: 1 }}>
            {t('{name} did the guessing', { name: guesser.name })}
          </Txt>
        </Enter>
      )}
    </>
  );
}

const BEST_KEY = 'backwards.best.v1';

function Team({ s, meId }: { s: RoomState; meId: string }) {
  const { turns } = dataOf(s);
  const across = useAcross();
  const landed = useAfter(WINNER_AT);
  const score = turns.filter((x) => x.got).length;
  const other = s.players.find((p) => p.id !== meId);
  const n = useCountUp(0, score, SECOND_AT, 3000);
  // The best with this friend, before this game. Kept on this phone only.
  const [before, setBefore] = useState<number | null>(null);
  const name = other?.name ?? '';
  useEffect(() => {
    (async () => {
      const all = JSON.parse((await AsyncStorage.getItem(BEST_KEY)) ?? '{}') as Record<string, number>;
      setBefore(all[name] ?? 0);
      if (score > (all[name] ?? 0)) await AsyncStorage.setItem(BEST_KEY, JSON.stringify({ ...all, [name]: score }));
    })().catch(() => setBefore(0));
  }, [name, score]);
  const better = before !== null && score > before;
  const note = before === null ? ' ' : better ? (before ? t('New best! It was {n}', { n: before }) : t('That’s the score to beat')) : t('Your best together is {n}', { n: before });
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 12, justifyContent: 'center' }}>
        {s.players.map((p, i) => (
          <Enter key={p.id} delay={300 + i * 200} x={i ? 200 : -200}>
            <Avatar avatar={p.avatar} size={104} />
          </Enter>
        ))}
      </View>
      <View style={{ alignItems: 'center', zIndex: 1 }}>
        {landed && score > 0 && <Confetti rx={across * 0.5} ry={170} />}
        <Txt f="l" size={110}>
          {n}
        </Txt>
        <Txt f="m" size={24}>
          {t(score === 1 ? 'word together' : 'words together')}
        </Txt>
        <Enter delay={WINNER_AT} scale={1.8} spring={POP} style={{ marginTop: 8 }}>
          <View style={{ backgroundColor: better ? C.pop : C.surface, paddingHorizontal: 14, paddingVertical: 8 }}>
            <Txt f="m" size={20} center>
              {note}
            </Txt>
          </View>
        </Enter>
      </View>
      {turns.some((x) => x.said) && (
        <Enter delay={WINNER_AT + 500} y={60} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
          {turns.filter((x) => x.said).map((x) => (
            <View key={x.word} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface, paddingLeft: 6, paddingRight: 10, paddingVertical: 6 }}>
              <Badge name={x.got ? 'tick' : 'cross'} size={22} />
              <Txt size={16}>{x.word}</Txt>
            </View>
          ))}
        </Enter>
      )}
    </>
  );
}
