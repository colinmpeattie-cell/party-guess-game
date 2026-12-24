import { Platform } from 'react-native';

let asked: Promise<boolean> | undefined;

async function ask(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  try {
    const age = await import('expo-age-range');
    // Only where a law asks for it. Everywhere else nobody sees Apple's question.
    if ((await age.isEligibleForAgeFeaturesAsync()) !== true) return false;
    const { lowerBound, upperBound } = await age.requestAgeRangeAsync({ threshold1: 13, threshold2: 18 });
    return (lowerBound ?? 0) < 13 && upperBound !== null && upperBound <= 13;
  } catch (e) {
    // Not shared, or this iPhone can't tell. The rules still apply.
    console.warn('no age range', e);
    return false;
  }
}

/** Whether Apple says this player is under 13. The answer is used on the phone and never saved or sent. */
export function isUnder13(): Promise<boolean> {
  asked ??= ask();
  return asked;
}
