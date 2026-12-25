import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n/index.ts';
import { Enter } from './motion.tsx';
import { C, GUTTER, MAX_W } from './theme.ts';

/** The page behind something that needs all the attention. Tapping it closes that. */
export function Dim({ close, by = 0.72 }: { close: () => void; by?: number }) {
  return <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={t('Close')} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: C.ink, opacity: by }} />;
}

/** A panel that comes up from the bottom, with the page dimmed behind it. */
export function Sheet({ children, close }: { children: ReactNode; close: () => void }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible animationType="fade" transparent onRequestClose={close}>
      <KeyboardAvoidingView style={{ flex: 1, justifyContent: 'flex-end' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Dim close={close} />
        <Enter y={320} style={{ width: '100%', maxWidth: MAX_W, maxHeight: '88%', alignSelf: 'center' }}>
          {/* The page color runs on below, so the bounce never shows a gap. */}
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: -60, height: 80, backgroundColor: C.bg }} />
          <ScrollView style={{ backgroundColor: C.bg, flexGrow: 0 }} contentContainerStyle={{ padding: GUTTER, paddingTop: 24, paddingBottom: Math.max(bottom, 16), gap: 16 }}>
            {children}
          </ScrollView>
        </Enter>
      </KeyboardAvoidingView>
    </Modal>
  );
}
