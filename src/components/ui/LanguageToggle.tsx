'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import { loadLang, saveLang, type Lang } from '@/lib/i18n';

export function LanguageToggle({ lang, onChange }: { lang?: Lang; onChange?: (lang: Lang) => void }) {
  const [internal, setInternal] = React.useState<Lang>(() => (typeof window === 'undefined' ? 'en' : loadLang()));
  const current = lang ?? internal;

  const toggle = () => {
    const next: Lang = current === 'en' ? 'hi' : 'en';
    if (!lang) setInternal(next);
    saveLang(next);
    onChange?.(next);
  };

  return (
    <Button variant="secondary" size="sm" onClick={toggle} aria-label="Switch language between English and Hindi">
      {current === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}
    </Button>
  );
}
