import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initFeedback } from '../fx/feedback.ts';
import { initPurchases } from '../backend/purchases.ts';
import { loadCustomDecks } from '../backend/customDecks.ts';
import { loadLang, useLang } from '../i18n/index.ts';
import { C } from '../ui/theme.ts';

export default function RootLayout() {
  // Changing language remounts every screen so all text switches at once.
  const lang = useLang();
  useEffect(() => {
    initFeedback();
    initPurchases();
    loadCustomDecks();
    loadLang();
  }, []);
  return (
    <>
      <StatusBar style="light" />
      <Stack key={lang} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade' }}>
        <Stack.Screen name="room" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
