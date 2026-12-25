// The app's icon on the home screen, in the same three colors as the app. Needs a real build: Expo Go and web can't change it.

import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import type { Look } from '../ui/theme.ts';

const native = requireOptionalNativeModule<{
  supportsAlternateIcons: boolean;
  getAppIconName(): string | null;
  setAlternateAppIcon(name: string | null): Promise<string | null>;
}>('ExpoAlternateAppIcons');

/** The names in app.json. Orange is the normal icon. */
const NAMES: Record<Look, string | null> = { orange: null, blue: 'Blue', pink: 'Pink' };

export const CAN_CHANGE_ICON = Platform.OS === 'ios' && !!native?.supportsAlternateIcons;

export function appIcon(): Look {
  const name = native?.getAppIconName() ?? null;
  return (Object.keys(NAMES) as Look[]).find((l) => NAMES[l] === name) ?? 'orange';
}

export async function setAppIcon(l: Look): Promise<void> {
  await native?.setAlternateAppIcon(NAMES[l]);
}
