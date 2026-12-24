import { useEffect, useState } from 'react';
import { Image as RNImage, Text, View } from 'react-native';
import { Image } from 'expo-image';
import type { OptionArt } from '../game/content.ts';
import { IMAGES, SCENES } from '../game/images.ts';
import { C, CARDS, F } from './theme.ts';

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

/** The picture of an answer on its own color. Fills its parent: scenes run to the edges, cut-outs get some air. */
export function Stage({ art, slot }: { art: OptionArt | undefined; slot: number }) {
  if (art?.kind === 'swatch') return <View style={{ ...fill, backgroundColor: art.color }} />;
  if (art?.uri) return <Photo uri={art.uri} />;
  const scene = art && SCENES.has(art.key);
  return (
    <View style={{ ...fill, backgroundColor: CARDS[slot % 4] }}>
      <Image source={artSource(art)} style={scene ? fill : { position: 'absolute', top: '7%', bottom: '2%', left: '7%', right: '7%' }} contentFit={scene ? 'cover' : 'contain'} contentPosition={scene ? 'bottom' : 'center'} />
    </View>
  );
}

/** Text size that keeps a label on one line of `width`. */
export const labelSize = (label: string, width: number, max: number) => Math.min(max, width / (label.length * 0.58));

/** One answer: its picture on a bright rounded card, with the name below. */
export function OptionCard({
  art,
  slot,
  size,
  height = size,
  ring,
}: {
  art: OptionArt;
  /** 0 to 3: which corner of the 2x2 block, which also sets the color. */
  slot: number;
  size: number;
  /** Card height, if not square. */
  height?: number;
  /** An outline, to pick this one out. */
  ring?: string;
}) {
  const bar = Math.round(Math.max(26, Math.min(52, height * 0.2)));
  const radius = Math.min(26, size * 0.15);
  // A long name goes on two lines instead of shrinking until it can't be read.
  const one = labelSize(art.label, size * 0.9, bar * 0.46);
  const two = one < 15 && art.label.includes(' ');
  const font = two ? Math.min(bar * 0.34, 16) : one;
  return (
    <View style={{ width: size, height, borderRadius: radius, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: CARDS[slot % 4] }}>
      <View style={{ height: height - bar }}>
        <Stage art={art} slot={slot} />
      </View>
      <View style={{ height: bar, paddingHorizontal: size * 0.04, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: C.ink, fontFamily: F.m, fontSize: font, lineHeight: font * 1.15, textAlign: 'center' }} numberOfLines={two ? 2 : 1} maxFontSizeMultiplier={1.15}>
          {art.label}
        </Text>
      </View>
      {ring && <View pointerEvents="none" style={{ ...fill, borderWidth: Math.max(4, size * 0.03), borderColor: ring, borderRadius: radius, borderCurve: 'continuous' }} />}
    </View>
  );
}
