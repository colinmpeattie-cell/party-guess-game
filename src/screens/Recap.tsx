import { t } from '../i18n/index.ts';
import { View, useWindowDimensions } from 'react-native';
import type { Player, RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { duoRecap, roundRecap } from '../game/highlights.ts';
import type { Moment } from '../fx/feedback.ts';
import { ROUND_MULTIPLIER, ROUNDS } from '../game/rules.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { DrainBar } from '../ui/DrainBar.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C } from '../ui/theme.ts';
import { Enter, POP } from '../ui/motion.tsx';
import { useFeelAt } from '../ui/Tap.tsx';

/** One award. They come in one at a time, from alternating sides; the number lands last. */
function Highlight({ i, label, player, detail, color, size }: { i: number; label: string; player: Player; detail: string; color: string; size: number }) {
  const delay = 250 + i * 650;
  // Each lands a step higher than the last.
  useFeelAt(`award${Math.min(i, 2) + 1}` as Moment, delay + 200);
  return (
    <Enter delay={delay} x={i % 2 ? 380 : -380}>
      <Plate inner={{ flexDirection: 'row', alignItems: 'center', padding: 12, gap: 16 }}>
        <Enter delay={delay + 120} scale={0.4} turn={i % 2 ? 40 : -40} spring={POP}>
          <Avatar avatar={player.avatar} size={size} />
        </Enter>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt c={C.dim} lines={1}>
            {label}
          </Txt>
          <Txt f="m" size={26} lines={1}>
            {player.name}
          </Txt>
          <Enter delay={delay + 280} scale={2.2} spring={POP} style={{ alignSelf: 'flex-start' }}>
            <Txt f="m" size={22} c={color} lines={1}>
              {detail}
            </Txt>
          </Enter>
        </View>
      </Plate>
    </Enter>
  );
}

export function Recap({ game, s }: { game: GameBackend; s: RoomState }) {
  useFeelAt('move', 0);
  const r = roundRecap(s, s.round);
  const duos = s.mode === 'duos' ? duoRecap(s, s.round) : null;
  const last = s.round >= ROUNDS;
  const { height } = useWindowDimensions();
  const size = height < 700 ? 84 : Math.min(144, Math.round(height * 0.155));
  const mine = s.players.find((p) => p.id === game.playerId)?.score ?? 0;
  return (
    <Screen left={t('Round {n}', { n: s.round })} right={t('{n} pts', { n: mine.toLocaleString() })} style={{ gap: 12 }}>
      <Enter y={-40}>
        <Txt f="l" size={32} center lines={1}>
          {t('Round recap')}
        </Txt>
      </Enter>
      {duos?.map((d, i) => (
        <Highlight key={d.player.id} i={i} size={size} label={t('{right} of {total} right', { right: d.right, total: d.total })} player={d.player} color={C.ink} detail={`+${d.points.toLocaleString()}`} />
      ))}
      {!duos && r.bestGuesser && (
        <Highlight i={0} size={size} label={t('Best guesser')} player={r.bestGuesser.player} color={C.ink} detail={`+${r.bestGuesser.points.toLocaleString()}`} />
      )}
      {!duos && r.bestKnown && <Highlight i={1} size={size} label={t('Best known')} player={r.bestKnown.player} color={C.ink} detail={`${r.bestKnown.pct}%`} />}
      {!duos && r.mystery && <Highlight i={2} size={size} label={t('Biggest mystery')} player={r.mystery.player} color={C.ink} detail={`${r.mystery.pct}%`} />}
      <View style={{ flex: 1 }} />
      {!last && (
        <Enter delay={2300} scale={1.8} spring={POP}>
          <Txt f="m" size={24} c={C.ink} center lines={1}>
            {t('Round {n} is worth {x}x', { n: s.round + 1, x: ROUND_MULTIPLIER[s.round]! })}
          </Txt>
        </Enter>
      )}
      <DrainBar s={s} label={last ? t('Final results are next') : t('Get ready to pick')} />
    </Screen>
  );
}
