import type { ReactNode } from 'react';
import { ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from './theme.ts';

export function Screen({ children, scroll, style, bg = C.bg }: { children: ReactNode; scroll?: boolean; style?: ViewStyle; bg?: string }) {
  const inner = { padding: 20, flexGrow: 1, ...style };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      {scroll ? (
        <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={{ flex: 1, ...inner }}>{children}</View>
      )}
    </SafeAreaView>
  );
}
