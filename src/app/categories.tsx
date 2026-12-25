import { t } from '../i18n/index.ts';
import { View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { GAME_CATEGORIES } from '../game/decks.ts';
import { CATEGORIES, GROWN_UP } from '../game/content.ts';
import { useAge } from '../backend/age.ts';
import { useCategories } from '../backend/categories.ts';
import { useGame } from '../backend/store.ts';
import { Pix } from '../ui/Badge.tsx';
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
  const { playing, mine, locked, toggle } = useCategories(builtIn);
  const shown = CATEGORIES.filter((c) => !(builtIn && GROWN_UP.includes(c)) && !(kid && locked(c)));
  const w = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 20) / 3);
  const tap = (c: string) => {
    if (!toggle(c)) router.push('/shop');
  };
  return (
    <Screen
      scroll
      back
      right={
        <Bump on={playing.length}>
          <Txt size={24} c={playing.length === GAME_CATEGORIES ? C.lime : C.gold}>
            {playing.length}/{GAME_CATEGORIES}
          </Txt>
        </Bump>
      }
      style={{ gap: 12 }}
      footer={<Button title={t('Done')} kind="go" cut={['bl', 'br']} onPress={() => router.back()} />}
    >
      <Txt f="m" size={34} center>
        {t('Pick 4 categories')}
      </Txt>
      {!builtIn && (
        <>
          <Txt size={25} shadow>
            {t('Your packs')}
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {mine.map((d, i) => (
              <PackCover key={d.id} deck={d} slot={i} width={w} on={playing.includes(d.id)} locked={locked(d.id)} onPress={() => tap(d.id)} order={i} />
            ))}
            <Tap
              onPress={() => router.push('/decks')}
              accessibilityRole="button"
              style={{ width: w, minHeight: w * 1.2, borderRadius: 3, borderWidth: 2, borderStyle: 'dashed', borderColor: C.dim, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 6 }}
            >
              <Pix name="plus" px={3} c={C.dim} />
              <Txt c={C.dim} center>
                {t('Build a pack')}
              </Txt>
            </Tap>
          </View>
        </>
      )}

      <Txt size={25} shadow>
        {t('Categories')}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {[...shown.filter((c) => !locked(c)), ...shown.filter(locked)].map((c, i) => (
          <CategoryCover key={c} name={c} slot={i + Math.floor(i / 3)} width={w} on={playing.includes(c)} locked={locked(c)} onPress={() => tap(c)} order={i + mine.length} />
        ))}
      </View>
    </Screen>
  );
}
