import { t } from '../i18n/index.ts';
import { useCallback, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { GAME_CATEGORIES } from '../game/decks.ts';
import { CATEGORIES, GROWN_UP, MOODS } from '../game/content.ts';
import { useAge } from '../backend/age.ts';
import { useCategories } from '../backend/categories.ts';
import { loadPlayed, useGame } from '../backend/store.ts';
import { Icon } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { CategoryCover, PackCover } from '../ui/Cover.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';
import { Bump } from '../ui/motion.tsx';

/** The host picks the game's categories from their covers. */
export default function Categories() {
  const { width } = useWindowDimensions();
  const kid = useAge() === 'kid';
  const { state } = useGame();
  const builtIn = kid || !!state?.builtIn;
  const { playing, mine, locked, toggle, free } = useCategories(builtIn);
  const shown = CATEGORIES.filter((c) => !(builtIn && GROWN_UP.includes(c)) && !(kid && locked(c)));
  const w = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 20) / 3);
  const [played, setPlayed] = useState<string[]>([]);
  useFocusEffect(
    useCallback(() => {
      loadPlayed().then(setPlayed);
    }, []),
  );
  const rows = [
    { name: 'Free this week', categories: free ? [free] : [] },
    { name: 'Recently played', categories: played },
    ...MOODS.map((m) => ({ ...m, categories: m.categories.filter((c) => c !== free) })),
  ].map((r) => ({ name: r.name, categories: r.categories.filter((c) => shown.includes(c)) }));
  const tap = (c: string) => {
    if (!toggle(c)) router.push('/shop');
  };
  const packs = !builtIn && (
    <>
      <Txt f="m" size={20}>
        {t('Your packs')}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {mine.map((d, i) => (
          <PackCover key={d.id} deck={d} width={w} on={playing.includes(d.id)} locked={locked(d.id)} onPress={() => tap(d.id)} order={i} />
        ))}
        <Tap
          onPress={() => router.push('/decks')}
          accessibilityRole="button"
          style={{ width: w, height: w, borderWidth: 2, borderStyle: 'dashed', borderColor: C.dim, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 6 }}
        >
          <Icon name="plus" size={27} c={C.dim} />
          <Txt c={C.dim} center>
            {t('Build a pack')}
          </Txt>
        </Tap>
      </View>
    </>
  );
  return (
    <Screen
      scroll
      back
      title={t('Pick 4 categories')}
      right={
        <Bump on={playing.length}>
          <Txt f="m" size={17} c={C.ink}>
            {playing.length}/{GAME_CATEGORIES}
          </Txt>
        </Bump>
      }
      style={{ gap: 12 }}
      footer={<Button title={t('Done')} onPress={() => router.back()} />}
    >
      {mine.length > 0 && packs}
      {rows.map(
        ({ name, categories }, r) =>
          categories.length > 0 && (
            <View key={name} style={{ gap: 10, marginBottom: 8 }}>
              <Txt f="m" size={20}>
                {t(name)}
              </Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {[...categories.filter((c) => !locked(c)), ...categories.filter(locked)].map((c, i) => (
                  <CategoryCover key={c} name={c} width={w} on={playing.includes(c)} locked={locked(c)} onPress={() => tap(c)} order={r * 2 + i} />
                ))}
              </View>
            </View>
          ),
      )}
      {!mine.length && packs}
    </Screen>
  );
}
