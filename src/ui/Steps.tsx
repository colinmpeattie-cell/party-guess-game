import { View } from 'react-native';
import { C } from './theme.ts';

/** How far along a few pages are: squares joined by a line, black up to the current one. */
export function Steps({ at, of }: { /** From 1. */ at: number; of: number }) {
  return (
    <View accessible accessibilityLabel={`${at}/${of}`} style={{ flexDirection: 'row', alignItems: 'center' }}>
      {Array.from({ length: of }, (_, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center' }}>
          {i > 0 && <View style={{ width: 10, height: 4, backgroundColor: i < at ? C.ink : C.line }} />}
          <View style={{ width: 14, height: 14, backgroundColor: i < at ? C.ink : C.line }} />
        </View>
      ))}
    </View>
  );
}
