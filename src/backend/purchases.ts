// What this player has bought: the 4cast+ subscription, the one-time Host Unlock and Custom Questions, and deck packs.
//
// Real purchases go through RevenueCat (Apple and Google in one place). Until the store keys are set
// (EXPO_PUBLIC_RC_IOS_KEY / EXPO_PUBLIC_RC_ANDROID_KEY, or EXPO_PUBLIC_RC_TEST_KEY for Expo Go),
// the app runs in test mode: buying just flips the flag on this phone and nothing is charged. A build for
// the App Store never does that. Without its keys it sells nothing.

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { isKid } from './age.ts';
import { TESTING } from './testRoom.ts';

export interface Ownership {
  plus: boolean;
  hostUnlock: boolean;
  /** Write your own questions for packs built from our pictures. */
  questions: boolean;
  packs: string[];
  /** The pack earned by playing (see rewards.ts). */
  gift?: string;
}

/** Product ids, created with the same ids in App Store Connect, Google Play and RevenueCat. */
export const PRODUCTS = {
  plusMonthly: 'fourcast_plus_monthly',
  plusYearly: 'fourcast_plus_yearly',
  hostUnlock: 'fourcast_host_unlock',
  questions: 'fourcast_custom_questions',
  pack: (packId: string) => `fourcast_pack_${packId}`,
} as const;

/** RevenueCat entitlement ids. */
const ENT = { plus: 'plus', host: 'host', questions: 'questions', pack: (id: string) => `pack_${id}` };

/** Shown in pretend mode. */
export const FALLBACK_PRICES: Record<string, string> = {
  [PRODUCTS.plusMonthly]: '$3.99',
  [PRODUCTS.plusYearly]: '$24.99',
  [PRODUCTS.hostUnlock]: '$4.99',
  [PRODUCTS.questions]: '$1.99',
  pack: '$1.99',
};

const isExpoGo = Constants.executionEnvironment === 'storeClient';
const apiKey =
  (isExpoGo || Platform.OS === 'web'
    ? process.env.EXPO_PUBLIC_RC_TEST_KEY
    : Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_RC_IOS_KEY
      : process.env.EXPO_PUBLIC_RC_ANDROID_KEY) || '';

const storeLive = apiKey.length > 0;
/** Purchases are pretend on this phone: there are no store keys, and this isn't a build for the store. */
export const PRETEND: boolean = !storeLive && (__DEV__ || isExpoGo || TESTING || Platform.OS === 'web');

const STORAGE_KEY = 'ownership.v1';
const NOTHING: Ownership = { plus: false, hostUnlock: false, questions: false, packs: [] };
let owned = NOTHING;
const listeners = new Set<() => void>();
let gift: string | undefined;
const emit = (next: Ownership) => {
  owned = { ...next, gift };
  listeners.forEach((l) => l());
};

/** Adds the pack earned by playing to what the store says. */
export function setGift(packId: string | undefined): void {
  gift = packId;
  emit(owned);
}

// Loaded lazily so Expo Go, web and tests never touch the native module unless keys are set.
let rc: typeof import('react-native-purchases').default | null = null;
let started: Promise<void> | null = null;

function fromCustomerInfo(info: { entitlements: { active: Record<string, unknown> } }): Ownership {
  const active = Object.keys(info.entitlements.active);
  return {
    plus: active.includes(ENT.plus),
    hostUnlock: active.includes(ENT.host),
    questions: active.includes(ENT.questions),
    packs: active.filter((k) => k.startsWith('pack_')).map((k) => k.slice(5)),
  };
}

export function initPurchases(): Promise<void> {
  // RevenueCat never starts in safe kids mode.
  if (isKid()) return Promise.resolve();
  if (started) return started;
  started = (async () => {
    if (!storeLive) {
      if (!PRETEND) return;
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) emit({ ...owned, ...(JSON.parse(raw) as Ownership) });
      return;
    }
    rc = (await import('react-native-purchases')).default;
    rc.configure({ apiKey });
    rc.addCustomerInfoUpdateListener((info) => emit(fromCustomerInfo(info)));
    emit(fromCustomerInfo(await rc.getCustomerInfo()));
  })().catch((e) => {
    console.warn('Purchases failed to start', e);
  });
  return started;
}

export function useOwnership(): Ownership {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => owned,
  );
}

export const adFree = (o: Ownership) => o.plus || o.hostUnlock;
export const ownsPack = (o: Ownership, packId: string) => o.plus || o.gift === packId || o.packs.includes(packId);
export const canMakeCustomDecks = (o: Ownership) => o.plus;
/** Photo decks don't need this: writing questions is part of them. */
export const canWriteQuestions = (o: Ownership) => o.plus || o.questions;

