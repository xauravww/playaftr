import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { publicMetadata } from '@/lib/site-seo';
import BookContent from './BookContent';

export const metadata = publicMetadata('/book');

async function BookGate() {
  const user = await getSessionUser().catch(() => null);
  if (!user) redirect('/account?next=/book');
  return <BookContent />;
}

export default function BookPage() {
  return (
    <Suspense fallback={null}>
      <BookGate />
    </Suspense>
  );
}
