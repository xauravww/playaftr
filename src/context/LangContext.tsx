'use client';

import { createContext, useCallback, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import { loadLang, saveLang, setActiveLang, translate, type Lang } from '@/lib/i18n';

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (en: string, hi?: string) => string;
};

const LangContext = createContext<LangContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (en) => en,
});

function subscribeLang(listener: () => void) {
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [override, setOverride] = useState<Lang | null>(null);
  const stored = useSyncExternalStore(subscribeLang, () => loadLang(), () => 'en' as Lang);
  const lang = override ?? stored;
  setActiveLang(lang);

  const setLang = useCallback((next: Lang) => {
    setOverride(next);
    saveLang(next);
    document.documentElement.lang = next === 'hi' ? 'hi-IN' : 'en-IN';
  }, []);

  const t = useCallback((en: string, hi?: string) => translate(lang, en, hi), [lang]);

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

export function useT() {
  return useLang().t;
}
