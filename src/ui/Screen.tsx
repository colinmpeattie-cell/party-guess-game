import { useEffect, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, useWindowDimensions, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n/index.ts';
import { Txt } from './Txt.tsx';
import { C, GUTTER, MAX_W } from './theme.ts';
import { Tap } from './Tap.tsx';

const BG = {
  teal: require('../../assets/ui/bg-teal.png'),
  right: require('../../assets/ui/bg-right.png'),
  wrong: require('../../assets/ui/bg-wrong.png'),
};
const BASE = { teal: C.bg, right: '#0E4B38', wrong: '#4B172B' };
const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

/** A background that fades in over the teal, or out to uncover it. */
function Wash({ bg, delay, out }: { bg: keyof typeof BG; delay: number; out?: boolean }) {
  const seen = useSharedValue(out ? 1 : 0);
  useEffect(() => {
    seen.set(withDelay(delay, withTiming(out ? 0 : 1, { duration: 260 })));
  }, [seen, delay, out]);
  const style = useAnimatedStyle(() => ({ opacity: seen.get() }));
  return (
    <Animated.View pointerEvents="none" style={[fill, { backgroundColor: BASE[bg] }, style]}>
      <Image source={BG[bg]} style={fill} contentFit="cover" />
    </Animated.View>
  );
}

/** A tappable word in the top bar. */
export function BarLink({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Tap onPress={onPress} hitSlop={14} accessibilityRole="button" accessibilityLabel={title}>
      <Txt c={C.gold} size={24} lines={1}>
        {title}
      </Txt>
    </Tap>
  );
}

/** The strip at the very top. On phones with a camera cutout, the words sit centered on each side of it, like the clock does. */
function TopBar({ left, right }: { left: ReactNode; right: ReactNode }) {
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // 59pt and up is a Dynamic Island, 44 to 58 a notch; anything smaller has no camera in the way.
  const camera = top >= 59 ? 136 : top >= 44 ? 216 : 0;
  const side = { width: camera ? (width - camera) / 2 : width / 2, paddingLeft: camera ? 14 : GUTTER, paddingRight: camera ? 6 : GUTTER };
  const wrap = (x: ReactNode) => (typeof x === 'string' ? <Txt size={24} c={C.gold} lines={1}>{x}</Txt> : x);
  return (
    <View style={{ backgroundColor: C.inset, borderBottomWidth: 2, borderBottomColor: C.bronze }}>
      <View style={{ height: camera ? top : 44 + top, paddingTop: camera ? 6 : top, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ ...side, alignItems: camera ? 'center' : 'flex-start' }}>{wrap(left)}</View>
        <View style={{ ...side, paddingLeft: side.paddingRight, paddingRight: side.paddingLeft, alignItems: camera ? 'center' : 'flex-end' }}>{wrap(right)}</View>
      </View>
    </View>
  );
}

export function Screen({
  children,
  scroll,
  style,
  bg = 'teal',
  bgDelay = 0,
  bgBefore = 'teal',
  bar = true,
  left,
  right,
  back,
  footer,
  over,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  bg?: keyof typeof BG;
  /** When the background turns from teal to `bg`. */
  bgDelay?: number;
  /** The background of the screen before, which fades away. */
  bgBefore?: keyof typeof BG;
  /** Leave out the top bar (home). */
  bar?: boolean;
  left?: ReactNode;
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
  const inner: ViewStyle = { ...column, flexGrow: 1, paddingTop: 12, paddingHorizontal: GUTTER, paddingBottom: footer ? 12 : end, ...style };
  return (
    <View style={{ flex: 1, backgroundColor: BASE.teal }}>
      <Image source={BG.teal} style={fill} contentFit="cover" />
      {bgBefore !== 'teal' && <Wash bg={bgBefore} delay={0} out />}
      {bg !== 'teal' && <Wash bg={bg} delay={bgDelay} />}
      {bar ? <TopBar left={back ? <BarLink title={t('Back')} onPress={() => router.back()} /> : left} right={right} /> : <View style={{ height: Math.max(insets.top, 8) }} />}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1, ...inner }}>{children}</View>
        )}
        {footer && (
          <View style={{ backgroundColor: scroll ? C.edge : undefined, borderTopWidth: scroll ? 2 : 0, borderTopColor: C.ink }}>
            <View style={{ ...column, paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: end, gap: 6 }}>{footer}</View>
          </View>
        )}
      </KeyboardAvoidingView>
      {over}
    </View>
  );
}
