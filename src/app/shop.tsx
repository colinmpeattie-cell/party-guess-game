import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { Alert, Pressable, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { goBack } from '../ui/grow.tsx';
import {
  FALLBACK_PRICES,
  PRETEND,
  PRODUCTS,
  buy,
  loadPrices,
  loadSaving,
  ownsPack,
  resetTestPurchases,
  restore,
  useTrialLeft,
  useOwnership,
} from '../backend/purchases.ts';
import { feel } from '../fx/feedback.ts';
import { HAS_ADS, TERMS_URL } from '../config.ts';
import { open } from '../ui/links.ts';
import { DECKS, PACKS } from '../game/decks.ts';
import { optionArt, type OptionArt } from '../game/content.ts';
import { Icon } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Cover, coverArt } from '../ui/Cover.tsx';
import { Stage } from '../ui/OptionCard.tsx';
import { Logo } from '../ui/Logo.tsx';
import { Plate } from '../ui/Plate.tsx';
import { RewardCard } from '../ui/RewardCard.tsx';
import { BarLink, Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { Tap } from '../ui/Tap.tsx';
import { C, GUTTER, MAX_W } from '../ui/theme.ts';

const PERKS = ['Every deck pack, including new ones', 'Make custom decks with your own photos', 'Write your own questions', ...(HAS_ADS ? ['No ads for anyone in your room'] : [])];

/** One thing to buy: a picture, what it is, and its price. */
function Item({ art, title, sub, owned, price, busy, onBuy }: { art?: OptionArt; title: string; sub: string; owned: string | null; price: string; busy: boolean; onBuy: () => void }) {
  return (
    <Plate inner={{ padding: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 60, height: 60, overflow: 'hidden' }}>
        {art ? <Stage art={art} /> : <Logo size={60} />}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt f="m" size={18} lines={2}>
          {title}
        </Txt>
        <Txt size={15} c={C.dim}>
          {sub}
        </Txt>
      </View>
      {owned ? <Txt f="m" size={16} c={C.ink}>{owned}</Txt> : <Button title={price} small onPress={onBuy} busy={busy} style={{ minWidth: 86 }} />}
    </Plate>
  );
}

/** One of the two ways to pay. The chosen one has a frame and a tick. */
function Plan({ on, title, sub, tag, onPress }: { on: boolean; title: string; sub: string; tag?: string; onPress: () => void }) {
  return (
    <Tap onPress={onPress} squeeze={0.98} accessibilityRole="radio" accessibilityLabel={[title, sub, tag].filter(Boolean).join('. ')} accessibilityState={{ selected: on, checked: on }}>
      <View style={{ minHeight: 64, borderWidth: 4, borderColor: on ? C.ink : C.line, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
        <View style={{ width: 26, height: 26, backgroundColor: on ? C.ink : C.line, alignItems: 'center', justifyContent: 'center' }}>{on && <Icon name="tick" size={18} c={C.surface} weight={4} />}</View>
        <View style={{ flex: 1 }}>
          {/* Two lines if it must, so a price is never cut off. */}
          <Txt f="m" size={18} lines={2}>
            {title}
          </Txt>
          <Txt size={15} c={C.dim}>
            {sub}
          </Txt>
        </View>
        {!!tag && (
          <View style={{ backgroundColor: C.pop, paddingHorizontal: 8, paddingVertical: 4 }}>
            <Txt f="m" size={14}>
              {tag}
            </Txt>
          </View>
        )}
      </View>
    </Tap>
  );
}

/** A moment of the free trial, joined by a line to the next one. */
function Moment({ name, what, next }: { name: string; what: string; next?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 26, alignItems: 'center' }}>
        <View style={{ width: 14, height: 14, marginTop: 5, backgroundColor: C.ink }} />
        {next && <View style={{ width: 4, flex: 1, marginBottom: -5, backgroundColor: C.ink }} />}
      </View>
      <View style={{ flex: 1, paddingBottom: next ? 12 : 0 }}>
        <Txt f="m" size={17}>
          {name}
        </Txt>
        <Txt size={15}>{what}</Txt>
      </View>
    </View>
  );
}

export default function Shop() {
  const owned = useOwnership();
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(0);
  const [yearly, setYearly] = useState(true);
  const trial = useTrialLeft();
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    loadPrices([PRODUCTS.plusMonthly, PRODUCTS.plusYearly, ...(HAS_ADS ? [PRODUCTS.hostUnlock] : []), PRODUCTS.questions, ...PACKS.map((p) => PRODUCTS.pack(p.id))]).then(setPrices);
    loadSaving().then(setSaving);
  }, []);
  // Never a guess in a real shop: the store charges its own price, in the player's own money.
  const price = (id: string) => prices[id] ?? (PRETEND ? (FALLBACK_PRICES[id] ?? FALLBACK_PRICES.pack!) : '…');

  const purchase = async (id: string) => {
    setBusy(id);
    try {
      if (await buy(id)) feel('unlock');
    } catch (e) {
      feel('nope');
      Alert.alert(t('Purchase failed'), t((e as Error).message));
    } finally {
      setBusy(null);
    }
  };

  const bringBack = async () => {
    try {
      const found = await restore();
      Alert.alert(t(found ? 'Your purchases are back' : 'No purchases found'), found ? undefined : t('Nothing was bought with this store account.'));
    } catch (e) {
      Alert.alert(t('Restore failed'), t((e as Error).message));
    }
  };

  const { width, height } = useWindowDimensions();
  const w = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 40 - 24) / 3);

  return (
    <Screen scroll left={<BarLink title={t('Close')} onPress={() => goBack()} />} title="4cast+" style={{ gap: 12 }}>
      <Plate inner={{ padding: 16, gap: 12 }}>
        <Txt f="m" size={26} center>
          {owned.plus ? t("You're a 4cast+ member") : t('Unlock everything')}
        </Txt>
        {/* Left out on a small phone, so the button to start is in sight. */}
        {height >= 700 && (
          <View style={{ flexDirection: 'row', gap: 12, justifyContent: 'center' }}>
            <Cover title={t('Packs')} art={optionArt('pizza/pepperoni')} width={w} order={0} />
            <Cover title={t('Photos')} art={optionArt('dogs/corgi')} width={w} order={3} />
            <Cover title={HAS_ADS ? t('No ads') : t('Questions')} art={optionArt(HAS_ADS ? 'music/rock' : 'powers/mind')} width={w} order={6} />
          </View>
        )}
        <View style={{ gap: 6 }}>
          {PERKS.map((p) => (
            <View key={p} style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ marginTop: 3 }}>
                <Icon name="tick" size={16} weight={4} />
              </View>
              <Txt size={16} style={{ flex: 1 }}>
                {t(p)}
              </Txt>
            </View>
          ))}
        </View>
        {!owned.plus && (
          <View style={{ gap: 8 }}>
            <Plan on={yearly} onPress={() => setYearly(true)} title={t('{price}/year', { price: price(PRODUCTS.plusYearly) })} sub={t(trial ? '3 days free first' : 'Starts today')} tag={saving > 0 ? t('Save {n}%', { n: saving }) : undefined} />
            <Plan on={!yearly} onPress={() => setYearly(false)} title={t('{price}/month', { price: price(PRODUCTS.plusMonthly) })} sub={t('Starts today')} />
            {yearly && trial && (
              <View style={{ paddingVertical: 8 }}>
                <Moment name={t('Today')} what={t('Everything opens. You pay nothing.')} next />
                <Moment name={t('In 3 days')} what={t('You pay {price} for the year, unless you cancel before.', { price: price(PRODUCTS.plusYearly) })} />
              </View>
            )}
            <Button
              title={yearly && trial ? t('Try 3 days free') : t('Get 4cast+')}
              onPress={() => purchase(yearly ? PRODUCTS.plusYearly : PRODUCTS.plusMonthly)}
              busy={busy === PRODUCTS.plusYearly || busy === PRODUCTS.plusMonthly}
            />
            <Txt size={15} c={C.dim} center>
              {t("Renews until you cancel. Do that any time in your phone's settings.")}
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
        art={optionArt('sunday/crossword')}
       
        title={t('Custom Questions')}
        sub={t('Pay once. Write your own questions for packs you build.')}
        owned={owned.questions || owned.plus ? t('Unlocked') : null}
        price={price(PRODUCTS.questions)}
        busy={busy === PRODUCTS.questions}
        onBuy={() => purchase(PRODUCTS.questions)}
      />
      <RewardCard />
      {PACKS.map((p) => {
        const id = PRODUCTS.pack(p.id);
        const first = DECKS.find((d) => d.id === p.decks[0]);
        return (
          <Item
            key={p.id}
            art={first && coverArt(first.name)}
           
            title={t(p.name)}
            sub={t('{n} categories', { n: p.decks.length })}
            owned={ownsPack(owned, p.id) ? t('Owned') : null}
            price={price(id)}
            busy={busy === id}
            onBuy={() => purchase(id)}
          />
        );
      })}

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 28, paddingVertical: 12 }}>
        <BarLink title={t('Privacy')} onPress={() => router.push('/privacy')} />
        <BarLink title={t('Terms of use')} onPress={() => open(TERMS_URL)} />
      </View>
      <Button title={t('Restore purchases')} kind="ghost" onPress={bringBack} />
      {PRETEND && (
        <Pressable onLongPress={resetTestPurchases}>
          <Txt size={15} c={C.dim} center>
            {t('Test mode: nothing is charged. Long-press here to reset.')}
          </Txt>
        </Pressable>
      )}
    </Screen>
  );
}
