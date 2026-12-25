import { Alert } from 'react-native';
import { isBlocked } from '../game/blocked.ts';
import { t } from '../i18n/index.ts';

/** True if other players may see all of these. Otherwise it says which one to change. */
export function allClean(texts: readonly string[]): boolean {
  const bad = texts.find(isBlocked);
  if (bad !== undefined) Alert.alert(t('Please change this'), t('“{text}” has a word we don’t allow, because other players will see it.', { text: bad.trim() }));
  return bad === undefined;
}
