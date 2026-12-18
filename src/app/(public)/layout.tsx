'use client';

import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useT } from '@/context/LangContext';

export default function PublicLayout({ children }: { children: ReactNode }) {
  const t = useT();
  return (
    <div data-public-site className="flex min-h-dvh flex-col bg-(--bg-paper) text-(--ink-black)">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] focus:rounded-lg focus:bg-(--acid-lime) focus:px-4 focus:py-3">{t('Skip to content')}</a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex flex-1 scroll-mt-20 flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
}
