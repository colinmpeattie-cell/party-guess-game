import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initFeedback, loadFxSettings } from '../fx/feedback.ts';
import { refreshMusic } from '../fx/music.ts';
import { useMusic } from '../fx/useMusic.ts';
import { initPurchases } from '../backend/purchases.ts';
import { loadCustomDecks } from '../backend/customDecks.ts';
import { loadOwnPacks } from '../backend/ownPacks.ts';
import { loadOptionsOff } from '../backend/store.ts';
import { AgeGate } from '../ui/AgeGate.tsx';
import { loadAge, useAge } from '../backend/age.ts';
import { loadLang, useLang } from '../i18n/index.ts';
import { C } from '../ui/theme.ts';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Jersey10_400Regular } from '@expo-google-fonts/jersey-10';
import { Jersey15_400Regular } from '@expo-google-fonts/jersey-15';
import { Jersey25_400Regular } from '@expo-google-fonts/jersey-25';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  // Changing language remounts every screen so all text switches at once.
  const lang = useLang();
  const age = useAge();
  const known = age !== 'loading' && age !== 'ask';
  useMusic();
  const [fontsLoaded, fontError] = useFonts({ Jersey10_400Regular, Jersey15_400Regular, Jersey25_400Regular });
  const ready = (fontsLoaded || !!fontError) && age !== 'loading';
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  useEffect(() => {
    initFeedback();
    // Music may be switched off in the saved settings.
    loadFxSettings().then(refreshMusic, () => {});
    loadOptionsOff();
    loadLang();
    loadAge();
  }, []);
  // These can go online, so they wait for the age question.
  useEffect(() => {
    if (!known) return;
    initPurchases();
    loadCustomDecks();
    loadOwnPacks();
  }, [known]);
  if (!ready) return null;
  return (
    <>
      {/* Hidden, so the top bar can use the space beside the camera. */}
      <StatusBar style="light" hidden />
      {!known ? (
        <AgeGate />
      ) : (
        <Stack key={lang} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade' }}>
          <Stack.Screen name="room" options={{ gestureEnabled: false }} />
          {/* Not in safe kids mode, not even from a link. */}
          <Stack.Protected guard={age !== 'kid'}>
            <Stack.Screen name="shop" />
            <Stack.Screen name="creator" />
            <Stack.Screen name="decks" />
            <Stack.Screen name="deck-edit" />
            <Stack.Screen name="pack-edit" />
          </Stack.Protected>
        </Stack>
      )}
    </>
  );
}
