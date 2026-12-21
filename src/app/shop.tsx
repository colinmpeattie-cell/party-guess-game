import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  FALLBACK_PRICES,
  PRODUCTS,
  buy,
  loadPrices,
  resetTestPurchases,
  restore,
  storeLive,
  useOwnership,
} from '../backend/purchases.ts';
import { PACKS } from '../game/decks.ts';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C, F } from '../ui/theme.ts';

const PERKS: [React.ComponentProps<typeof Ionicons>['name'], string][] = [
  ['albums', t('Every deck pack, including new ones')],
  ['camera', t('Make custom decks with your own photos')],
  ['ban', t('No ads for anyone in your room')],
];

export default function Shop() {
  const owned = useOwnership();
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    loadPrices([PRODUCTS.plusMonthly, PRODUCTS.plusYearly, PRODUCTS.hostUnlock, ...PACKS.map((p) => PRODUCTS.pack(p.id))]).then(setPrices);
  }, []);
  const price = (id: string) => prices[id] ?? FALLBACK_PRICES[id] ?? FALLBACK_PRICES.pack;

  const purchase = async (id: string) => {
    setBusy(id);
    try {
      await buy(id);
    } catch (e) {
      Alert.alert('Purchase failed', t((e as Error).message));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen scroll style={{ gap: 14 }}>
      <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel={t('Close')}>
        <Ionicons name="close" size={28} color={C.dim} />
      </Pressable>

      <View style={{ backgroundColor: C.card, borderRadius: 22, padding: 18, gap: 12, borderWidth: 2, borderColor: C.accent }}>
        <Text style={{ color: C.accent, fontFamily: F.display, letterSpacing: 2 }}>{t('4CAST+')}</Text>
        <Text style={{ color: C.text, fontSize: 28, fontFamily: F.display }}>{owned.plus ? t("You're a 4cast+ member") : t('Unlock everything')}</Text>
        {PERKS.map(([icon, text]) => (
          <View key={text} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name={icon} size={20} color={C.accent2} />
            <Text style={{ color: C.text, fontSize: 16, fontFamily: F.bold, flex: 1 }}>{text}</Text>
          </View>
        ))}
        {!owned.plus && (
          <View style={{ gap: 10, marginTop: 6 }}>
            <Button title={t('Try 3 days free, then {price}/year', { price: price(PRODUCTS.plusYearly) })} onPress={() => purchase(PRODUCTS.plusYearly)} busy={busy === PRODUCTS.plusYearly} />
            <Button title={t('{price}/month', { price: price(PRODUCTS.plusMonthly) })} kind="secondary" onPress={() => purchase(PRODUCTS.plusMonthly)} busy={busy === PRODUCTS.plusMonthly} />
            <Text style={{ color: C.dim, fontSize: 12, textAlign: 'center' }}>{t("Cancel any time in your phone's settings.")}</Text>
          </View>
        )}
      </View>

      <View style={{ backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 8 }}>
        <Text style={{ color: C.text, fontSize: 20, fontFamily: F.display }}>{t('Host Unlock')}</Text>
        <Text style={{ color: C.dim }}>{t('Pay once. No ads in the games you host.')}</Text>
        {owned.hostUnlock || owned.plus ? (
          <Text style={{ color: C.lime, fontFamily: F.display }}>{t('Unlocked')}</Text>
        ) : (
          <Button title={t('Buy for {price}', { price: price(PRODUCTS.hostUnlock) })} kind="secondary" onPress={() => purchase(PRODUCTS.hostUnlock)} busy={busy === PRODUCTS.hostUnlock} />
        )}
      </View>

      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5, marginTop: 4 }}>{t('DECK PACKS')}</Text>
      {PACKS.length === 0 ? (
        <Text style={{ color: C.dim }}>{t('New packs are on the way: Foodie, Night Out, Style, Seasonal and Couples.')}</Text>
      ) : (
        PACKS.map((p) => {
          const has = owned.plus || owned.packs.includes(p.id);
          const id = PRODUCTS.pack(p.id);
          return (
            <View key={p.id} style={{ backgroundColor: C.card, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: C.text, fontSize: 17, fontFamily: F.display }}>{t(p.name)}</Text>
                <Text style={{ color: C.dim }}>{t('{n} categories', { n: p.decks.length })}</Text>
              </View>
              {has ? (
                <Text style={{ color: C.lime, fontFamily: F.display }}>{t('Owned')}</Text>
              ) : (
                <Button title={price(id)} kind="secondary" onPress={() => purchase(id)} busy={busy === id} style={{ paddingVertical: 10 }} />
              )}
            </View>
          );
        })
      )}

      <Button title={t('Restore purchases')} kind="ghost" onPress={() => restore().catch((e) => Alert.alert('Restore failed', t((e as Error).message)))} />
      {!storeLive && (
        <Pressable onLongPress={resetTestPurchases}>
          <Text style={{ color: C.dim, fontSize: 12, textAlign: 'center' }}>{t('Test mode: nothing is charged. Long-press here to reset.')}</Text>
        </Pressable>
      )}
    </Screen>
  );
}
