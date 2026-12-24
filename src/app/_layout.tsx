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
import { loadLang, useLang } from '../i18n/index.ts';
import { C } from '../ui/theme.ts';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  // Changing language remounts every screen so all text switches at once.
  const lang = useLang();
  useMusic();
  const [fontsLoaded, fontError] = useFonts({ Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  const ready = fontsLoaded || !!fontError;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  useEffect(() => {
    initFeedback();
    // Music may be switched off in the saved settings.
    loadFxSettings().then(refreshMusic, () => {});
    initPurchases();
    loadCustomDecks();
    loadOwnPacks();
    loadOptionsOff();
    loadLang();
  }, []);
  if (!ready) return null;
  return (
    <>
      <StatusBar style="dark" />
      <Stack key={lang} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade' }}>
        <Stack.Screen name="room" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
