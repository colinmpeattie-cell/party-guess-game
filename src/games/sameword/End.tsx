import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Confetti } from '../../ui/Confetti.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Enter, POP, useAfter } from '../../ui/motion.tsx';
import { C, MAX_W } from '../../ui/theme.ts';
import { dataOf, pointsOn } from './rules.ts';
import { Faces, names, shown } from './words.tsx';

/** The beats of ending.wav, as in screens/Final.tsx: one for each round, then the total. */
const ROUNDS_AT = [1300, 3500, 5200];
const TOTAL_AT = 7000;
const BEST_KEY = 'samewordBest.v1';

/** The best total with the same partners on this phone before this game, by their names. Keeps the new one. */
async function bestBefore(partners: string, total: number): Promise<number> {
  const raw = await AsyncStorage.getItem(BEST_KEY);
  const all = raw ? (JSON.parse(raw) as Record<string, number>) : {};
  const best = all[partners] ?? 0;
  if (total > best) await AsyncStorage.setItem(BEST_KEY, JSON.stringify({ ...all, [partners]: total }));
  return best;
}

/** The results when everyone was on the same side: how each round went, and the total to beat next time. */
export function End({ s, meId }: { s: RoomState; meId: string }) {
  const { rounds } = dataOf(s);
  const { width, height } = useWindowDimensions();
  // On a short phone the total has to fit above the buttons.
  const small = height < 740;
  const total = s.players.find((p) => p.id === meId)!.score;
  const landed = useAfter(TOTAL_AT);
  const partners = s.players
    .filter((p) => p.id !== meId)
    .map((p) => p.name.trim().toLowerCase())
    .sort()
    .join('\n');
  const [best, setBest] = useState<number | null>(null);
  useEffect(() => {
    bestBefore(partners, total).then(setBest, () => {});
    // Once: a second look would find this game's own total.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const news = best === null || !total ? '' : best === 0 ? t('Your first score to beat') : total > best ? t('New best! It was {n}', { n: best }) : t('Your best is {n}', { n: best });
  return (
    <View style={{ gap: 12 }}>
      <View style={{ alignItems: 'center', gap: small ? 4 : 8 }}>
        <Faces players={s.players} size={small ? 52 : 84} />
        <Txt f="m" size={22} center lines={1}>
          {names(s.players)}
        </Txt>
      </View>
      <View style={{ gap: small ? 6 : 8 }}>
        {rounds.map((r, i) => {
          const at = r.groups.findIndex((g) => g.includes(meId));
          const n = r.solved[at] ?? null;
          const [by, word] = Object.entries((n && r.tries[at]?.[n - 1]?.words) || {})[0] ?? [];
          return (
            <Enter key={i} delay={ROUNDS_AT[i]} x={-300}>
              <View style={{ backgroundColor: C.surface, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: small ? 3 : 8 }}>
                <View style={{ flex: 1 }}>
                  <Txt size={15} c={C.dim}>
                    {n ? `${t('Round {n}', { n: i + 1 })} · ${t('Try {n}', { n })}` : t('Round {n}', { n: i + 1 })}
                  </Txt>
                  <Txt f="m" size={24} lines={1}>
                    {word ? shown(word, by!) : t('No match')}
                  </Txt>
                </View>
                <Txt f="l" size={34}>
                  {n ? `+${pointsOn(n)}` : '0'}
                </Txt>
              </View>
            </Enter>
          );
        })}
      </View>
      <View style={{ minHeight: small ? 88 : 128, zIndex: 1 }}>
        {landed && <Confetti rx={Math.min(width, MAX_W) * 0.5} ry={170} />}
        <Enter delay={TOTAL_AT} scale={1.8} spring={POP}>
          <View style={{ backgroundColor: C.pop, alignItems: 'center', paddingVertical: small ? 6 : 12 }}>
            <Txt f="l" size={small ? 44 : 64} lines={1}>
              {t('{n} points', { n: total })}
            </Txt>
            {!!news && <Txt center>{news}</Txt>}
          </View>
        </Enter>
      </View>
    </View>
  );
}
