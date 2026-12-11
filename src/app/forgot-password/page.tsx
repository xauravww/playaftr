import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ForgotPasswordForm, RecoveryLoading } from '@/components/auth/PasswordRecovery';

export const metadata: Metadata = {
  title: 'Forgot your password? | PlayAftr',
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ from?: string | string[] }>;

export default function ForgotPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  return <Suspense fallback={<RecoveryLoading />}><ForgotContent searchParams={searchParams} /></Suspense>;
}

async function ForgotContent({ searchParams }: { searchParams: SearchParams }) {
  const { from } = await searchParams;
  return <ForgotPasswordForm staff={from === 'staff'} />;
}
