import { t } from '../i18n/index.ts';
import { useCallback, useState, type ReactNode } from 'react';
import { FlatList, ScrollView, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { goBack } from '../ui/grow.tsx';
import { GAME_CATEGORIES } from '../game/decks.ts';
import { CATEGORIES, GROWN_UP, MOODS, customDecks, deckLabel } from '../game/content.ts';
import { useAge } from '../backend/age.ts';
import { useCategories } from '../backend/categories.ts';
import { loadPlayed, useGame } from '../backend/store.ts';
import { Badge, Icon } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { CategoryCover, PackCover, Swatches, coverArt, packArt } from '../ui/Cover.tsx';
import { Stage } from '../ui/OptionCard.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';
import { Roll } from '../ui/Num.tsx';
import { Enter, POP } from '../ui/motion.tsx';

/** The host picks the game's categories from their covers. */
export default function Categories() {
  const { width } = useWindowDimensions();
  const kid = useAge() === 'kid';
  const { state } = useGame();
  const builtIn = kid || !!state?.builtIn;
  const { playing, mine, locked, toggle, free } = useCategories(builtIn);
  const shown = CATEGORIES.filter((c) => !(builtIn && GROWN_UP.includes(c)) && !(kid && locked(c)));
  // Two covers and a piece of the third, so a row shows that it goes on.
  const w = Math.floor((Math.min(width, MAX_W) - GUTTER - 24) / 2.4);
  const [played, setPlayed] = useState<string[]>([]);
  useFocusEffect(
    useCallback(() => {
      loadPlayed().then(setPlayed);
    }, []),
  );
  const rows = [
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
      <Covers>
        {mine.map((d, i) => (
          <PackCover key={d.id} deck={d} width={w} on={playing.includes(d.id)} locked={locked(d.id)} onPress={() => tap(d.id)} order={i} />
        ))}
        <Tap
          onPress={() => router.push('/decks')}
          accessibilityRole="button"
          style={{ width: w, height: w, borderWidth: 2, borderStyle: 'dashed', borderColor: C.dim, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 8 }}
        >
          <Icon name="plus" size={27} c={C.dim} />
          <Txt c={C.dim} center>
            {t('Build a pack')}
          </Txt>
        </Tap>
      </Covers>
    </>
  );
  return (
    <Screen
      scroll
      back
      title={t('Pick 4 categories')}
      right={
        <Roll n={playing.length} of={GAME_CATEGORIES} size={17} />
      }
      style={{ gap: 12 }}
      footer={
        <>
          <Picked playing={playing} drop={toggle} />
          <Button title={t('Done')} onPress={() => goBack()} />
        </>
      }
    >
      {!!free && shown.includes(free) && (
        <Tap onPress={() => tap(free)} squeeze={0.98} accessibilityRole="button" accessibilityLabel={`${t('Free this week')}: ${deckLabel(free)}`} accessibilityState={{ selected: playing.includes(free) }}>
          <Plate ring={playing.includes(free) ? C.pop : undefined} inner={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 4 }}>
            <View style={{ width: 72, height: 72, overflow: 'hidden' }}>
              <Stage art={coverArt(free)} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt size={15} c={C.dim}>
                {t('Free this week')}
              </Txt>
              <Txt f="m" size={22} lines={1}>
                {deckLabel(free)}
              </Txt>
            </View>
            {playing.includes(free) && (
              <Enter scale={0.2} spring={POP}>
                <Badge name="tick" size={28} />
              </Enter>
            )}
          </Plate>
        </Tap>
      )}
      {mine.length > 0 && packs}
      {rows.map(
        ({ name, categories }, r) =>
          categories.length > 0 && (
            <View key={name} style={{ gap: 12, marginBottom: 8 }}>
              <Txt f="m" size={20}>
                {t(name)}
              </Txt>
              {/* A list, so the pictures further along load as you swipe to them. */}
              <FlatList
                horizontal
                data={[...categories.filter((c) => !locked(c)), ...categories.filter(locked)]}
                extraData={playing}
                keyExtractor={(c) => c}
                renderItem={({ item: c, index: i }) => (
                  <CategoryCover name={c} width={w} on={playing.includes(c)} locked={locked(c)} onPress={() => tap(c)} order={i < 4 ? r * 2 + i : 0} />
                )}
                initialNumToRender={4}
                windowSize={5}
                scrollsToTop={false}
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -GUTTER }}
                contentContainerStyle={{ gap: 12, paddingHorizontal: GUTTER }}
              />
            </View>
          ),
      )}
      {!mine.length && packs}
    </Screen>
  );
}

/** One row of covers, edge to edge, to swipe through. */
function Covers({ children }: { children: ReactNode }) {
  return (
    // Only the page itself answers a tap on the clock, which scrolls it to the top.
    <ScrollView horizontal scrollsToTop={false} showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -GUTTER }} contentContainerStyle={{ gap: 12, paddingHorizontal: GUTTER }}>
      {children}
    </ScrollView>
  );
}

/** The four places to fill, always in sight. Tapping a picture takes it out again. */
function Picked({ playing, drop }: { playing: string[]; drop: (c: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {Array.from({ length: GAME_CATEGORIES }, (_, i) => {
        const c = playing[i];
        const own = customDecks().find((d) => d.id === c);
        const name = own?.name ?? (c ? deckLabel(c) : '');
        return (
          <View key={c ?? `empty${i}`} style={{ flex: 1, height: 52, borderWidth: c ? 0 : 2, borderStyle: 'dashed', borderColor: C.dim }}>
            {!!c && (
              <Enter scale={0.4} spring={POP} style={{ flex: 1 }}>
                <Tap onPress={() => drop(c)} accessibilityRole="button" accessibilityLabel={`${t('Remove')} ${name}`} style={{ flex: 1, overflow: 'hidden' }}>
                  {own || coverArt(c) ? <Stage art={own ? packArt(own) : coverArt(c)} /> : <Swatches />}
                  <View style={{ position: 'absolute', top: 0, right: 0 }}>
                    <Badge name="cross" size={18} />
                  </View>
                </Tap>
              </Enter>
            )}
          </View>
        );
      })}
    </View>
  );
}
