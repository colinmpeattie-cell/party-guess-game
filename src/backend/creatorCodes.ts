// Creator codes: a player types the code of the creator who sent them, so we can count who brought whom.
// The codes and counts live in supabase/creator_codes.sql. Each phone counts once.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './online.ts';

const CODE_KEY = 'creatorCode.v1';
const INSTALL_KEY = 'installId.v1';

export async function savedCreatorCode(): Promise<string | null> {
  return AsyncStorage.getItem(CODE_KEY);
}

/** A random id for this copy of the app. It says nothing about the person or the phone. */
async function installId(): Promise<string> {
  const saved = await AsyncStorage.getItem(INSTALL_KEY);
  if (saved) return saved;
  const id = 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
  await AsyncStorage.setItem(INSTALL_KEY, id);
  return id;
}

/** Counts this phone for a creator. Throws a readable message if there is no such code. */
export async function redeemCreatorCode(code: string): Promise<string> {
  const clean = code.trim().toUpperCase();
  const { data, error } = await supabase().rpc('use_creator_code', { p_code: clean, p_install: await installId() });
  if (error) throw new Error('Could not check that code. Try again later.');
  if (!data) throw new Error('We don’t know that code. Check the spelling.');
  await AsyncStorage.setItem(CODE_KEY, data as string);
  return data as string;
}
