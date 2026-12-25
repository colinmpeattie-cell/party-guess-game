import { Image as RNImage, Platform } from 'react-native';
import { Image } from 'expo-image';
import { getQuestion, type OptionArt } from '../game/content.ts';
import { IMAGES } from '../game/images.ts';

function address(art: OptionArt): string | undefined {
  if (art.kind !== 'image') return undefined;
  if (art.uri) return art.uri;
  return Platform.OS === 'web' || !IMAGES[art.key] ? undefined : RNImage.resolveAssetSource(IMAGES[art.key]!)?.uri;
}

/** Fetches a game's pictures before they are needed, so friends' photos never load on a running clock. */
export function preloadPictures(questionIds: readonly string[]): void {
  const all = questionIds.flatMap((id) => getQuestion(id).options.map(address));
  // Our own pictures are inside the released app. Only what comes over the network needs fetching.
  const urls = [...new Set(all)].filter((u): u is string => !!u && /^https?:/.test(u));
  if (urls.length) Image.prefetch(urls, 'memory-disk').catch(() => {});
}
