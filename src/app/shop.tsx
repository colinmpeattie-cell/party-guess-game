import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { Alert, Pressable, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import {
  FALLBACK_PRICES,
  PRODUCTS,
  buy,
  loadPrices,
  loadSaving,
  resetTestPurchases,
  restore,
  storeLive,
  useOwnership,
} from '../backend/purchases.ts';
import { HAS_ADS, TERMS_URL } from '../config.ts';
import { open } from '../ui/links.ts';
import { DECKS, PACKS } from '../game/decks.ts';
import { optionArt, type OptionArt } from '../game/content.ts';
import { Button } from '../ui/Button.tsx';
import { Cover, coverArt } from '../ui/Cover.tsx';
import { Stage } from '../ui/OptionCard.tsx';
import { Plate } from '../ui/Plate.tsx';
import { BarLink, Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C, CARDS, GUTTER, MAX_W } from '../ui/theme.ts';

const PERKS = ['Every deck pack, including new ones', 'Make custom decks with your own photos', 'Write your own questions', ...(HAS_ADS ? ['No ads for anyone in your room'] : [])];

/** One thing to buy: a picture, what it is, and its price. */
function Item({ art, slot = 0, title, sub, owned, price, busy, onBuy }: { art?: OptionArt; slot?: number; title: string; sub: string; owned: string | null; price: string; busy: boolean; onBuy: () => void }) {
  return (
    <Plate cut={['tl', 'br']} inner={{ padding: 9, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 60, height: 60, backgroundColor: art ? CARDS[slot % 4]!.bg : undefined, borderWidth: art ? 3 : 0, borderColor: C.text }}>
        {art ? <Stage art={art} slot={slot} /> : <Image source={require('../../assets/ui/bomb-0.png')} style={{ flex: 1 }} contentFit="contain" />}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt size={24} lines={1}>
          {title}
        </Txt>
        <Txt size={18} c={C.dim}>
          {sub}
        </Txt>
      </View>
      {owned ? <Txt c={C.lime}>{owned}</Txt> : <Button title={price} kind="amber" small onPress={onBuy} busy={busy} style={{ minWidth: 86 }} />}
    </Plate>
  );
}

export default function Shop() {
  const owned = useOwnership();
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    loadPrices([PRODUCTS.plusMonthly, PRODUCTS.plusYearly, ...(HAS_ADS ? [PRODUCTS.hostUnlock] : []), PRODUCTS.questions, ...PACKS.map((p) => PRODUCTS.pack(p.id))]).then(setPrices);
    loadSaving().then(setSaving);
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

  const w = Math.floor((Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER - 28 - 20) / 3);

  return (
    <Screen scroll left={<BarLink title={t('Close')} onPress={() => router.back()} />} right="4cast+" style={{ gap: 8 }}>
      <Plate cut={['tl', 'tr']} inner={{ padding: 14, gap: 12 }}>
        <Txt f="m" size={34} center>
          {owned.plus ? t("You're a 4cast+ member") : t('Unlock everything')}
        </Txt>
        <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
          <Cover title={t('Packs')} art={optionArt('pizza/pepperoni')} slot={0} width={w} order={0} />
          <Cover title={t('Photos')} art={optionArt('dogs/corgi')} slot={1} width={w} order={3} />
          <Cover title={HAS_ADS ? t('No ads') : t('Questions')} art={optionArt(HAS_ADS ? 'music/rock' : 'powers/mind')} slot={2} width={w} order={6} />
        </View>
        <View>
          {PERKS.map((p) => (
            <Txt key={p} center>
              {t(p)}
            </Txt>
          ))}
        </View>
        {!owned.plus && (
          <View style={{ gap: 6 }}>
            <Button title={t('Try 3 days free, then {price}/year', { price: price(PRODUCTS.plusYearly) })} cut={['tl', 'tr']} onPress={() => purchase(PRODUCTS.plusYearly)} busy={busy === PRODUCTS.plusYearly} />
            {saving > 0 && (
              <Txt c={C.lime} center>
                {t('Yearly costs {n}% less than paying monthly', { n: saving })}
              </Txt>
            )}
            <Button title={t('{price}/month', { price: price(PRODUCTS.plusMonthly) })} kind="secondary" small onPress={() => purchase(PRODUCTS.plusMonthly)} busy={busy === PRODUCTS.plusMonthly} />
            <Txt size={18} c={C.dim} center>
              {t("Cancel any time in your phone's settings.")}
            </Txt>
          </View>
        )}
      </Plate>

      {HAS_ADS && (
        <Item
          title={t('Host Unlock')}
          sub={t('Pay once. No ads in the games you host.')}
          owned={owned.hostUnlock || owned.plus ? t('Unlocked') : null}
          price={price(PRODUCTS.hostUnlock)}
          busy={busy === PRODUCTS.hostUnlock}
          onBuy={() => purchase(PRODUCTS.hostUnlock)}
        />
      )}
      <Item
        art={optionArt('powers/mind')}
        slot={3}
        title={t('Custom Questions')}
        sub={t('Pay once. Write your own questions for packs you build.')}
        owned={owned.questions || owned.plus ? t('Unlocked') : null}
        price={price(PRODUCTS.questions)}
        busy={busy === PRODUCTS.questions}
        onBuy={() => purchase(PRODUCTS.questions)}
      />
      {PACKS.map((p, i) => {
        const id = PRODUCTS.pack(p.id);
        const first = DECKS.find((d) => d.id === p.decks[0]);
        return (
          <Item
            key={p.id}
            art={first && coverArt(first.name)}
            slot={i + 1}
            title={t(p.name)}
            sub={t('{n} categories', { n: p.decks.length })}
            owned={owned.plus || owned.packs.includes(p.id) ? t('Owned') : null}
            price={price(id)}
            busy={busy === id}
            onBuy={() => purchase(id)}
          />
        );
      })}

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 28, paddingVertical: 10 }}>
        <BarLink title={t('Privacy')} onPress={() => router.push('/privacy')} />
        <BarLink title={t('Terms of use')} onPress={() => open(TERMS_URL)} />
      </View>
      <Button title={t('Restore purchases')} kind="ghost" onPress={() => restore().catch((e) => Alert.alert('Restore failed', t((e as Error).message)))} />
      {!storeLive && (
        <Pressable onLongPress={resetTestPurchases}>
          <Txt size={18} c={C.dim} center>
            {t('Test mode: nothing is charged. Long-press here to reset.')}
          </Txt>
        </Pressable>
      )}
    </Screen>
  );
}
