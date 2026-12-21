import { t, useLang } from '../i18n/index.ts';
import { RELATIONS } from '../i18n/relations.ts';
import { Image } from 'expo-image';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { loadProfile, setGame } from '../backend/store.ts';
import type { Profile } from '../backend/types.ts';
import { onlineConfigured, resumeOnline, savedSeat } from '../backend/online.ts';
import { useOwnership } from '../backend/purchases.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C, F } from '../ui/theme.ts';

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
    <Screen style={{ justifyContent: 'space-between' }}>
      <View style={{ alignItems: 'flex-end' }}>
        {profile && (
          <Pressable onPress={() => router.push('/profile')} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: C.dim, fontFamily: F.bold }}>{profile.name}</Text>
            <Avatar avatar={profile.avatar} size={40} />
          </Pressable>
        )}
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <FloatingFour />
        <RelationTagline />
      </View>

      <View style={{ gap: 12 }}>
        {seat && onlineConfigured && <Button title={t('Rejoin room {code}', { code: seat })} onPress={rejoin} busy={rejoining} />}
        <Button title={t('Host a game')} onPress={() => go('/host')} disabled={!onlineConfigured} />
        <Button title={t('Join a game')} kind="secondary" onPress={() => go('/join')} disabled={!onlineConfigured} />
        <Button title={t('Practice with bots')} kind="secondary" onPress={() => go('/host?practice=1')} />
        <Button title={t('Your photo decks')} kind="ghost" onPress={() => router.push('/decks')} />
        <Button title={owned.plus ? t('4cast+ member') : t('Get 4cast+')} kind="ghost" onPress={() => router.push('/shop')} />
        {!onlineConfigured && (
          <Text style={{ color: C.dim, textAlign: 'center', fontSize: 13 }}>
            {t('Online play turns on once the Supabase keys are added. Practice works now.')}
          </Text>
        )}
      </View>
    </Screen>
  );
}

/** The 4 from the icon, floating: tilts side to side and bobs up and down. */
function FloatingFour() {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.72, height * 0.36, 340);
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
    <Animated.View style={{ width: size, height: size, transform }}>
      <Image source={require('../../assets/logo-4.png')} style={{ width: size, height: size }} contentFit="contain" />
    </Animated.View>
  );
}

/** "How well do you really know your ___?" with the last word always changing. */
function RelationTagline() {
  const lang = useLang();
  const { lead, words, end } = RELATIONS[lang];
  const [i, setI] = useState(0);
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
    <View style={{ alignItems: 'center', marginTop: 18 }}>
      <Text style={{ color: C.text, fontSize: 20, fontFamily: F.heavy, textAlign: 'center' }}>{lead}</Text>
      <Animated.Text style={[{ color: C.accent, fontSize: 30, fontFamily: F.display, textAlign: 'center', marginTop: 4 }, word]}>
        {words[i % words.length]}
        {end}
      </Animated.Text>
    </View>
  );
}
