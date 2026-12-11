import type { ReactNode } from 'react';
import Link from 'next/link';

export const publicContainer = 'mx-auto w-full max-w-7xl px-4 md:px-8';
export const publicPanel = 'min-w-0 rounded-xl border border-(--ink-black)/20 bg-white';

export function PublicLink({ href, children, variant = 'secondary', className = '' }: {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'text';
  className?: string;
}) {
  const styles = {
    primary: 'border-2 border-(--ink-black) bg-(--acid-lime) px-4 shadow-brutal-xs hover:bg-[#c5db1c]',
    secondary: 'border-2 border-(--ink-black) bg-white px-4 shadow-brutal-xs hover:bg-(--bg-paper)',
    text: 'border border-transparent underline decoration-(--ink-black)/35 underline-offset-4 hover:decoration-current',
  };
  const classes = `inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-sm font-bold text-(--ink-black) motion-safe:transition-colors ${styles[variant]} ${className}`;
  if (href.startsWith('https://')) return <a href={href} target="_blank" rel="noreferrer" className={classes}>{children}</a>;
  return <Link href={href} className={classes}>{children}</Link>;
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
