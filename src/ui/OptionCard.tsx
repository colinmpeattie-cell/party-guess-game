import { useEffect, useId, useState } from 'react';
import { Image as RNImage, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { ClipPath, Defs, Polygon, Image as SvgImage } from 'react-native-svg';
import type { OptionArt } from '../game/content.ts';
import { IMAGES, SCENES } from '../game/images.ts';
import { CARDS, CREAM, F, INK } from './theme.ts';

const SPOT = require('../../assets/ui/spot.png');
const FLOOR = require('../../assets/ui/floor.png');

export function artSource(art: OptionArt | undefined) {
  if (art?.kind !== 'image') return undefined;
  return art.uri ? { uri: art.uri } : IMAGES[art.key];
}

const isScene = (art: OptionArt | undefined) => art?.kind === 'image' && !art.uri && SCENES.has(art.key);

/** A player's own photo, never cropped: a dark, blurred copy of it fills the space around it. */
export function Photo({ uri }: { uri: string }) {
  const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;
  return (
    <View style={{ ...fill, overflow: 'hidden', backgroundColor: INK }}>
      <Image source={{ uri }} style={{ ...fill, opacity: 0.5 }} contentFit="cover" blurRadius={12} />
      <Image source={{ uri }} style={fill} contentFit="contain" />
    </View>
  );
}

/** How much of a photo may be trimmed so it fills a card, instead of leaving thin strips beside it. */
const TRIM = 0.12;

/** Whether a photo is close enough in shape to a w by h space to simply fill it. */
function useFills(uri: string | undefined, w: number, h: number): boolean {
  const [size, setSize] = useState<{ uri: string; ratio: number } | null>(null);
  useEffect(() => {
    if (!uri) return;
    let live = true;
    RNImage.getSize(uri, (iw, ih) => live && ih > 0 && setSize({ uri, ratio: iw / ih }), () => {});
    return () => {
      live = false;
    };
  }, [uri]);
  if (!size || size.uri !== uri || h <= 0) return false;
  const k = size.ratio / (w / h);
  return Math.min(k, 1 / k) >= 1 - TRIM;
}

/** The cut-out picture on its colored, spotlit stage. Fills its parent. */
export function Stage({ art, slot, pad = 0.04 }: { art: OptionArt | undefined; slot: number; pad?: number }) {
  const card = CARDS[slot % 4]!;
  const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;
  if (art?.kind === 'swatch') return <View style={{ ...fill, backgroundColor: art.color }} />;
  if (art?.uri) return <Photo uri={art.uri} />;
  const scene = isScene(art);
  return (
    <View style={{ ...fill, overflow: 'hidden' }}>
      <Image source={SPOT} tintColor={card.hi} style={fill} contentFit="contain" />
      {!scene && <Image source={FLOOR} tintColor={card.floor} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '16%' }} contentFit="fill" />}
      {scene ? (
        <Image source={artSource(art)} style={fill} contentFit="cover" contentPosition="bottom" />
      ) : (
        <Image source={artSource(art)} style={{ position: 'absolute', top: `${pad * 100}%`, bottom: `${pad * 100}%`, left: '2%', right: '2%' }} contentFit="contain" />
      )}
    </View>
  );
}

/** Text size that keeps a label on one line of `width`, in the narrow pixel font. */
export const labelSize = (label: string, width: number, max: number) => Math.min(max, width / (label.length * 0.46));

/** The card outline: small notches on every corner, one big slice on the outer corner of the 2x2 block. */
function outline(w: number, top: number, h: number, inset: number, slot: number, u: number): string {
  const x0 = inset, y0 = top + inset, x1 = w - inset, y1 = h - inset;
  const [tl, tr, bl, br] = [0, 1, 2, 3].map((i) => (i === slot ? 16 : 2) * u);
  return [
    [x0 + tl!, y0], [x1 - tr!, y0], [x1, y0 + tr!], [x1, y1 - br!],
    [x1 - br!, y1], [x0 + bl!, y1], [x0, y1 - bl!], [x0, y0 + tl!],
  ].map((p) => p.join(',')).join(' ');
}

