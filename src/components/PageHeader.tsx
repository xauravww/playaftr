'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { breadcrumbs, publicPages, type PublicPath } from '@/lib/site-seo';
import { JsonLd, publicContainer } from '@/components/public/PublicUI';
import { useT } from '@/context/LangContext';

export default function PageHeader({ path, title, intro }: {
  path: Exclude<PublicPath, '/'>;
  title: string;
  intro: string;
}) {
  const t = useT();

  return (
    <header className={`${publicContainer} pt-5 pb-6 mb-6 sm:pt-7 sm:pb-8 sm:mb-8`}>
      <JsonLd data={breadcrumbs(path)} />
      <nav aria-label={t('Breadcrumb')} className="mb-2 flex items-center gap-2 text-sm text-(--ink-black)/75">
        <Link href="/" className="inline-flex min-h-11 items-center rounded underline decoration-(--ink-black)/35 underline-offset-4 hover:decoration-current">{t('Home')}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">{t(publicPages[path].label)}</span>
      </nav>
      <h1 className="max-w-4xl font-dela text-3xl leading-tight sm:text-4xl lg:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-(--ink-black)/75">{intro}</p>
    </header>
  );
}
