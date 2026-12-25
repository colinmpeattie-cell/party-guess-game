import { useEffect, useState, type ReactNode } from 'react';
import { Image as RNImage, Text, View } from 'react-native';
import { Image } from 'expo-image';
import type { OptionArt } from '../game/content.ts';
import { IMAGES } from '../game/images.ts';
import { widthOf } from './Txt.tsx';
import { C, F } from './theme.ts';

const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

export function artSource(art: OptionArt | undefined) {
  if (art?.kind !== 'image') return undefined;
  return art.uri ? { uri: art.uri } : IMAGES[art.key];
}

/** How much of a photo may be trimmed so it fills a card, instead of leaving thin strips beside it. */
const TRIM = 0.12;

/** A player's own photo. It fills the space if it is close to that shape; if not, it is shown whole over a blurred copy of itself. */
export function Photo({ uri }: { uri: string }) {
  const [ratio, setRatio] = useState<{ uri: string; n: number } | null>(null);
  const [box, setBox] = useState(0);
  useEffect(() => {
    let live = true;
    RNImage.getSize(uri, (w, h) => live && h > 0 && setRatio({ uri, n: w / h }), () => {});
    return () => {
      live = false;
    };
  }, [uri]);
  const k = ratio?.uri === uri && box ? ratio.n / box : 0;
  const fits = Math.min(k, 1 / k) >= 1 - TRIM;
  return (
    <View style={{ ...fill, overflow: 'hidden', backgroundColor: C.ink }} onLayout={(e) => setBox(e.nativeEvent.layout.width / Math.max(1, e.nativeEvent.layout.height))}>
      {!fits && <Image source={{ uri }} style={{ ...fill, opacity: 0.5 }} contentFit="cover" blurRadius={12} />}
      <Image source={{ uri }} style={fill} contentFit={fits ? 'cover' : 'contain'} />
    </View>
  );
}

/** The picture of an answer, edge to edge in its parent. */
export function Stage({ art }: { art: OptionArt | undefined }) {
  if (art?.kind === 'swatch') return <View style={{ ...fill, backgroundColor: art.color }} />;
  if (art?.uri) return <Photo uri={art.uri} />;
  return <Image source={artSource(art)} style={{ ...fill, backgroundColor: C.ink }} contentFit="cover" />;
}

/** Text size that keeps a label in block capitals on one line of `width`. */
export const labelSize = (label: string, width: number, max: number) => Math.min(max, (width * 0.97) / widthOf(label));

/** One answer: its photo, with the name on a tag in the corner. */
export function OptionCard({ art, size, height = size, picked, over }: { art: OptionArt; size: number; /** Card height, if not square. */ height?: number; picked?: boolean; /** Drawn on the photo, under the name. */ over?: ReactNode }) {
  const max = Math.min(30, size * 0.14);
  // A long name goes on two lines instead of shrinking until it can't be read.
  const one = labelSize(art.label, size * 0.88, max);
  const two = one < 19 && art.label.includes(' ');
  const font = two ? Math.min(max, 21) : one;
  return (
    <View style={{ width: size, height, overflow: 'hidden', backgroundColor: C.ink }}>
      <Stage art={art} />
      {over}
      {picked && <View pointerEvents="none" style={{ ...fill, borderWidth: Math.max(5, size * 0.035), borderColor: C.pop }} />}
      <View style={{ position: 'absolute', left: 0, bottom: 0, maxWidth: '96%', backgroundColor: picked ? C.pop : C.surface, paddingHorizontal: font * 0.36, paddingVertical: font * 0.14 }}>
        <Text style={{ color: C.ink, fontFamily: F.m, fontSize: font, lineHeight: font * 1.08, textTransform: 'uppercase' }} numberOfLines={two ? 2 : 1} maxFontSizeMultiplier={1.15}>
          {art.label}
        </Text>
      </View>
    </View>
  );
}
