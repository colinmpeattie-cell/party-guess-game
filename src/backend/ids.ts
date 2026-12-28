import AsyncStorage from '@react-native-async-storage/async-storage';

/** A random id kept on this phone under `key`. It says nothing about the person or the phone. */
async function savedId(key: string): Promise<string> {
  const saved = await AsyncStorage.getItem(key);
  if (saved) return saved;
  const id = 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
  await AsyncStorage.setItem(key, id);
  return id;
}

/** Sent only to our server, to count a phone once. */
export const installId = () => savedId('installId.v1');
/** Written into the photo decks made here, so other players can hide them all at once. */
export const makerId = () => savedId('makerId.v1');
/** Goes with the daily game's answers and nothing else, so they can't be matched to rooms, purchases or ads. */
export const dailyId = () => savedId('dailyId.v1');
