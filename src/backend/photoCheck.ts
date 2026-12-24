import { requireOptionalNativeModule } from 'expo';

// Our own small iPhone module, in modules/photo-check. Expo Go, web and Android don't have it.
const native = requireOptionalNativeModule<{ check(uri: string): Promise<number> }>('PhotoCheck');

/** The people who made the model suggest 0.9. Lower is stricter, and turns away more harmless photos. */
const LIMIT = 0.9;

/** Checks a photo for nudity on the phone itself. Throws if it can't be used in a deck. */
export async function checkPhoto(uri: string): Promise<void> {
  if (!native) return;
  let score: number;
  try {
    score = await native.check(uri);
  } catch (e) {
    console.warn('photo check failed', e);
    throw new Error('We could not check this photo. Try another one.');
  }
  if (score >= LIMIT) throw new Error('It looks like it shows nudity, and other players will see it.');
}
