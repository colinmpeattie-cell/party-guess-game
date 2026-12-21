import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import type { OptionArt } from '../game/content.ts';
import { IMAGES } from '../game/images.ts';
import { C, F } from './theme.ts';

/** One of the four numbered options: a color swatch or a PS2-style picture. */
export function OptionCard({
  art,
  number,
  size,
  height,
  highlight,
  dim,
}: {
  art: OptionArt;
  number: number;
  size: number;
  /** Card height, if taller than wide. Defaults to a square. */
  height?: number;
  highlight?: string;
  dim?: boolean;
}) {
  const source = art.kind === 'image' ? (art.uri ? { uri: art.uri } : IMAGES[art.key]) : undefined;
  return (
    <View
      style={{
        width: size,
        height: height ?? size,
        borderRadius: 18,
        backgroundColor: art.kind === 'swatch' ? art.color : C.card,
        borderWidth: highlight ? 5 : 0,
        borderColor: highlight,
        opacity: dim ? 0.35 : 1,
        overflow: 'hidden',
      }}
    >
      {source !== undefined && (
        <Image source={source} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={120} />
      )}
      <View
        style={{
          position: 'absolute',
          top: 8,
          left: 8,
          width: 30,
          height: 30,
          borderRadius: 15,
          backgroundColor: 'rgba(0,0,0,0.6)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: C.text, fontFamily: F.display, fontSize: 16 }}>{number}</Text>
      </View>
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)', paddingVertical: 5 }}>
        <Text style={{ color: C.text, textAlign: 'center', fontFamily: F.heavy, fontSize: Math.max(11, size * 0.075) }} numberOfLines={1}>
          {art.label}
        </Text>
      </View>
    </View>
  );
}
