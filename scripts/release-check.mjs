// Run before a build for the App Store: npm run release-check
// Lists what would get the app rejected, or leave it earning nothing. Keys come from the environment, as in the build.
import { readFileSync } from 'node:fs';
import { AD_UNITS, APP_STORE_ID, CONTACT_EMAIL, HAS_ADS, WEBSITE } from '../src/config.ts';

const app = readFileSync(new URL('../app.json', import.meta.url), 'utf8');
const TEST_ADS = 'ca-app-pub-3940256099942544';
const problems = [
  [!CONTACT_EMAIL, 'CONTACT_EMAIL in src/config.ts is empty. Apple wants a way to reach you in any app with player photos (guideline 1.2).'],
  [!WEBSITE, 'WEBSITE in src/config.ts is empty. The app must link to the full privacy policy (5.1.1) and your own terms.'],
  [!APP_STORE_ID, 'APP_STORE_ID in src/config.ts is empty. Invites, "Rate 4cast" and the update screen need it.'],
  [HAS_ADS && !AD_UNITS.ios, 'AD_UNITS.ios in src/config.ts is empty, so Google shows test ads.'],
  [HAS_ADS && app.includes(TEST_ADS), "app.json still has Google's test ad app ids."],
  [!process.env.EXPO_PUBLIC_RC_IOS_KEY, 'EXPO_PUBLIC_RC_IOS_KEY is not set, so nothing in the shop can be bought (2.1).'],
  [!!process.env.EXPO_PUBLIC_TEST_ROOM, 'EXPO_PUBLIC_TEST_ROOM is set. That is only for test builds.'],
].filter(([bad]) => bad);

for (const [, text] of problems) console.log(`- ${text}`);
console.log(problems.length ? `\nNot ready: ${problems.length} to fix.` : 'Ready to build.');
process.exit(problems.length ? 1 : 0);
