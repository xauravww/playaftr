'use client';

import React from 'react';
import { Languages } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { loadLang, saveLang, type Lang } from '@/lib/i18n';

export function LanguageToggle({ lang, onChange, compact = false, className = '' }: {
  lang?: Lang;
  onChange?: (lang: Lang) => void;
  compact?: boolean;
  className?: string;
}) {
  const [internal, setInternal] = React.useState<Lang>(() => (typeof window === 'undefined' ? 'en' : loadLang()));
  const current = lang ?? internal;

  const toggle = () => {
    const next: Lang = current === 'en' ? 'hi' : 'en';
    if (!lang) setInternal(next);
    saveLang(next);
    onChange?.(next);
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label="Switch language between English and Hindi"
        title={current === 'en' ? 'हिंदी में देखें' : 'View in English'}
        className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-sm font-bold text-(--bg-paper)/80 motion-safe:transition-colors hover:bg-white/10 hover:text-(--bg-paper) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--acid-lime) ${className}`}
      >
        <Languages size={17} aria-hidden="true" />
        <span aria-hidden="true">{current === 'en' ? 'EN' : 'हिं'}</span>
      </button>
    );
  }

  return (
    <Button variant="secondary" size="sm" onClick={toggle} aria-label="Switch language between English and Hindi" className={className}>
      {current === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}
    </Button>
  );
}
