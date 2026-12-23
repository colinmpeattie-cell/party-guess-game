import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { GAME_CATEGORIES } from '../game/decks.ts';
import { CATEGORIES } from '../game/content.ts';
import { useCategories } from '../backend/categories.ts';
import { Button } from '../ui/Button.tsx';
import { CategoryCover, PackCover } from '../ui/Cover.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C, F } from '../ui/theme.ts';

/** The host picks the game's categories from their covers. */
export default function Categories() {
  const { width } = useWindowDimensions();
  const { playing, mine, locked, toggle } = useCategories();
  const w = Math.floor((Math.min(width, 520) - 40 - 20) / 3);
  const tap = (c: string) => {
    if (!toggle(c)) router.push('/shop');
  };
  return (
    <Screen scroll style={{ gap: 14 }}>
      <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel={t('Back')}>
        <Ionicons name="chevron-back" size={28} color={C.dim} />
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ color: C.text, fontSize: 30, fontFamily: F.display }}>{t('Categories')}</Text>
        <Text style={{ color: C.gold, fontSize: 20, fontFamily: F.display }}>
          {playing.length}/{GAME_CATEGORIES}
        </Text>
      </View>
      <Text style={{ color: C.dim }}>{t('Pick 4 for the whole game.')}</Text>

      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5 }}>{t('YOUR PACKS')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {mine.map((d, i) => (
          <PackCover key={d.id} deck={d} slot={i} width={w} on={playing.includes(d.id)} locked={locked(d.id)} onPress={() => tap(d.id)} />
        ))}
        <Pressable
          onPress={() => router.push('/decks')}
          accessibilityRole="button"
          style={{ width: w, minHeight: w * 1.2, borderRadius: 4, borderWidth: 2, borderStyle: 'dashed', borderColor: C.dim, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 6 }}
        >
          <Ionicons name="add" size={30} color={C.dim} />
          <Text style={{ color: C.dim, fontFamily: F.heavy, textAlign: 'center' }}>{t('Build a pack')}</Text>
        </Pressable>
      </View>

      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5 }}>{t('CATEGORIES')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {[...CATEGORIES.filter((c) => !locked(c)), ...CATEGORIES.filter(locked)].map((c, i) => (
          <CategoryCover key={c} name={c} slot={i + Math.floor(i / 3)} width={w} on={playing.includes(c)} locked={locked(c)} onPress={() => tap(c)} />
        ))}
      </View>
      <Button title={t('Done')} onPress={() => router.back()} />
    </Screen>
  );
}