/** How much less the yearly plan costs than 12 months, as a whole percentage. */
export const savingPct = (monthly: number, yearly: number) => (monthly > 0 ? Math.max(0, Math.round(100 * (1 - yearly / (12 * monthly)))) : 0);

/** The yearly saving at the store's own prices, which differ by country. */
export async function loadSaving(): Promise<number> {
  await initPurchases();
  if (PRETEND) return savingPct(3.99, 24.99); // the FALLBACK_PRICES
  if (!rc) return 0;
  try {
    const subs = await rc.getProducts([PRODUCTS.plusMonthly, PRODUCTS.plusYearly], rc.PRODUCT_CATEGORY.SUBSCRIPTION);
    const cost = (id: string) => subs.find((p) => p.identifier === id)?.price ?? 0;
    const yearly = cost(PRODUCTS.plusYearly);
    return yearly ? savingPct(cost(PRODUCTS.plusMonthly), yearly) : 0;
  } catch {
    return 0;
  }
}

/**
 * Whether this player still gets the free days with the yearly plan. Someone who had them before pays at once,
 * so the shop must not promise them. Unknown counts as no.
 */
async function trialLeft(): Promise<boolean> {
  await initPurchases();
  if (PRETEND) return true;
  if (!rc) return false;
  try {
    const id = PRODUCTS.plusYearly;
    // Google only lists the offers this player can still get. Apple has to be asked.
    if (Platform.OS === 'android') return !!(await rc.getProducts([id], rc.PRODUCT_CATEGORY.SUBSCRIPTION))[0]?.defaultOption?.freePhase;
    const { INTRO_ELIGIBILITY_STATUS: is } = await import('react-native-purchases');
    return (await rc.checkTrialOrIntroductoryPriceEligibility([id]))[id]?.status === is.INTRO_ELIGIBILITY_STATUS_ELIGIBLE;
  } catch {
    return false;
  }
}

export function useTrialLeft(): boolean {
  const [left, setLeft] = useState(PRETEND);
  useEffect(() => {
    trialLeft().then(setLeft);
  }, []);
  return left;
}

/** Localized prices from the store, keyed by product id. Empty if the store can't be reached. */
export async function loadPrices(ids: string[]): Promise<Record<string, string>> {
  await initPurchases();
  if (!rc) return {};
  try {
    const subs = await rc.getProducts(ids, rc.PRODUCT_CATEGORY.SUBSCRIPTION);
    const once = await rc.getProducts(ids, rc.PRODUCT_CATEGORY.NON_SUBSCRIPTION);
    return Object.fromEntries([...subs, ...once].map((p) => [p.identifier, p.priceString]));
  } catch {
    return {};
  }
}

/** Buys a product. Resolves true if it went through, false if the player cancelled. */
export async function buy(productId: string): Promise<boolean> {
  await initPurchases();
  if (PRETEND) {
    const next: Ownership = { ...owned, packs: [...owned.packs] };
    if (productId === PRODUCTS.plusMonthly || productId === PRODUCTS.plusYearly) next.plus = true;
    else if (productId === PRODUCTS.hostUnlock) next.hostUnlock = true;
    else if (productId === PRODUCTS.questions) next.questions = true;
    else if (productId.startsWith('fourcast_pack_')) next.packs.push(productId.slice('fourcast_pack_'.length));
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    emit(next);
    return true;
  }
  if (!rc) throw new Error('That item is not available in the store yet.');
  const isSub = productId === PRODUCTS.plusMonthly || productId === PRODUCTS.plusYearly;
  const [product] = await rc.getProducts([productId], isSub ? rc.PRODUCT_CATEGORY.SUBSCRIPTION : rc.PRODUCT_CATEGORY.NON_SUBSCRIPTION);
  if (!product) throw new Error('That item is not available in the store yet.');
  try {
    const { customerInfo } = await rc.purchaseStoreProduct(product);
    emit(fromCustomerInfo(customerInfo));
    return true;
  } catch (e) {
    if ((e as { userCancelled?: boolean }).userCancelled) return false;
    throw e;
  }
}

/** Brings back what this store account bought before. Resolves false if there was nothing. */
export async function restore(): Promise<boolean> {
  await initPurchases();
  if (rc) emit(fromCustomerInfo(await rc.restorePurchases()));
  return owned.plus || owned.hostUnlock || owned.questions || owned.packs.length > 0;
}

/** Test mode only: clears simulated purchases. */
export async function resetTestPurchases(): Promise<void> {
  if (!PRETEND) return;
  await AsyncStorage.removeItem(STORAGE_KEY);
  emit(NOTHING);
}
