import { useState } from 'react';
import { View } from 'react-native';
import type { Game, GameArt } from '../games/list.ts';
import { optionArt } from '../game/content.ts';
import { t } from '../i18n/index.ts';
import { Stage } from './OptionCard.tsx';
import { Tap } from './Tap.tsx';
import { Txt, widthOf } from './Txt.tsx';
import { C } from './theme.ts';

const ART_H = 92;

/** Photos side by side, edge to edge. */
export function PhotoStrip({ pics, out, height }: { pics: string[]; out?: number; height: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3, height }}>
      {pics.map((key, i) => (
        <View key={key} style={{ flex: 1, overflow: 'hidden', backgroundColor: C.ink }}>
          <Stage art={optionArt(key)} />
          {i === out && (
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: `${C.ink}B3`, alignItems: 'center', justifyContent: 'center' }}>
              <Txt f="l" size={40} c={C.surface}>
                X
              </Txt>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

/** Words as large as fit, white on black, with the last one in the accent. */
function Words({ words, mirror, height }: { words: string[]; mirror?: boolean; height: number }) {
  const [w, setW] = useState(0);
  const shown = words.map((x) => t(x));
  // Block letters are drawn 1.2 times as large as the size asked for.
  const size = Math.min((height - 16) / shown.length / 1.13, ...shown.map((x) => (w - 24) / (widthOf(x) * 1.2)));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {w > 0 &&
        shown.map((x, i) => (
          <Txt key={i} f="l" size={size} c={i === shown.length - 1 ? C.pop : C.surface} style={{ lineHeight: size * 1.13, transform: mirror ? [{ scaleX: -1 }] : undefined }}>
            {x}
          </Txt>
        ))}
    </View>
  );
}

/** What a game looks like: its photos, or its words. */
export const GameArtView = ({ art, height }: { art: GameArt; height: number }) => ('pics' in art ? <PhotoStrip pics={art.pics} out={art.out} height={height} /> : <Words {...art} height={height} />);

/** One game on home: what it looks like, its name and what you do. */
export function GameTile({ game, onPress }: { game: Game; onPress: () => void }) {
  const line = t(game.line);
  const [w, setW] = useState(0);
  // A long name shrinks until it is on one line.
  const size = w ? Math.min(game.wide ? 28 : 19, w / (widthOf(game.name) * 1.2 * 1.04)) : 19;
  return (
    <Tap onPress={onPress} squeeze={0.97} accessibilityRole="button" accessibilityLabel={`${game.name}. ${line}`} style={{ flexBasis: game.wide ? '100%' : '40%', flexGrow: 1 }}>
      <View style={{ flex: 1, backgroundColor: C.surface, padding: 6, flexDirection: game.wide ? 'row' : 'column', alignItems: game.wide ? 'center' : 'stretch' }}>
        <View style={game.wide ? { width: '42%' } : undefined}>
          <GameArtView art={game.art} height={ART_H} />
        </View>
        <View style={{ flex: game.wide ? 1 : undefined, paddingTop: 6, paddingBottom: 4, marginHorizontal: game.wide ? 14 : 4 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          <Txt f="m" size={size} lines={1}>
            {game.name}
          </Txt>
          <Txt size={14} c={C.dim} lines={2} style={{ lineHeight: 18 }}>
            {line}
          </Txt>
        </View>
      </View>
    </Tap>
  );
}
