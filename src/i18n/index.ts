import { getLocales } from 'expo-localization';
import { useCallback } from 'react';

import type { Lang, Localized } from '@/content/types';
import { useApp } from '@/store/app';

import { STRINGS, type Strings } from './strings';

export function systemLang(): Lang {
  try {
    return getLocales()[0]?.languageCode === 'fr' ? 'fr' : 'en';
  } catch {
    return 'en';
  }
}

export function useLang(): Lang {
  const pref = useApp((s) => s.settings.language);
  return pref === 'system' ? systemLang() : pref;
}

export function useT(): { t: Strings; lang: Lang; L: (x: Localized) => string } {
  const lang = useLang();
  const L = useCallback((x: Localized) => x[lang], [lang]);
  return { t: STRINGS[lang], lang, L };
}

export function stringsFor(lang: Lang) {
  return STRINGS[lang];
}

export function formatDate(iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) {
  const [y, m, d] = iso.split('-').map(Number);
  try {
    return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', opts).format(new Date(y, m - 1, d));
  } catch {
    return iso;
  }
}
