import { t, useLang } from '../i18n/index.ts';
import { RELATIONS } from '../i18n/relations.ts';
import { Image } from 'expo-image';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { howSeen, loadProfile, setGame } from '../backend/store.ts';
import type { Profile } from '../backend/types.ts';
import { onlineConfigured, resumeOnline, savedSeat } from '../backend/online.ts';
import { useAge } from '../backend/age.ts';
import { useOwnership } from '../backend/purchases.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt, fitSize } from '../ui/Txt.tsx';
import { C, F, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';
import { invite } from '../ui/links.ts';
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

  return (
    <Screen bar={false} style={{ paddingTop: 4 }}>
      <View style={{ alignItems: 'flex-end', minHeight: 48 }}>
        <Tap onPress={() => router.push('/settings')} accessibilityRole="button" accessibilityLabel={t('Settings')} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Txt size={24}>{profile?.name ?? t('Settings')}</Txt>
          {profile && <Avatar avatar={profile.avatar} size={48} />}
        </Tap>
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Enter scale={0.5} spring={POP}>
          <FloatingFour room={seat && onlineConfigured ? 66 : 0} />
        </Enter>
        <Enter delay={180} y={30}>
          <RelationTagline />
        </Enter>
      </View>

      <Enter delay={260} y={160} style={{ gap: 6 }}>
        {seat && onlineConfigured && <Button title={t('Rejoin room {code}', { code: seat })} kind="go" onPress={rejoin} busy={rejoining} />}
        <Button title={t('Host a game')} cut={['tl', 'tr']} onPress={() => go('/host')} disabled={!onlineConfigured} />
        <Button title={t('Join a game')} kind="secondary" onPress={() => go('/join')} disabled={!onlineConfigured} />
        {!kid && (
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Button title={t('Your packs')} kind="ghost" style={{ flex: 1 }} onPress={() => router.push('/decks')} />
            <Button title={owned.plus ? t('4cast+ member') : t('Get 4cast+')} kind="ghost" style={{ flex: 1 }} onPress={() => router.push('/shop')} />
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Button title={t('How to play')} kind="ghost" cut={['bl']} style={{ flex: 1 }} onPress={() => router.push('/how')} />
          <Button title={t('Invite friends')} kind="ghost" cut={['br']} style={{ flex: 1 }} onPress={() => invite()} />
        </View>
        {!onlineConfigured && (
          <Txt size={18} c={C.dim} center>
            {t('Online play isn’t set up on this copy yet.')}
          </Txt>
        )}
      </Enter>
    </Screen>
  );
}

const MOVING = require('../../assets/ui/logo.webp');
const STILL = require('../../assets/ui/logo-still.webp');
const LOGO_SHAPE = 760 / 876; // width over height

/** The sway is rendered into the picture (scripts/art/logo3d.py); the app only bobs it. */
function FloatingFour({ room }: { room: number }) {
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const calm = useReducedMotion();
  // The name row, tagline and buttons take about 408pt, plus `room` for the Rejoin button. Short phones get a smaller 4.
  const free = height - Math.max(top, 8) - Math.max(bottom, 12) - 408 - room;
  const h = Math.max(110, Math.min(width * 0.88, height * 0.4, 400, free));
  const bob = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (calm) return;
    const ease = { duration: 1450, easing: Easing.inOut(Easing.sin), useNativeDriver: true };
    const a = Animated.loop(Animated.sequence([Animated.timing(bob, { toValue: 1, ...ease }), Animated.timing(bob, { toValue: 0, ...ease })]));
    a.start();
    return () => a.stop();
  }, [bob, calm]);

  return (
    <Animated.View style={{ transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [5, -5] }) }] }}>
      <Image source={calm ? STILL : MOVING} placeholder={STILL} placeholderContentFit="contain" style={{ width: h * LOGO_SHAPE, height: h }} contentFit="contain" useAppleWebpCodec={false} />
    </Animated.View>
  );
}

/** "How well do you really know your ___?" with the last word always changing. */
function RelationTagline() {
  const lang = useLang();
  const { lead, words, end } = RELATIONS[lang];
  const [i, setI] = useState(0);
  const wide = Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER;
  const size = Math.min(...words.map((w) => fitSize(w + end, wide, 1, 50)));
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
    <View style={{ alignItems: 'center', marginTop: 16, gap: 2 }}>
      <Txt size={fitSize(lead, wide, 1, 25)} center>
        {lead}
      </Txt>
      <Animated.Text
        numberOfLines={1}
        maxFontSizeMultiplier={1}
        style={[
          { color: C.pinkText, fontSize: size, lineHeight: size, fontFamily: F.l, textAlign: 'center', textShadowColor: C.ink, textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0.01 },
          word,
        ]}
      >
        {words[i % words.length]}
        {end}
      </Animated.Text>
    </View>
  );
}
