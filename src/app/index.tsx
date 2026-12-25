import { t, useLang } from '../i18n/index.ts';
import { RELATIONS, shuffled, wordsFor } from '../i18n/relations.ts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Easing, Text, View } from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';
import { howSeen, knownProfile, loadProfile, setGame } from '../backend/store.ts';
import type { Profile } from '../backend/types.ts';
import { onlineConfigured, resumeOnline, savedSeat } from '../backend/online.ts';
import { useAge } from '../backend/age.ts';
import { useOwnership } from '../backend/purchases.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Icon } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Logo } from '../ui/Logo.tsx';
import { gameIn, openGames } from '../games/list.ts';
import { DailyCard } from '../ui/DailyCard.tsx';
import { GameTile, PhotoStrip } from '../ui/GameTile.tsx';
import { PlusTeaser } from '../ui/PlusTeaser.tsx';
import { BarLink, Screen } from '../ui/Screen.tsx';
import { Txt, widthOf } from '../ui/Txt.tsx';
import { C, F } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';
import { Enter, POP } from '../ui/motion.tsx';

/** 4cast's own four, on the big card. */
const PICS = ['datenight/bowling', 'travel/kyoto', 'fastfood/ramen', 'dogs/corgi'];

export default function Home() {
  const owned = useOwnership();
  const kid = useAge() === 'kid';
  const [profile, setProfile] = useState<Profile | null>(knownProfile);
  const going = useRef(false);
  const [seat, setSeat] = useState<string | null>(null);
  const [rejoining, setRejoining] = useState(false);

  useFocusEffect(
    useCallback(() => {
      going.current = false;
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

  const go = async (path: string) => {
    // A quick double tap would open two rooms.
    if (going.current) return;
    going.current = true;
    // The first time, a quick look at the rules comes before the name and icon.
    if (!(await howSeen(gameIn(path)))) router.push({ pathname: '/how', params: { next: path } });
    else if (!profile) router.push({ pathname: '/profile', params: { next: path } });
    else router.push(path as Href);
  };

  const games = openGames(kid);
  const rejoinable = !!seat && onlineConfigured;

  return (
    <Screen bar={false} scroll style={{ paddingTop: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 8 }}>
        <Enter turn={-20} scale={0.6} spring={POP} style={{ flex: 1 }}>
          <Logo size={78} />
        </Enter>
        {onlineConfigured && (
          <Tap onPress={() => go('/join')} accessibilityRole="button" accessibilityLabel={t('Join a game')} style={{ minHeight: 44, flexShrink: 1, paddingHorizontal: 12, justifyContent: 'center', backgroundColor: C.surface }}>
            <Txt f="m" size={17} lines={1}>
              {t('Join a game')}
            </Txt>
          </Tap>
        )}
        <Tap onPress={() => router.push('/settings')} accessibilityRole="button" accessibilityLabel={t('Settings')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="gear" size={30} c={C.ink} />
        </Tap>
        {profile && (
          <Tap onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel={`${profile.name}. ${t('Your name and character')}`}>
            <Avatar avatar={profile.avatar} size={48} />
          </Tap>
        )}
      </View>

      <RelationTagline kid={kid} />

      <Enter delay={260} y={160} style={{ gap: 8, paddingTop: 16 }}>
        {rejoinable && <Button title={t('Rejoin room {code}', { code: seat! })} onPress={rejoin} busy={rejoining} />}
        <View style={{ backgroundColor: C.surface, padding: 6 }}>
          <PhotoStrip pics={PICS} height={96} />
          <Button title={t('Play as two')} onPress={() => go('/host?mode=duos')} disabled={!onlineConfigured} style={{ marginTop: 6 }} />
          <Button title={t('Play with a group')} kind="ghost" small={false} onPress={() => go('/host?mode=party')} disabled={!onlineConfigured} />
        </View>
        <DailyCard />
        {games.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {games.map((g) => (
              <GameTile key={g.id} game={g} onPress={() => g.open && go(g.open)} />
            ))}
          </View>
        )}
        {!kid && !owned.plus && <PlusTeaser />}
        <View style={{ flexDirection: 'row', justifyContent: 'center', columnGap: 24, flexWrap: 'wrap' }}>
          {!profile && <BarLink title={t('Make your player')} onPress={() => router.push('/profile')} />}
          {!kid && <BarLink title={t('Your packs')} onPress={() => router.push('/decks')} />}
          {!kid && owned.plus && <BarLink title={t('4cast+ member')} onPress={() => router.push('/shop')} />}
        </View>
        {!onlineConfigured && (
          <Txt size={15} c={C.dim} center>
            {t('Online play isn’t set up on this copy yet.')}
          </Txt>
        )}
      </Enter>
    </Screen>
  );
}

/** "How well do you really know your ___?" as big as fits, with the last word always changing. */
function RelationTagline({ kid }: { kid: boolean }) {
  const lang = useLang();
  const { lead, end } = RELATIONS[lang];
  const words = useMemo(() => shuffled(wordsFor(lang, kid)), [lang, kid]);
  const [i, setI] = useState(0);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const fade = useState(() => new Animated.Value(1))[0];

  useEffect(() => {
    const id = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: 160, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
        setI((n) => (n + 1) % words.length);
        Animated.timing(fade, { toValue: 1, duration: 240, easing: Easing.out(Easing.back(2)), useNativeDriver: true }).start();
      });
    }, 1700);
    return () => clearInterval(id);
  }, [words, fade]);

  const { size, lines } = posterFit(lead, box.w, box.h);
  const word = words[i % words.length]! + end;
  // One word that is wider than the screen shrinks on its own; the rest stay as big as the question.
  const wordSize = Math.min(size, (box.w - 16) / widthOf(word));
  const text = { fontFamily: F.l, textTransform: 'uppercase', color: C.ink } as const;
  return (
    <View style={{ flex: 1, minHeight: 200, paddingTop: 8, justifyContent: 'center' }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {box.w > 0 && (
        <Enter y={40}>
          <Text maxFontSizeMultiplier={1} style={{ ...text, fontSize: size, lineHeight: size * LINE }}>
            {lines.join('\n')}
          </Text>
          <View style={{ height: size * 1.04, marginTop: size * 0.06, alignItems: 'flex-start', justifyContent: 'center' }}>
            <Animated.View style={{ backgroundColor: C.surface, paddingHorizontal: 8, marginLeft: -4, opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }}>
              <Text numberOfLines={1} maxFontSizeMultiplier={1} style={{ ...text, fontSize: wordSize, lineHeight: wordSize * 1.02 }}>
                {word}
              </Text>
            </Animated.View>
          </View>
        </Enter>
      )}
    </View>
  );
}

/** The space between lines, as a share of the letters' size. */
const LINE = 0.86;
/** The largest size, and its lines, at which `text` and one more line below it fit in the box. */
function posterFit(text: string, w: number, h: number): { size: number; lines: string[] } {
  for (let size = 88; ; size -= 2) {
    const lines: string[] = [];
    for (const word of text.split(' ')) {
      const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && widthOf(longer) * size <= w) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    const fits = lines.every((l) => widthOf(l) * size <= w) && lines.length * size * LINE + size * 1.1 <= h;
    if (fits || size <= 28) return { size, lines };
  }
}
