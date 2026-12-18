import type { ReactNode } from 'react';
import PageHeader from '@/components/PageHeader';
import { publicContainer, publicPanel } from './PublicUI';

export function LegalDocument({ path, title, intro, children }: {
  path: '/privacy' | '/terms';
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHeader path={path} title={title} intro={intro} />
      <div className={`${publicContainer} pb-10 sm:pb-12`}>
        <article className={`${publicPanel} mx-auto max-w-[46rem] divide-y divide-(--ink-black)/15 px-5 py-1 text-base sm:px-8`}>
          {children}
        </article>
      </div>
    </>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2 py-5 sm:py-6">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <div className="space-y-2 leading-relaxed text-(--ink-black)/80">{children}</div>
    </section>
  );
}
