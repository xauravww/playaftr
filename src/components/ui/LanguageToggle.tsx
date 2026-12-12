'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';

export function LanguageToggle() {
  const [lang, setLang] = useState<'en' | 'hi'>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('playaftr_lang');
      if (saved === 'hi' || saved === 'en') setLang(saved);
    } catch {}
  }, []);

  const toggle = () => {
    const next = lang === 'en' ? 'hi' : 'en';
    setLang(next);
    try {
      localStorage.setItem('playaftr_lang', next);
      document.documentElement.lang = next;
    } catch {}
  };

  return (
    <Button variant="secondary" size="sm" onClick={toggle} aria-label="Toggle language">
      {lang === 'en' ? 'EN / हिं' : 'हिं / EN'}
    </Button>
  );
}
