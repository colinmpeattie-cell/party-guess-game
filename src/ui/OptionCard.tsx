import { Text, View } from 'react-native';
import type { OptionArt } from '../game/content.ts';
import { C } from './theme.ts';

/** One of the four numbered options. Placeholder art until the Higgsfield images land. */
export function OptionCard({
  art,
  number,
  size,
  highlight,
  dim,
}: {
  art: OptionArt;
  number: number;
  size: number;
  highlight?: string;
  dim?: boolean;
}) {
  const bg = art.kind === 'swatch' ? art.color : art.bg;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 18,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: highlight ? 5 : 0,
        borderColor: highlight,
        opacity: dim ? 0.35 : 1,
        overflow: 'hidden',
      }}
    >
      {art.kind === 'emoji' && <Text style={{ fontSize: size * 0.42 }}>{art.emoji}</Text>}
      <View
        style={{
          position: 'absolute',
          top: 8,
          left: 8,
          width: 30,
          height: 30,
          borderRadius: 15,
          backgroundColor: 'rgba(0,0,0,0.55)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: C.text, fontWeight: '900', fontSize: 16 }}>{number}</Text>
      </View>
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.35)', paddingVertical: 4 }}>
        <Text style={{ color: C.text, textAlign: 'center', fontWeight: '700', fontSize: Math.max(11, size * 0.08) }} numberOfLines={1}>
          {art.label}
        </Text>
      </View>
    </View>
  );
}