/** One answer: a pixel-art picture on a bright card, its name on the bar below. */
export function OptionCard({
  art,
  slot,
  size,
  height,
  highlight,
  dim,
}: {
  art: OptionArt;
  /** 0 to 3: which corner of the 2x2 block, which also sets the color. */
  slot: number;
  size: number;
  /** Card height, if taller than wide. Defaults to a square. */
  height?: number;
  highlight?: string;
  dim?: boolean;
}) {
  const card = CARDS[slot % 4]!;
  const h = height ?? size;
  const u = Math.min(size / 112, h / 130);
  const line = Math.max(1, u);
  const edge = 5 * u;
  const bar = 25 * u;
  const rim = highlight ? 3 * u : line;
  const barTop = h - rim - edge - bar;
  // Pictures that reach the card's edges are clipped to its outline; cut-outs never touch the sliced corner.
  const clip = useId().replace(/\W/g, '');
  const full = art.kind === 'image' && (!!art.uri || isScene(art));
  const photo = art.kind === 'image' ? art.uri : undefined;
  const fills = useFills(photo, size - rim * 2, barTop - rim);
  const stageBg = art.kind === 'swatch' ? art.color : card.bg;
  return (
    <View style={{ width: size, height: h, opacity: dim ? 0.35 : 1 }}>
      <Svg width={size} height={h} style={{ position: 'absolute' }}>
        <Polygon points={outline(size, 0, h, 0, slot, u)} fill={highlight ?? INK} />
        <Polygon points={outline(size, edge, h, rim, slot, u)} fill={card.lo} />
        <Polygon points={outline(size, 0, h - edge, rim, slot, u)} fill={card.face} />
        {/* The picture's stage: same outline, cut off flat at the name bar. */}
        <Polygon points={stagePoints(size, barTop, rim, slot, u)} fill={stageBg} />
      </Svg>
      {art.kind === 'image' && (
        <View style={{ position: 'absolute', left: rim, right: rim, top: rim, height: barTop - rim }}>
          {full ? (
            <>
              {!art.uri && <Image source={SPOT} tintColor={card.hi} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} contentFit="contain" />}
              <Svg width={size - rim * 2} height={barTop - rim} style={{ position: 'absolute' }}>
                <Defs>
                  <ClipPath id={clip}>
                    <Polygon points={stagePoints(size - rim * 2, barTop - rim, 0, slot, u)} />
                  </ClipPath>
                </Defs>
                {photo && <Polygon points={stagePoints(size - rim * 2, barTop - rim, 0, slot, u)} fill={INK} />}
                {/* A photo of another shape is shown whole, over a dark copy of itself that fills the card. */}
                <SvgImage href={artSource(art)} width="100%" height="100%" opacity={photo && !fills ? 0.35 : 1} preserveAspectRatio={photo ? 'xMidYMid slice' : 'xMidYMax slice'} clipPath={`url(#${clip})`} />
                {photo && !fills && <SvgImage href={artSource(art)} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" clipPath={`url(#${clip})`} />}
              </Svg>
            </>
          ) : (
            <Stage art={art} slot={slot} />
          )}
        </View>
      )}
      <View style={{ position: 'absolute', left: rim, right: rim, top: barTop, height: line, backgroundColor: INK }} />
      <View style={{ position: 'absolute', left: rim, right: rim, top: barTop + line, height: line, backgroundColor: CREAM }} />
      <View style={{ position: 'absolute', left: rim, right: rim, top: barTop + 2 * line, height: bar - 2 * line, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: INK, fontFamily: F.s, fontSize: labelSize(art.label, size * 0.88, 18 * u) }} numberOfLines={1}>
          {art.label}
        </Text>
      </View>
    </View>
  );
}

function stagePoints(w: number, bottom: number, inset: number, slot: number, u: number): string {
  const [tl, tr] = [0, 1].map((i) => (i === slot ? 16 : 2) * u);
  const x1 = w - inset;
  return [[inset + tl!, inset], [x1 - tr!, inset], [x1, inset + tr!], [x1, bottom], [inset, bottom], [inset, inset + tl!]].map((p) => p.join(',')).join(' ');
}
