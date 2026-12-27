import { useEffect, useState } from 'react';
import type { Locale } from '../engine';

const STORAGE_KEY = 'text-genius:locale';

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'tr';
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'tr' || stored === 'en') {
      return stored;
    }
  } catch {
    return 'tr';
  }
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.language === 'string' &&
    navigator.language.toLowerCase().startsWith('en')
  ) {
    return 'en';
  }
  return 'tr';
}

export function useLocale() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      return;
    }
  }, [locale]);

  return { locale, setLocale };
}
