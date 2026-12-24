// Facts about 4cast that the app shows or links to. While one is empty, the rows and links that need it stay hidden.

/** Where players can write to us. */
export const CONTACT_EMAIL = '';
/** The number in the App Store address. It exists once the app is created in App Store Connect. */
export const APP_STORE_ID = '';

/** The 4cast website, without a slash at the end. It holds the full privacy policy and the terms. */
export const WEBSITE = '';

export const storeUrl = APP_STORE_ID ? `https://apps.apple.com/app/id${APP_STORE_ID}` : '';
export const reviewUrl = storeUrl ? `${storeUrl}?action=write-review` : '';
export const PRIVACY_URL = WEBSITE ? `${WEBSITE}/privacy.html` : '';
/** Until our own terms are online: Apple's standard license, which covers apps that don't write their own. */
export const TERMS_URL = WEBSITE ? `${WEBSITE}/terms.html` : 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
/** Turn on when the app shows ads. Until then the shop doesn't sell their removal (Host Unlock, and the 4cast+ perk). */
export const HAS_ADS: boolean = false;
