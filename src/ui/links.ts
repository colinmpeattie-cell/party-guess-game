import { Alert, Linking, Platform, Share } from 'react-native';
import { storeUrl } from '../config.ts';
import { t } from '../i18n/index.ts';

/** Opens a web page or an email, and says so if the phone can't. */
export function open(url: string) {
  Linking.openURL(url).catch(() => Alert.alert(t('Could not open that'), url.replace(/^mailto:/, '')));
}

/** Opens the phone's share sheet with an invite: to a room if there is a code, otherwise to the app. */
export async function invite(code?: string) {
  const text = code ? t('Play 4cast with me! Open the app, tap Join and type {code}.', { code }) : t('Think you know me? Play 4cast with me: guess which of 4 pictures I would pick.');
  try {
    await Share.share({ message: storeUrl ? `${text} ${storeUrl}` : text });
  } catch (e) {
    // Closing the share sheet in a browser counts as an error too.
    if (Platform.OS !== 'web') Alert.alert(t('Could not share'), t((e as Error).message));
  }
}
