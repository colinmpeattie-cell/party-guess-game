// Language state and lookup, with no app dependencies so game logic and tests can use it.
import { UI_ES } from './ui.es.ts';
import { UI_PT } from './ui.pt.ts';
import { UI_FR } from './ui.fr.ts';
import { UI_DE } from './ui.de.ts';

export type Lang = 'en' | 'es' | 'pt' | 'fr' | 'de';
export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Español' },
  { id: 'pt', label: 'Português' },
  { id: 'fr', label: 'Français' },
  { id: 'de', label: 'Deutsch' },
];
const UI: Record<Lang, Record<string, string>> = { en: {}, es: UI_ES, pt: UI_PT, fr: UI_FR, de: UI_DE };

let lang: Lang = 'en';
const listeners = new Set<() => void>();

export function getLang(): Lang {
  return lang;
}

/** Switches language for this session only. The app layer saves it. */
export function applyLang(l: Lang): void {
  lang = l;
  listeners.forEach((f) => f());
}

export function subscribeLang(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** Translates English screen text. `{key}` placeholders are filled from vars. */
export function t(en: string, vars?: Record<string, string | number>): string {
  let s = UI[lang][en] ?? en;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}
