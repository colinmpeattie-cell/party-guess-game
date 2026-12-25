import { View } from 'react-native';
import { Hop } from './motion.tsx';
import { C } from './theme.ts';

/** Three squares that hop in turn, while something is on its way. */
export function Loader({ color = C.ink, size = 10 }: { color?: string; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[0, 1, 2].map((i) => (
        <Hop key={i} delay={i * 110}>
          <View style={{ width: size, height: size, backgroundColor: color }} />
        </Hop>
      ))}
    </View>
  );
}
