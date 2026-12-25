import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Player, RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Num } from '../../ui/Num.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Bump } from '../../ui/motion.tsx';
import { C } from '../../ui/theme.ts';
import type { Data, Side } from './rules.ts';

/** Every row uses the same tile, as wide as the longest word allows. Short words don't get huge ones. */
export const longestOf = (words: readonly string[]) => Math.max(6, ...words.map((w) => w.length));
const GAP = 4;
/** The word being guessed is drawn this much bigger. */
export const BIG = 1.4;

/** Your side is black and the other is white, on every phone. */
export const sideLook = (mine: boolean) => (mine ? { bg: C.ink, fg: C.surface } : { bg: C.surface, fg: C.ink });

export const sideOf = (d: Data, id: string): Side => (d.sides[1].includes(id) ? 1 : 0);
export const playersOf = (s: RoomState, d: Data, side: Side) => d.sides[side].map((id) => s.players.find((p) => p.id === id)).filter((p): p is Player => !!p);
/** A player's name when they are alone on their side. */
export const sideName = (s: RoomState, d: Data, side: Side, mine: boolean) => {
  const all = playersOf(s, d, side);
  return all.length === 1 ? all[0]!.name : mine ? t('Your team') : t('Other team');
};

export type Tone = 'open' | 'mine' | 'theirs' | 'lost' | 'now' | 'typed';

/** One word, a tile for each letter. `from`: the letters from here on were just typed. */
export function WordRow({ word, tone, height, width, longest, from = word.length }: { word: string; tone: Tone; height: number; width: number; longest: number; from?: number }) {
  const now = tone === 'now' || tone === 'typed';
  const w = Math.floor(Math.min(height * 0.86, (width - GAP * (longest - 1)) / longest));
  return (
    <View accessible accessibilityLabel={[...word].map((x) => (x === '_' ? t('blank') : x)).join(' ')} style={{ flexDirection: 'row', gap: GAP, height }}>
      {[...word].map((letter, i) => {
        const blank = letter === '_';
        const typed = !blank && i >= from;
        const look = tone === 'mine' || tone === 'theirs' ? sideLook(tone === 'mine') : { bg: typed ? C.pop : now && !blank ? C.surface : now ? undefined : C.line, fg: C.ink };
        return (
          <Bump key={i} on={blank ? '' : letter} by={1.18}>
            <View style={{ width: w, height, backgroundColor: look.bg, borderWidth: now ? 3 : 0, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
              {!blank && (
                <Txt f="l" size={Math.min(height * 0.62, w * 0.95)} c={look.fg}>
                  {letter}
                </Txt>
              )}
            </View>
          </Bump>
        );
      })}
    </View>
  );
}

export const toneOf = (d: Pick<Data, 'words' | 'owners'>, i: number, mine: Side): Tone => {
  const owner = d.owners[i];
  if (owner !== null && owner !== undefined) return owner === mine ? 'mine' : 'theirs';
  return d.words[i]!.includes('_') ? 'open' : 'lost';
};

/** Both sides with their points. The side whose turn it is stands out. */
export function Score({ s, d, score = d.score, mine, height, now, typist }: { s: RoomState; d: Data; score?: Data['score']; mine: Side; height: number; now?: Side; typist?: string | null }) {
  const half = (side: Side): ReactNode => {
    const look = sideLook(side === mine);
    const all = playersOf(s, d, side);
    const face = Math.min(height - 12, all.length > 2 ? 34 : 44);
    return (
      <View
        key={side}
        accessible
        accessibilityLabel={`${sideName(s, d, side, side === mine)}: ${score[side]}`}
        style={{ flex: 1, height, backgroundColor: look.bg, opacity: now === undefined || now === side ? 1 : 0.45, flexDirection: side === mine ? 'row' : 'row-reverse', alignItems: 'center', paddingHorizontal: 8, gap: 8 }}
      >
        <View style={{ flex: 1, flexDirection: side === mine ? 'row' : 'row-reverse' }}>
          {all.map((p, i) => (
            <View key={p.id} style={{ [side === mine ? 'marginLeft' : 'marginRight']: i ? -face * 0.3 : 0, zIndex: p.id === typist ? 1 : 0, opacity: typist && now === side && p.id !== typist ? 0.55 : 1 }}>
              <Avatar avatar={p.avatar} size={face} />
            </View>
          ))}
        </View>
        <Bump on={score[side]} by={1.3}>
          <Num f="l" size={height * 0.62} c={look.fg}>
            {String(score[side])}
          </Num>
        </Bump>
      </View>
    );
  };
  return <View style={{ flexDirection: 'row', gap: 8 }}>{[mine, (1 - mine) as Side].map(half)}</View>;
}
