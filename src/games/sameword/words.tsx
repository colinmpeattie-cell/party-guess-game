// How words look in Say the Same Word, and which ones this phone covers up.
import { useState } from 'react';
import { View } from 'react-native';
import { isBlocked } from '../../game/blocked.ts';
import type { Player } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Icon } from '../../ui/Badge.tsx';
import { Txt, widthOf } from '../../ui/Txt.tsx';
import { C } from '../../ui/theme.ts';

/** Players reported on this phone. Their words stay covered for the rest of the game. */
const covered = new Set<string>();
export const cover = (playerId: string) => void covered.add(playerId);

/** The word as this phone shows it. An old or changed app could send one the filter would have stopped. */
export const shown = (word: string, by: string) => (covered.has(by) || isBlocked(word) ? '•••' : word);

/** The block capitals are drawn this much larger than the size asked for (ui/Txt.tsx). */
const TALL = 1.2;

/** One player's word in big letters. `word` null: still face down. */
export function WordRow({ p, word, height, pick }: { p: Player | undefined; word: string | null; height: number; /** In the accent color: my own word, or the one that matched. */ pick?: boolean }) {
  const [w, setW] = useState(0);
  const ink = word === null;
  const face = Math.min(64, height - 12);
  const size = Math.min((height * 0.72) / TALL, w ? (w - face - 44) / (widthOf(word ?? '?') * TALL) : 20);
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={word === null ? p?.name : `${p?.name}: ${word}`}
      style={{ height, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 12, backgroundColor: ink ? C.ink : pick ? C.pop : C.surface }}
    >
      {p && <Avatar avatar={p.avatar} size={face} />}
      <View style={{ flex: 1 }}>
        <Txt f="l" size={size} c={ink ? C.surface : C.ink} lines={1}>
          {word ?? '?'}
        </Txt>
      </View>
    </View>
  );
}

/** Icons in a row, each with a tick once `done` has them. */
export function Faces({ players, done, size = 36 }: { players: (Player | undefined)[]; done?: string[]; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {players.map(
        (p) =>
          p && (
            <View key={p.id} accessible accessibilityLabel={done?.includes(p.id) ? `${p.name} ✓` : p.name} style={{ opacity: !done || done.includes(p.id) ? 1 : 0.4 }}>
              <Avatar avatar={p.avatar} size={size} />
              {done?.includes(p.id) && (
                <View style={{ position: 'absolute', right: -4, bottom: -3, backgroundColor: C.pop }}>
                  <Icon name="tick" size={size * 0.5} weight={3.8} />
                </View>
              )}
            </View>
          ),
      )}
    </View>
  );
}

/** "Hanna", "Hanna and Theo" */
export const names = (players: (Player | undefined)[]) => {
  const all = players.flatMap((p) => (p ? [p.name] : []));
  return all.length === 2 ? t('{a} and {b}', { a: all[0]!, b: all[1]! }) : all.join(', ');
};
