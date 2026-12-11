import type { Metadata } from 'next';
import { ResetPasswordPanel } from '@/components/auth/PasswordRecovery';

export const metadata: Metadata = {
  title: 'Reset your password | PlayAftr',
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return <ResetPasswordPanel />;
}
