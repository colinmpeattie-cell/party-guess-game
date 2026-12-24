// Draws every app icon from the logo in src/ui/Logo.tsx.
// Needs Playwright with Chromium: node scripts/art/icons.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const FOUR = 'M106 0H166V156H206V208H166V260H106V208H0V164ZM106 84L56 156H106Z';
const CEE = 'M320 98.2A72 72 0 1 0 320 201.8';
const BACK = '#D6E6FF';

const cards = `<g transform="rotate(9 250 150)"><rect x="160" y="14" width="190" height="250" rx="34" fill="#1558F0"/>
  <path transform="translate(64 38) scale(.74)" d="${CEE}" fill="none" stroke="#fff" stroke-width="50"/></g>
  <g transform="rotate(-8 90 140)"><rect x="-30" y="-4" width="206" height="266" rx="42" fill="#fff"/><rect x="-22" y="4" width="190" height="250" rx="34" fill="#FFCF26"/>
  <path transform="translate(6 42) scale(.66)" d="${FOUR}" fill="#14224A" stroke="#14224A" stroke-width="10" stroke-linejoin="round" fill-rule="evenodd"/></g>`;
// One color for Android's themed icons: the cards solid, the letters and the gap between the cards cut out.
const mono = `<mask id="m"><g transform="rotate(9 250 150)"><rect x="160" y="14" width="190" height="250" rx="34" fill="#fff"/>
  <path transform="translate(64 38) scale(.74)" d="${CEE}" fill="none" stroke="#000" stroke-width="50"/></g>
  <g transform="rotate(-8 90 140)"><rect x="-34" y="-8" width="214" height="274" rx="46" fill="#000"/><rect x="-22" y="4" width="190" height="250" rx="34" fill="#fff"/>
  <path transform="translate(6 42) scale(.66)" d="${FOUR}" fill="#000" stroke="#000" stroke-width="10" stroke-linejoin="round" fill-rule="evenodd"/></g></mask>
  <rect x="-200" y="-200" width="800" height="800" fill="#fff" mask="url(#m)"/>`;

/** `fill` is how much of the icon's width the cards take. Android crops to a circle, so its layers stay smaller. */
const icon = async (page, file, px, art, fill, back) => {
  const side = 417 / fill;
  const box = `${159.5 - side / 2} ${130 - side / 2} ${side} ${side}`;
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(`<body style="margin:0;background:${back ?? 'transparent'}"><svg width="${px}" height="${px}" viewBox="${box}" style="display:block">${art}</svg>`);
  await page.screenshot({ path: `assets/${file}.png`, omitBackground: !back });
};

const browser = await chromium.launch();
const page = await browser.newPage();
await icon(page, 'icon', 1024, cards, 0.84, BACK);
await icon(page, 'favicon', 48, cards, 0.96);
await icon(page, 'android-icon-foreground', 1024, cards, 0.58);
await icon(page, 'android-icon-monochrome', 1024, mono, 0.58);
await icon(page, 'android-icon-background', 1024, '', 1, BACK);
await browser.close();
