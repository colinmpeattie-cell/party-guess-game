import { t } from '../i18n/index.ts';
import { View, useWindowDimensions } from 'react-native';
import type { Player, RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { roundRecap } from '../game/highlights.ts';
import { ROUND_MULTIPLIER, ROUNDS } from '../game/rules.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { DrainBar } from '../ui/DrainBar.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C } from '../ui/theme.ts';

function Highlight({ label, player, detail, color, size }: { label: string; player: Player; detail: string; color: string; size: number }) {
  return (
    <Plate cut={['tl', 'br']} inner={{ flexDirection: 'row', alignItems: 'center', padding: 12, gap: 16 }}>
      <Avatar avatar={player.avatar} size={size} />
      <View style={{ flex: 1, gap: 2 }}>
        <Txt c={C.dim} lines={1}>
          {label}
        </Txt>
        <Txt f="m" size={36} lines={1}>
          {player.name}
        </Txt>
        <Txt f="m" size={28} c={color} lines={1}>
          {detail}
        </Txt>
      </View>
    </Plate>
  );
}

export function Recap({ game, s }: { game: GameBackend; s: RoomState }) {
  const r = roundRecap(s, s.round);
  const last = s.round >= ROUNDS;
  const size = useWindowDimensions().height < 700 ? 84 : 116;
  const mine = s.players.find((p) => p.id === game.playerId)?.score ?? 0;
  return (
    <Screen left={<Txt size={24}>{t('Round {n}', { n: s.round })}</Txt>} right={t('{n} pts', { n: mine.toLocaleString() })} style={{ paddingHorizontal: 14, gap: 8 }}>
      <Txt f="l" size={40} center lines={1}>
        {t('Round recap')}
      </Txt>
      {r.bestGuesser && (
        <Highlight size={size} label={t('Best guesser')} player={r.bestGuesser.player} color={C.lime} detail={`+${r.bestGuesser.points.toLocaleString()}`} />
      )}
      {r.bestKnown && <Highlight size={size} label={t('Best known')} player={r.bestKnown.player} color={C.sky} detail={`${r.bestKnown.pct}%`} />}
      {r.mystery && <Highlight size={size} label={t('Biggest mystery')} player={r.mystery.player} color={C.pinkText} detail={`${r.mystery.pct}%`} />}
      <View style={{ flex: 1 }} />
      {!last && (
        <Txt f="m" size={30} c={C.gold} center lines={1}>
          {t('Round {n} is worth {x}x', { n: s.round + 1, x: ROUND_MULTIPLIER[s.round]! })}
        </Txt>
      )}
      <DrainBar s={s} label={last ? t('Final results are next') : t('Get ready to pick')} />
    </Screen>
  );
}
