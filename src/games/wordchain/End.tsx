import { View, useWindowDimensions } from 'react-native';
import type { RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Confetti } from '../../ui/Confetti.tsx';
import { Num } from '../../ui/Num.tsx';
import { Txt, fitSize } from '../../ui/Txt.tsx';
import { Enter, POP, useAfter, useCountUp } from '../../ui/motion.tsx';
import { C, GUTTER, MAX_W } from '../../ui/theme.ts';
import { playersOf, sideLook, sideName, sideOf } from './Chain.tsx';
import { dataOf, type Side } from './rules.ts';

/** In time with ending.wav, like the podium of the other games (src/screens/Final.tsx). */
const FIRST_AT = 1300;
const SECOND_AT = 3500;
const WINNER_AT = 7000;

/** The two sides and their words. Teams win together, so there is no podium. */
export function WordChainEnd({ s, meId }: { s: RoomState; meId: string }) {
  const d = dataOf(s);
  const mine = sideOf(d, meId);
  const w = Math.min(useWindowDimensions().width, MAX_W);
  const landed = useAfter(WINNER_AT);
  const tied = d.score[0] === d.score[1];
  const best: Side = d.score[1] > d.score[0] ? 1 : 0;
  const title = tied ? t('It’s a tie!') : best === mine && d.sides[mine].length > 1 ? t('Your team wins!') : t('{name} wins!', { name: sideName(s, d, best, best === mine) });
  // The side with fewer words comes first and the winner last, so the room can guess.
  const order: Side[] = tied ? [mine, (1 - mine) as Side] : [best, (1 - best) as Side];
  return (
    <>
      <View style={{ minHeight: 64, justifyContent: 'center', zIndex: 1 }}>
        {landed && <Confetti rx={w * 0.5} ry={170} />}
        <Enter delay={WINNER_AT} scale={2} spring={POP}>
          <Txt f="l" size={fitSize(title, w - 2 * GUTTER, 1, 48, 24)} lines={1}>
            {title}
          </Txt>
        </Enter>
      </View>
      <View style={{ marginHorizontal: -GUTTER, gap: 8 }}>
        {order.map((side, i) => (
          <SideBand key={side} s={s} side={side} mine={side === mine} at={i ? FIRST_AT : SECOND_AT} won={landed && (tied || side === best)} />
        ))}
      </View>
    </>
  );
}

function SideBand({ s, side, mine, at, won }: { s: RoomState; side: Side; mine: boolean; at: number; won: boolean }) {
  const d = dataOf(s);
  const all = playersOf(s, d, side);
  const n = useCountUp(0, d.score[side], at, 850);
  const look = won ? { bg: C.pop, fg: C.ink } : sideLook(mine);
  return (
    <Enter delay={at - 400} x={-300}>
      <View style={{ backgroundColor: look.bg, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: GUTTER, paddingVertical: 12 }}>
        <View style={{ flex: 1, gap: 8 }}>
          <Txt f="m" size={24} c={look.fg} lines={1}>
            {sideName(s, d, side, mine)}
          </Txt>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {all.map((p) => (
              <Avatar key={p.id} avatar={p.avatar} size={all.length > 2 ? 52 : all.length > 1 ? 68 : 84} />
            ))}
          </View>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Num f="l" size={64} c={look.fg}>
            {String(n)}
          </Num>
          <Txt size={16} c={look.fg}>
            {t('words')}
          </Txt>
        </View>
      </View>
    </Enter>
  );
}
