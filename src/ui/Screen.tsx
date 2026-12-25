import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, type ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n/index.ts';
import { Icon } from './Badge.tsx';
import { Txt } from './Txt.tsx';
import { C, GUTTER, MAX_W } from './theme.ts';
import { Tap } from './Tap.tsx';

/** A tappable word in the top bar. */
export function BarLink({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Tap onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={title} style={{ minHeight: 44, justifyContent: 'center' }}>
      <Txt f="m" c={C.ink} size={17} lines={1}>
        {title}
      </Txt>
    </Tap>
  );
}

/** The strip at the top, below the camera: something on each side and the screen's name between them. */
function TopBar({ left, title, right }: { left?: ReactNode; title?: string; right?: ReactNode }) {
  const wrap = (x: ReactNode) =>
    typeof x === 'string' ? (
      <Txt f="m" size={17} lines={1}>
        {x}
      </Txt>
    ) : (
      x
    );
  return (
    <View style={{ height: 48, width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: GUTTER, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ flex: 1, alignItems: 'flex-start' }}>{wrap(left)}</View>
      {!!title && (
        <Txt f="m" size={19} center lines={1} style={{ flexShrink: 1, maxWidth: '62%' }}>
          {title}
        </Txt>
      )}
      <View style={{ flex: 1, alignItems: 'flex-end' }}>{wrap(right)}</View>
    </View>
  );
}

function BackButton() {
  return (
    <Tap onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('Back')} style={{ width: 44, height: 44, marginLeft: -6, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="back" size={24} c={C.ink} weight={3.2} />
    </Tap>
  );
}

export function Screen({
  children,
  scroll,
  style,
  bar = true,
  left,
  title,
  right,
  back,
  footer,
  over,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  /** Leave out the top bar (home). */
  bar?: boolean;
  left?: ReactNode;
  /** The screen's name, in the middle of the bar. */
  title?: string;
  right?: ReactNode;
  /** Shows Back on the left of the bar. */
  back?: boolean;
  /** Stays at the bottom while the rest scrolls. */
  footer?: ReactNode;
  /** Drawn over everything, edge to edge. */
  over?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const end = Math.max(insets.bottom, 12);
  const column = { width: '100%', maxWidth: MAX_W, alignSelf: 'center' } as const;
  const inner: ViewStyle = { ...column, flexGrow: 1, paddingTop: 8, paddingHorizontal: GUTTER, paddingBottom: footer ? 12 : end, ...style };
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ height: Math.max(insets.top, 8) }} />
      {bar && <TopBar left={back ? <BackButton /> : left} title={title} right={right} />}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1, ...inner }}>{children}</View>
        )}
        {footer && (
          <View style={{ borderTopWidth: scroll ? 2 : 0, borderTopColor: C.line }}>
            <View style={{ ...column, paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: end, gap: 8 }}>{footer}</View>
          </View>
        )}
      </KeyboardAvoidingView>
      {over}
    </View>
  );
}
