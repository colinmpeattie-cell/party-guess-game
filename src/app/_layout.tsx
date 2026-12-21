import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initFeedback } from '../fx/feedback.ts';
import { initPurchases } from '../backend/purchases.ts';
import { loadCustomDecks } from '../backend/customDecks.ts';
import { C } from '../ui/theme.ts';

export default function RootLayout() {
  useEffect(() => {
    initFeedback();
    initPurchases();
    loadCustomDecks();
  }, []);
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade' }}>
        <Stack.Screen name="room" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
