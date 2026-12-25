import { t, useLang } from '../i18n/index.ts';
import { RELATIONS } from '../i18n/relations.ts';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Alert, Animated, Easing, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { howSeen, loadProfile, setGame } from '../backend/store.ts';
import type { Profile } from '../backend/types.ts';
import { onlineConfigured, resumeOnline, savedSeat } from '../backend/online.ts';
import { useAge } from '../backend/age.ts';
import { useOwnership } from '../backend/purchases.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { useReducedMotion } from 'react-native-reanimated';
import { optionArt } from '../game/content.ts';
import { Icon } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Logo } from '../ui/Logo.tsx';
import { Stage } from '../ui/OptionCard.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt, fitSize } from '../ui/Txt.tsx';
import { C, F, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';
import { Enter, POP } from '../ui/motion.tsx';

export default function Home() {
  const owned = useOwnership();
  const kid = useAge() === 'kid';
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [seat, setSeat] = useState<string | null>(null);
  const [rejoining, setRejoining] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProfile().then(setProfile);
      savedSeat().then((s) => setSeat(s?.code ?? null));
    }, []),
  );

  const rejoin = async () => {
    setRejoining(true);
    try {
      const g = await resumeOnline();
      if (g) {
        setGame(g);
        router.replace('/room');
      } else setSeat(null);
    } catch (e) {
      Alert.alert(t('Could not rejoin'), t((e as Error).message));
    } finally {
      setRejoining(false);
    }
  };

  const go = async (path: '/host' | '/join') => {
    // The first time, a quick look at the rules comes before the name and icon.
    if (!(await howSeen())) router.push({ pathname: '/how', params: { next: path } });
    else if (!profile) router.push({ pathname: '/profile', params: { next: path } });
    else router.push(path);
  };

  const small = useWindowDimensions().height < 700;
  const rejoinable = !!seat && onlineConfigured;

  return (
    <Screen bar={false} style={{ paddingTop: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 }}>
        <Tap onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel={profile ? `${profile.name}. ${t('Your name and character')}` : t('Make your player')} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {profile && <Avatar avatar={profile.avatar} size={48} />}
          <Txt f="m" size={18} c={profile ? C.ink : C.link}>
            {profile?.name ?? t('Make your player')}
          </Txt>
        </Tap>
        <Tap onPress={() => router.push('/settings')} accessibilityRole="button" accessibilityLabel={t('Settings')} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="gear" size={26} c={C.link} />
        </Tap>
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-evenly' }}>
        <Enter scale={0.4} turn={-20} spring={POP}>
          <Bob>
            <Logo size={small ? 104 : 150} />
          </Bob>
        </Enter>
        <View style={{ flex: 1, maxHeight: 300, alignSelf: 'stretch' }}>
          <Fan />
        </View>
        <Enter delay={180} y={30}>
          <RelationTagline />
        </Enter>
      </View>

      <Enter delay={260} y={160} style={{ gap: 8, paddingTop: 14 }}>
        {rejoinable && <Button title={t('Rejoin room {code}', { code: seat! })} onPress={rejoin} busy={rejoining} />}
        <Button title={t('Host a game')} kind={rejoinable ? 'secondary' : 'primary'} onPress={() => go('/host')} disabled={!onlineConfigured} />
        <Button title={t('Join a game')} kind="secondary" onPress={() => go('/join')} disabled={!onlineConfigured} />
        {!kid && (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button title={t('Your packs')} kind="ghost" style={{ flex: 1 }} onPress={() => router.push('/decks')} />
            <Button title={owned.plus ? t('4cast+ member') : t('Get 4cast+')} kind="ghost" style={{ flex: 1 }} onPress={() => router.push('/shop')} />
          </View>
        )}
        {!onlineConfigured && (
          <Txt size={15} c={C.dim} center>
            {t('Online play isn’t set up on this copy yet.')}
          </Txt>
        )}
      </Enter>
    </Screen>
  );
}

/** Floats its children gently up and down. */
function Bob({ children }: { children: ReactNode }) {
  const calm = useReducedMotion();
  const bob = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (calm) return;
    const ease = { duration: 1450, easing: Easing.inOut(Easing.sin), useNativeDriver: true };
    const a = Animated.loop(Animated.sequence([Animated.timing(bob, { toValue: 1, ...ease }), Animated.timing(bob, { toValue: 0, ...ease })]));
    a.start();
    return () => a.stop();
  }, [bob, calm]);
  return <Animated.View style={{ transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [4, -4] }) }] }}>{children}</Animated.View>;
}

const HAND = ['desserts/donut', 'dogs/corgi', 'fastfood/burger', 'cars/supercar'];

/** Four answers held like a hand of cards, as big as the space allows. */
function Fan() {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const h = Math.min(box.h * 0.82, box.w * 0.44, 210);
  const w = h * 0.8;
  return (
    <View style={{ flex: 1 }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {h > 60 &&
        HAND.map((k, i) => {
          const from = i - 1.5;
          return (
            <Enter key={k} delay={120 + i * 70} y={box.h} turn={from * 10} style={{ position: 'absolute', left: box.w / 2 - w / 2 + from * w * 0.68, top: (box.h - h) / 2 + Math.abs(from) ** 2 * h * 0.035 - h * 0.03 }}>
              <View style={{ transform: [{ rotate: `${from * 7}deg` }], width: w, height: h, borderRadius: w * 0.15, borderCurve: 'continuous', borderWidth: 4, borderColor: C.surface, overflow: 'hidden', boxShadow: '0 3px 10px rgba(20,34,74,0.18)' }}>
                <Stage art={optionArt(k)} slot={i} />
              </View>
            </Enter>
          );
        })}
    </View>
  );
}

/** "How well do you really know your ___?" with the last word always changing. */
function RelationTagline() {
  const lang = useLang();
  const { lead, words, end } = RELATIONS[lang];
  const [i, setI] = useState(0);
  const wide = Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER;
  const size = Math.min(...words.map((w) => fitSize(w + end, wide, 1, 42)));
  const fade = useState(() => new Animated.Value(1))[0];

  useEffect(() => {
    const id = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
        setI((n) => (n + 1) % words.length);
        Animated.timing(fade, { toValue: 1, duration: 260, easing: Easing.out(Easing.back(2)), useNativeDriver: true }).start();
      });
    }, 1700);
    return () => clearInterval(id);
  }, [words, fade]);

  const word = {
    opacity: fade,
    transform: [
      { translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) },
      { scale: fade.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
    ],
  };
  return (
    <View style={{ alignItems: 'center', gap: 0 }}>
      <Txt size={fitSize(lead, wide, 1, 21)} center>
        {lead}
      </Txt>
      <Animated.Text
        numberOfLines={1}
        maxFontSizeMultiplier={1}
        style={[
          { color: C.action, fontSize: size, lineHeight: size * 1.25, fontFamily: F.l, textAlign: 'center' },
          word,
        ]}
      >
        {words[i % words.length]}
        {end}
      </Animated.Text>
    </View>
  );
}
