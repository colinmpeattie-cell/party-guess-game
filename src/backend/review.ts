// Apple's own rating pop-up. Apple decides whether it really shows, at most a few times a year per person.

import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

const KEY = 'reviewAsked.v1';
const EVERY_MS = 60 * 24 * 3600 * 1000;
/** Long enough to enjoy the result first. */
const WAIT_MS = 3500;

/** Asks for a rating a moment after `happy` turns true, at most once in 60 days. */
export function useReviewPrompt(happy: boolean) {
  useEffect(() => {
    if (!happy) return;
    const id = setTimeout(async () => {
      try {
        const last = Number(await AsyncStorage.getItem(KEY)) || 0;
        if (Date.now() - last < EVERY_MS || !(await StoreReview.isAvailableAsync())) return;
        await AsyncStorage.setItem(KEY, String(Date.now()));
        await StoreReview.requestReview();
      } catch (e) {
        console.warn('Rating prompt failed', e);
      }
    }, WAIT_MS);
    return () => clearTimeout(id);
  }, [happy]);
}
