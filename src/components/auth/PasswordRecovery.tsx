'use client';

import { useId, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { isResetToken, newPasswordError, normalizeEmail } from '@/lib/auth-validation';

const fieldLabel = 'mb-1.5 block text-sm font-semibold';
const fieldStyle = 'font-(family-name:--font-space)! text-base! font-medium!';
const submitStyle = 'font-(family-name:--font-space)! font-bold normal-case! tracking-normal!';
const linkStyle = 'inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold underline decoration-(--ink-black)/35 underline-offset-4 hover:decoration-current';
const signInPath = (staff: boolean) => staff ? '/admin' : '/book';
const requestPath = (staff: boolean) => staff ? '/forgot-password?from=staff' : '/forgot-password';
const emailError = (email: string) => normalizeEmail(email) ? null : 'Enter a valid email address.';

function RecoveryCard({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  const titleId = useId();

  return (
    <main data-account-recovery className="grid min-h-dvh place-items-center bg-(--bg-paper) px-4 py-8 text-(--ink-black)">
      <section aria-labelledby={titleId} className="w-full max-w-md overflow-hidden rounded-xl border-2 border-(--ink-black) bg-white shadow-brutal">
        <div className="flex items-center gap-3 border-b-2 border-(--ink-black) bg-(--ink-black) px-5 py-4 text-(--bg-paper) sm:px-7">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-md bg-(--acid-lime) font-dela text-(--ink-black)">P</span>
          <span className="font-dela text-sm tracking-tight">PLAYAFTR</span>
        </div>
        <div className="p-5 sm:p-7">
          <h1 id={titleId} className="font-dela text-2xl leading-tight sm:text-3xl">{title}</h1>
          {description && <p className="mt-2 wrap-anywhere text-sm text-(--ink-black)/75">{description}</p>}
          {children}
        </div>
      </section>
    </main>
  );
}

export function RecoveryLoading() {
  return <RecoveryCard title="Reset your password"><p role="status" className="mt-4 flex items-center gap-2 text-sm"><Loader2 size={16} className="motion-safe:animate-spin" aria-hidden="true" /> Loading…</p></RecoveryCard>;
}

function BackLink({ staff }: { staff: boolean }) {
  return <Link href={signInPath(staff)} className={linkStyle}><ArrowLeft size={15} aria-hidden="true" /> Back to sign-in</Link>;
}

function FormError({ children }: { children: string }) {
  return <p role="alert" className="rounded-lg border border-(--status-danger-border) bg-(--status-danger-bg) p-3 text-sm font-semibold text-(--status-danger-ink)">{children}</p>;
}

async function postRecovery(path: string, body: Record<string, string>) {
  const response = await fetch(`/api/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  return { ok: response.ok, status: response.status, error: typeof data?.error === 'string' ? data.error : null };
}

export function ForgotPasswordForm({ staff }: { staff: boolean }) {
  const [email, setEmail] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    setError('');
    const address = normalizeEmail(email);
    if (sending || !address) return;

    setSending(true);
    try {
      const result = await postRecovery('forgot-password', { email: address });
      if (result.ok) setSent(true);
      else setError(result.error ?? 'Couldn’t request a reset link. Try again.');
    } catch {
      setError('Couldn’t connect. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <RecoveryCard title="Check your inbox">
        <div role="status" className="mt-3 space-y-2 text-sm text-(--ink-black)/80">
          <p>If an account uses <strong className="wrap-anywhere">{normalizeEmail(email)}</strong>, we’ll send a password reset link.</p>
          <p>Check your spam folder if it doesn’t arrive. Wait a minute before requesting another link.</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          <BackLink staff={staff} />
          <Button variant="ghost" className={`${submitStyle} px-2!`} onClick={() => { setSent(false); setAttempted(false); }}>Request another link</Button>
        </div>
      </RecoveryCard>
    );
  }

  return (
    <RecoveryCard title="Forgot your password?" description="Enter the email you use to sign in and we’ll send a reset link if there’s a matching account.">
      <form onSubmit={submit} noValidate aria-busy={sending} className="mt-5 space-y-4">
        {error && <FormError>{error}</FormError>}
        <Input label={staff ? 'Staff email' : 'Email address'} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} validate={emailError} error={attempted ? emailError(email) ?? undefined : undefined} disabled={sending} labelClassName={fieldLabel} className={fieldStyle} />
        <Button type="submit" fullWidth disabled={sending} className={submitStyle}>
          <Mail size={17} aria-hidden="true" /> {sending ? 'Requesting link…' : 'Send reset link'}
        </Button>
      </form>
      <div className="mt-3"><BackLink staff={staff} /></div>
    </RecoveryCard>
  );
}

function subscribeToHash(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

export function ResetPasswordPanel() {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash, () => null);
  if (hash === null) return <RecoveryLoading />;

  const params = new URLSearchParams(hash.slice(1));
  const staff = params.get('from') === 'staff';
  const token = params.get('token');
  if (!isResetToken(token)) return <ExpiredLink staff={staff} />;
  return <ResetPasswordForm key={token} token={token} staff={staff} />;
}

function ExpiredLink({ staff }: { staff: boolean }) {
  return (
    <RecoveryCard title="Reset link unavailable" description="This link is invalid, expired, or has already been used.">
      <Link href={requestPath(staff)} className={`${linkStyle} mt-4`}>Request a new link</Link>
    </RecoveryCard>
  );
}

function ResetPasswordForm({ token, staff }: { token: string; staff: boolean }) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<'expired' | 'updated' | null>(null);
  const [error, setError] = useState('');
  const confirmationError = (attempted || confirmation) && confirmation !== password ? 'The passwords must match.' : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    setError('');
    if (saving || newPasswordError(password) || password !== confirmation) return;

    setSaving(true);
    try {
      const response = await postRecovery('reset-password', { token, password });
      if (response.ok) setResult('updated');
      else if (response.status === 410) setResult('expired');
      else setError(response.error ?? 'Couldn’t update your password. Try again.');
    } catch {
      setError('Couldn’t connect. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  }

  if (result === 'expired') return <ExpiredLink staff={staff} />;
  if (result === 'updated') {
    return (
      <RecoveryCard title="Password updated">
        <p role="status" className="mt-3 flex items-start gap-2 text-sm text-(--status-ready-ink)"><Check size={18} className="shrink-0" aria-hidden="true" /> Your previous sessions have been signed out. Sign in with your new password.</p>
        <Link href={signInPath(staff)} className={`${linkStyle} mt-4`}>Sign in</Link>
      </RecoveryCard>
    );
  }

  return (
    <RecoveryCard title="Choose a new password" description="Use at least 8 characters.">
      <form onSubmit={submit} noValidate aria-busy={saving} className="mt-5 space-y-4">
        {error && <FormError>{error}</FormError>}
        <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} validate={newPasswordError} error={attempted ? newPasswordError(password) ?? undefined : undefined} disabled={saving} labelClassName={fieldLabel} className={fieldStyle} />
        <Input label="Confirm password" type="password" autoComplete="new-password" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} error={confirmationError} disabled={saving} labelClassName={fieldLabel} className={fieldStyle} />
        <Button type="submit" fullWidth disabled={saving} className={submitStyle}>{saving ? 'Saving password…' : 'Update password'}</Button>
      </form>
      <div className="mt-3"><BackLink staff={staff} /></div>
    </RecoveryCard>
  );
}
