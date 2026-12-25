// Google ads: one full-screen ad as round 2 and round 3 start. Under 13s get child
// treatment, 13 to 17 teen treatment, and only adults who say yes get personalized
// ads. Expo Go and the browser don't have the ads code, so nothing shows there.

import { useSyncExternalStore } from 'react';
import { Alert, Linking, Platform, TurboModuleRegistry } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { InterstitialAd } from 'react-native-google-mobile-ads';
import { AD_UNITS, HAS_ADS } from '../config.ts';
import { holdMusic } from '../fx/music.ts';
import { t } from '../i18n/index.ts';
import { getAge } from './age.ts';

type Ads = typeof import('react-native-google-mobile-ads');

const KEY = 'adsPersonal.v1';
/** Google stops paying for an ad an hour after it loaded. */
const STALE_MS = 55 * 60_000;

let ads: Ads | null = null;
let starting: Promise<void> | null = null;
let next: { ad: InterstitialAd; at: number } | null = null;

type Choices = { personal: boolean; consentForm: boolean };
let choices: Choices = { personal: false, consentForm: false };
const listeners = new Set<() => void>();
function setChoices(c: Partial<Choices>): void {
  choices = { ...choices, ...c };
  listeners.forEach((l) => l());
}

/** For Settings: whether this player gets personalized ads, and whether Google's consent form applies here. */
export function useAdChoices(): Choices {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => choices,
  );
}

/** Whether this build has Google's ads code. Importing it anywhere else crashes. */
export const ADS_HERE: boolean = HAS_ADS && Platform.OS !== 'web' && !!TurboModuleRegistry.get('RNGoogleMobileAdsModule');

const load = async (): Promise<Ads | null> => (ADS_HERE ? import('react-native-google-mobile-ads') : null);

/** Android has no tracking prompt of its own, so the app asks. */
const askAndroid = () =>
  new Promise<boolean>((done) =>
    Alert.alert(
      t('Personalized ads?'),
      t('Your answer lets Google pick ads you may care about more. You see ads either way.'),
      [
        { text: t('No thanks'), style: 'cancel', onPress: () => done(false) },
        { text: t('Allow'), onPress: () => done(true) },
      ],
      { cancelable: false },
    ),
  );

/** Whether this player said yes to personalized ads. With `ask` it asks if there is no answer yet, but never anyone under 18. */
async function wantsPersonal(a: Ads, ask: boolean): Promise<boolean> {
  if (getAge() !== 'adult') return false;
  const saved = await AsyncStorage.getItem(KEY).catch(() => null);
  if (saved === 'no') return false;
  // Where Google's own form applies, a no there settles it, without a second question.
  const gdpr = await a.AdsConsent.getGdprApplies().catch(() => false);
  if (gdpr && !(await a.AdsConsent.getUserChoices().catch(() => null))?.selectPersonalisedAds) return false;
  if (Platform.OS === 'ios') {
    const tracking = await import('expo-tracking-transparency');
    return (await (ask ? tracking.requestTrackingPermissionsAsync() : tracking.getTrackingPermissionsAsync())).granted;
  }
  if (gdpr || saved === 'yes') return true;
  if (!ask) return false;
  const yes = await askAndroid();
  await AsyncStorage.setItem(KEY, yes ? 'yes' : 'no').catch(() => {});
  return yes;
}

/** Tells Google the age group and the choice. It must run before the first ad is asked for. */
async function configure(a: Ads): Promise<void> {
  const age = getAge();
  const personal = await wantsPersonal(a, true);
  await a.MobileAds().setRequestConfiguration({
    maxAdContentRating: a.MaxAdContentRating.G,
    // Anyone whose age isn't known counts as a child.
    ageRestrictedTreatment: age === 'adult' ? a.AgeRestrictedTreatment.UNSPECIFIED : age === 'teen' ? a.AgeRestrictedTreatment.TEEN : a.AgeRestrictedTreatment.CHILD,
    publisherPrivacyPersonalizationState: personal ? 'enabled' : 'disabled',
  });
  setChoices({ personal });
}

function fetchAd(): void {
  if (!ads) return;
  const a = ads;
  const unit = Platform.OS === 'ios' ? AD_UNITS.ios : AD_UNITS.android;
  const ad = a.InterstitialAd.createForAdRequest(unit || a.TestIds.INTERSTITIAL, { requestNonPersonalizedAdsOnly: !choices.personal });
  const mine = { ad, at: Date.now() };
  next = mine;
  ad.addAdEventListener(a.AdEventType.ERROR, (e) => {
    console.warn('no ad', e);
    holdMusic(false);
    // The next round asks again.
    if (next === mine) next = null;
  });
  ad.addAdEventListener(a.AdEventType.CLOSED, () => {
    holdMusic(false);
    fetchAd();
  });
  ad.load();
}

/** Asks Google whether its consent form applies here, and with `show` opens it if it still needs an answer. */
async function checkConsent(a: Ads, show: boolean) {
  const options = { tagForUnderAgeOfConsent: getAge() !== 'adult' };
  const info = await (show ? a.AdsConsent.gatherConsent(options) : a.AdsConsent.requestInfoUpdate(options)).catch((e) => {
    console.warn('no consent form', e);
    return a.AdsConsent.getConsentInfo();
  });
  setChoices({ consentForm: info.privacyOptionsRequirementStatus === a.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED });
  return info;
}

/** For Settings: finds out the current choices without asking the player anything. */
export async function loadAdChoices(): Promise<void> {
  const a = await load();
  if (!a) return;
  await checkConsent(a, false);
  setChoices({ personal: await wantsPersonal(a, false) });
}

async function start(): Promise<void> {
  const a = await load();
  if (!a) return;
  const consent = await checkConsent(a, true);
  // Asked again the next time a lobby opens.
  if (!consent.canRequestAds) return void (starting = null);
  await configure(a);
  await a.MobileAds().initialize();
  ads = a;
  fetchAd();
}

/** Asks what must be asked and gets the first ad ready. Safe to call often. */
export function startAds(): Promise<void> {
  starting ??= start().catch((e) => {
    console.warn('ads failed to start', e);
    starting = null;
  });
  return starting;
}

/** Shows the ad that is ready. With none ready the game just goes on. */
export function showAd(): void {
  if (!ads) return;
  if (!next || Date.now() - next.at > STALE_MS) return fetchAd();
  if (!next.ad.loaded) return;
  holdMusic(true);
  next.ad.show().catch((e) => {
    console.warn('ad did not show', e);
    holdMusic(false);
    fetchAd();
  });
}

/** Settings: turns personalized ads on or off. */
export async function setPersonalAds(on: boolean): Promise<void> {
  const a = await load();
  if (!a) return;
  await AsyncStorage.setItem(KEY, on ? 'yes' : 'no');
  await configure(a);
  // Only the iPhone's own settings can undo an earlier no.
  if (on && !choices.personal && Platform.OS === 'ios') Linking.openSettings();
  fetchAd();
}

/** Settings: opens Google's consent form again. */
export async function changeConsent(): Promise<void> {
  const a = await load();
  if (!a) return;
  await a.AdsConsent.showPrivacyOptionsForm();
  await configure(a);
  fetchAd();
}
