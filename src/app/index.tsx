import { t, useLang } from '../i18n/index.ts';
import { RELATIONS } from '../i18n/relations.ts';
import { Image } from 'expo-image';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing, Pressable, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { loadProfile, setGame } from '../backend/store.ts';
import type { Profile } from '../backend/types.ts';
import { onlineConfigured, resumeOnline, savedSeat } from '../backend/online.ts';
import { useOwnership } from '../backend/purchases.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Flame } from '../ui/Bomb.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt, fitSize } from '../ui/Txt.tsx';
import { C, F, MAX_W } from '../ui/theme.ts';

export default function Home() {
  const owned = useOwnership();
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

  const go = (path: '/host' | '/join' | '/host?practice=1') => {
    if (!profile) router.push({ pathname: '/profile', params: { next: path } });
    else router.push(path);
  };

  return (
    <Screen bar={false} style={{ paddingHorizontal: 8, paddingTop: 4 }}>
      <View style={{ alignItems: 'flex-end', minHeight: 48 }}>
        {profile && (
          <Pressable onPress={() => router.push('/profile')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 6 }}>
            <Txt size={24}>{profile.name}</Txt>
            <Avatar avatar={profile.avatar} size={48} />
          </Pressable>
        )}
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <FloatingFour />
        <RelationTagline />
      </View>

      <View style={{ gap: 6 }}>
        {seat && onlineConfigured && <Button title={t('Rejoin room {code}', { code: seat })} kind="go" onPress={rejoin} busy={rejoining} />}
        <Button title={t('Host a game')} cut={['tl', 'tr']} onPress={() => go('/host')} disabled={!onlineConfigured} />
        <Button title={t('Join a game')} kind="secondary" onPress={() => go('/join')} disabled={!onlineConfigured} />
        <Button title={t('Practice with bots')} kind="amber" onPress={() => go('/host?practice=1')} />
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Button title={t('Your packs')} kind="ghost" cut={['bl']} style={{ flex: 1 }} onPress={() => router.push('/decks')} />
          <Button title={owned.plus ? t('4cast+ member') : t('Get 4cast+')} kind="ghost" cut={['br']} style={{ flex: 1 }} onPress={() => router.push('/shop')} />
        </View>
        {!onlineConfigured && (
          <Txt size={18} c={C.dim} center>
            {t('Online play turns on once the Supabase keys are added. Practice works now.')}
          </Txt>
        )}
      </View>
    </Screen>
  );
}

/** The 4 with a lit fuse, floating: tilts side to side and bobs up and down. */
function FloatingFour() {
  const { width, height } = useWindowDimensions();
  const h = Math.min(width * 0.82, height * 0.34, 380);
  const w = (h * 160) / 188;
  const u = h / 188; // the picture is 160 by 188 art pixels
  const tilt = useState(() => new Animated.Value(0))[0];
  const bob = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const swing = (v: Animated.Value, ms: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(v, { toValue: -1, duration: ms * 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      );
    const a = swing(tilt, 1300);
    const b = swing(bob, 950);
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [tilt, bob]);

  const transform = [
    { perspective: 800 },
    { translateY: bob.interpolate({ inputRange: [-1, 1], outputRange: [-10, 10] }) },
    { rotateY: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-16deg', '16deg'] }) },
    { rotate: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-5deg', '5deg'] }) },
  ];
  return (
    <Animated.View style={{ width: w, height: h, transform }}>
      <Image source={require('../../assets/ui/logo.png')} style={{ width: w, height: h }} contentFit="contain" />
      <Flame x={w * 0.97} y={h * 0.11} u={u} />
    </Animated.View>
  );
}

/** "How well do you really know your ___?" with the last word always changing. */
function RelationTagline() {
  const lang = useLang();
  const { lead, words, end } = RELATIONS[lang];
  const [i, setI] = useState(0);
  const wide = Math.min(useWindowDimensions().width, MAX_W) - 24;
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
