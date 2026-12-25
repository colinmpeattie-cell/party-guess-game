import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initFeedback, loadFxSettings } from '../fx/feedback.ts';
import { refreshMusic } from '../fx/music.ts';
import { useMusic } from '../fx/useMusic.ts';
import { loadDaily } from '../backend/daily.ts';
import { initPurchases } from '../backend/purchases.ts';
import { loadCustomDecks } from '../backend/customDecks.ts';
import { loadOwnPacks } from '../backend/ownPacks.ts';
import { loadRewards } from '../backend/rewards.ts';
import { count } from '../backend/stats.ts';
import { loadOptionsOff, loadProfile } from '../backend/store.ts';
import { UpdateScreen, useOutdated } from '../ui/UpdateGate.tsx';
import { AgeGate } from '../ui/AgeGate.tsx';
import { loadAge, useAge } from '../backend/age.ts';
import { loadLang, useLang } from '../i18n/index.ts';
import { C } from '../ui/theme.ts';
import { Grow } from '../ui/grow.tsx';
import { loadLook, useLook } from '../ui/look.ts';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { BigShoulders_900Black } from '@expo-google-fonts/big-shoulders/900Black';
import { HankenGrotesk_700Bold } from '@expo-google-fonts/hanken-grotesk/700Bold';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  // Changing the language or the colors remounts every screen, so everything switches at once.
  const lang = useLang();
  const look = useLook();
  const age = useAge();
  const known = age !== 'loading' && age !== 'ask';
  useMusic();
  const [fontsLoaded, fontError] = useFonts({ BigShoulders_900Black, HankenGrotesk_700Bold });
  // The first screen already has the player, colors and language it had last time.
  const [saved, setSaved] = useState(false);
  const ready = (fontsLoaded || !!fontError) && age !== 'loading' && saved;
  const outdated = useOutdated(known);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  useEffect(() => {
    initFeedback();
    // Music may be switched off in the saved settings.
    loadFxSettings().then(refreshMusic, () => {});
    loadOptionsOff();
    Promise.allSettled([loadLang(), loadLook(), loadProfile(), loadDaily()]).then(() => setSaved(true));
    loadAge();
  }, []);
  // These can go online, so they wait for the age question.
  useEffect(() => {
    if (!known) return;
    initPurchases();
    loadRewards();
    loadCustomDecks();
    loadOwnPacks();
    count('opened');
  }, [known]);
  if (!ready) return null;
  return (
    <>
      <StatusBar style="dark" />
      {!known ? (
        <AgeGate />
      ) : outdated ? (
        <UpdateScreen />
      ) : (
        <Stack
          key={`${lang}-${look}`}
          screenLayout={({ children }) => <Grow>{children}</Grow>}
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade', animationDuration: 200 }}
        >
          <Stack.Screen name="room" options={{ gestureEnabled: false }} />
          {/* Not in safe kids mode, not even from a link. */}
          <Stack.Protected guard={age !== 'kid'}>
            <Stack.Screen name="daily" />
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
