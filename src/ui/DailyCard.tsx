import { View } from 'react-native';
import { router } from 'expo-router';
import { t } from '../i18n/index.ts';
import { DAILY, SAVE_EVERY, easternDay, streakOn, weekFilled } from '../game/daily.ts';
import { useAge } from '../backend/age.ts';
import { useDaily } from '../backend/daily.ts';
import { Tap } from './Tap.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** The last days of the streak as squares, seven to a row. Today's is in the accent color once it's done. */
export function Week({ filled, today, size, off = C.line, on = C.ink }: { filled: number; /** Whether the newest one is today. */ today: boolean; size: number; off?: string; on?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: size * 0.3 }}>
      {Array.from({ length: SAVE_EVERY }, (_, i) => (
        <View key={i} style={{ width: size, height: size, backgroundColor: i >= filled ? off : today && i === filled - 1 ? C.pop : on }} />
      ))}
    </View>
  );
}

export const streakText = (n: number) => (n === 1 ? t('1-day streak') : t('{n}-day streak', { n }));

/** The daily game on the home screen, as wide as it is given. Under 13s don't have this game, so for them it is nothing. */
export function DailyCard({ height = 104 }: { height?: number }) {
  const kid = useAge() === 'kid';
  const p = useDaily();
  if (kid) return null;
  const today = easternDay();
  const fresh = p.day !== today;
  const done = !fresh && p.sent;
  const { count } = streakOn(p.streak, today);
  // Yesterday may have had too few players to guess about. Then today's answers are what counts up.
  const n = fresh ? 0 : p.marks.length ? p.marks.filter(Boolean).length : p.picks.length;
  const line = done ? t('Done for today. New questions tomorrow.') : count ? t('{streak}. Keep it going!', { streak: streakText(count) }) : t('Guess what most people picked');
  return (
    <Tap
      onPress={() => router.push('/daily')}
      accessibilityRole="button"
      accessibilityLabel={`${t('Daily 10')}. ${line}`}
      squeeze={0.97}
      style={{ height, flexDirection: 'row', backgroundColor: C.surface, padding: 8, gap: 12 }}
    >
      <View style={{ width: '42%', backgroundColor: C.ink, paddingHorizontal: 12, justifyContent: 'center', gap: 8 }}>
        <Txt f="l" size={38} c={C.surface} lines={1}>
          {`${n}/${DAILY}`}
        </Txt>
        {/* A finished seven starts a new row the next day. */}
        <Week filled={!done && count % SAVE_EVERY === 0 ? 0 : weekFilled(count)} today={done} size={11} on={C.surface} off={`${C.surface}40`} />
      </View>
      <View style={{ flex: 1, justifyContent: 'center', gap: 2 }}>
        <Txt f="m" size={24} lines={1}>
          {t('Daily 10')}
        </Txt>
        <Txt size={15} lines={2}>
          {line}
        </Txt>
      </View>
    </Tap>
  );
}
