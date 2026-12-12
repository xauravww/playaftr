'use client';

import React, { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormButton, FormFeedback, formPanelClass } from '@/components/ui/FormControls';
import { newPasswordError, normalizeEmail } from '@/lib/auth-validation';

export type AuthUser = {
  id: string;
  email: string;
  phone?: string | null;
  name: string;
  role: 'user' | 'admin' | 'owner';
  permissions?: string[];
  isOwner?: boolean;
};

interface AuthGateProps {
  requireAdmin?: boolean;
  compact?: boolean;
  children: (user: AuthUser, logout: () => Promise<void>) => React.ReactNode;
}

const validateEmail = (value: string) => normalizeEmail(value) ? null : 'Enter a valid email address.';
const validateStaffEmail = (value: string) => normalizeEmail(value) ? null : 'Enter your staff email address.';
const validatePassword = (value: string) => value ? null : 'Enter your password.';
const recoveryLink = 'inline-flex min-h-11 items-center rounded-sm text-sm font-semibold underline decoration-(--ink-black)/35 underline-offset-4 hover:decoration-current';

export function AuthGate({ requireAdmin = false, compact = false, children }: AuthGateProps) {
  const headingId = useId();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [authMethod, setAuthMethod] = useState<'email' | 'mobile'>('email');
  const [mobileName, setMobileName] = useState('');
  const [mobilePhone, setMobilePhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [mobileBusy, setMobileBusy] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authError = params.get('authError');
    if (authError) {
      setError(authError);
      params.delete('authError');
      const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
      window.history.replaceState({}, '', nextUrl);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (!cancelled) {
          setUser(data.user || null);
          setChecking(false);
        }
      })
      .catch(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    const response = await fetch('/api/auth/logout', { method: 'POST' });
    if (!response.ok) throw new Error('Could not sign out.');
    setPassword('');
    setError('');
    setAttempted(false);
    setUser(null);
  };

  const switchAccount = async () => {
    setSubmitting(true);
    setError('');
    try {
      await handleLogout();
    } catch {
      setError('Couldn’t sign out. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (requireAdmin) {
      setAttempted(true);
      if (validateStaffEmail(email) || validatePassword(password)) {
        document.getElementById(validateStaffEmail(email) ? 'staff-email' : 'staff-password')?.focus();
        return;
      }
    } else {
      setAttempted(true);
      const invalid = mode === 'register' && !name.trim() ? 'displayName' : validateEmail(email) ? 'email' : (mode === 'register' ? newPasswordError(password) : validatePassword(password)) ? 'password' : null;
      if (invalid) {
        const input = (e.currentTarget as HTMLFormElement).elements.namedItem(invalid);
        if (input instanceof HTMLInputElement) input.focus();
        return;
      }
    }
    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login' ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
      } else {
        setUser(data.user);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  async function mobileRequest(action: string) {
    setError('');
    setMobileBusy(true);
    try {
      const res = await fetch('/api/auth/mobile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, phone: mobilePhone, code: otpCode, name: mobileName }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Mobile sign-in failed.');
        return;
      }
      if (action === 'request') {
        setOtpSent(true);
        setError(data.devCode ? `Dev code: ${data.devCode}` : 'Code sent. Enter the 6-digit code below.');
      } else {
        setUser(data.user);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setMobileBusy(false);
    }
  }

  if (requireAdmin && (checking || (user?.role !== 'admin' && user?.role !== 'owner'))) {
    const signInButton = 'font-(family-name:--font-space)! font-bold normal-case! tracking-normal!';
    const fieldLabel = 'mb-1.5 block text-sm font-semibold';
    const fieldClass = 'font-(family-name:--font-space)! text-base! font-medium!';

    return (
      <main className="grid min-h-dvh place-items-center px-4 py-8">
        <section aria-labelledby="staff-access-title" className="w-full max-w-md overflow-hidden rounded-xl border-2 border-(--ink-black) bg-white shadow-brutal">
          <div className="flex items-center gap-3 border-b-2 border-(--ink-black) bg-(--ink-black) px-5 py-4 text-(--bg-paper) sm:px-7">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-md bg-(--acid-lime) font-dela text-(--ink-black)">P</span>
            <span className="font-dela text-sm tracking-tight">PLAYAFTR</span>
          </div>
          <div className="p-5 sm:p-7">
            <h1 id="staff-access-title" className="font-dela text-2xl leading-tight sm:text-3xl">{user ? 'Staff access required' : 'Staff sign-in'}</h1>
            {checking ? (
              <p role="status" className="mt-4 flex items-center gap-2 text-sm text-(--ink-black)/75"><Loader2 size={16} className="motion-safe:animate-spin" aria-hidden="true" /> Checking staff access…</p>
            ) : user ? (
              <div className="mt-2 space-y-4">
                <p className="wrap-anywhere text-sm text-(--ink-black)/75">You’re signed in as {user.email}. Sign out to use a staff account.</p>
                {error && <p role="alert" className="rounded-lg border border-(--status-danger-border) bg-(--status-danger-bg) p-3 text-sm font-semibold text-(--status-danger-ink)">{error}</p>}
                <Button variant="acid" fullWidth onClick={switchAccount} disabled={submitting} className={signInButton}><LogOut size={16} aria-hidden="true" />{submitting ? 'Signing out…' : 'Sign out'}</Button>
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm text-(--ink-black)/75">Use your PlayAftr staff account to manage bookings and the café.</p>
                <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="mt-5 space-y-4">
                  {error && <p role="alert" className="rounded-lg border border-(--status-danger-border) bg-(--status-danger-bg) p-3 text-sm font-semibold text-(--status-danger-ink)">{error}</p>}
                  <Input id="staff-email" label="Staff email" labelClassName={fieldLabel} className={fieldClass} type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} validate={validateStaffEmail} error={attempted ? validateStaffEmail(email) ?? undefined : undefined} disabled={submitting} />
                  <Input id="staff-password" label="Password" labelClassName={fieldLabel} className={fieldClass} type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} validate={validatePassword} error={attempted ? validatePassword(password) ?? undefined : undefined} disabled={submitting} />
                  <Link href="/forgot-password?from=staff" className={recoveryLink}>Forgot password?</Link>
                  <Button type="submit" variant="acid" fullWidth disabled={submitting} className={signInButton}>{submitting ? 'Signing in…' : 'Sign in'}</Button>
                </form>
              </>
            )}
            <Link href="/" className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold underline decoration-(--ink-black)/35 underline-offset-4 hover:decoration-current">
              <ArrowLeft size={15} aria-hidden="true" /> Back to website
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (checking) {
    return (
      <div role="status" className={`${formPanelClass} flex max-w-lg items-center gap-2 p-5 text-sm text-(--ink-black)/75`}>
        <Loader2 size={17} className="motion-safe:animate-spin" aria-hidden="true" /> Checking sign-in…
      </div>
    );
  }

  if (!user) {
    const passwordError = mode === 'register' ? newPasswordError : validatePassword;
    return (
      <div className={compact ? '' : 'flex min-h-[60vh] items-center justify-center px-4'}>
        <section aria-labelledby={headingId} className="w-full max-w-md overflow-hidden rounded-xl border-2 border-(--ink-black) bg-white shadow-brutal">
          <div className="flex items-center gap-3 border-b-2 border-(--ink-black) bg-(--ink-black) px-5 py-4 text-(--bg-paper) sm:px-7">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-md bg-(--acid-lime) font-dela text-(--ink-black)">P</span>
            <span className="font-dela text-sm tracking-tight">PLAYAFTR</span>
          </div>
          <div className="p-5 sm:p-7">
          <h2 id={headingId} className="font-dela text-2xl leading-tight sm:text-3xl">{mode === 'login' ? 'Sign in to book' : 'Create an account'}</h2>
          <p className="mt-2 text-sm text-(--ink-black)/75">{mode === 'login' ? 'Use your PlayAftr account to reserve a slot.' : 'Enter your details to continue to the booking form.'}</p>
          <div className="mt-4">
            <Button
              type="button"
              variant="secondary"
              fullWidth
              disabled={submitting}
              onClick={() => {
                const next = encodeURIComponent(window.location.pathname + window.location.search);
                window.location.href = `/api/auth/google?next=${next}`;
              }}
            >
              Continue with Google
            </Button>
          </div>
          <div className="my-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-(--ink-black)/50">
            <span className="h-px flex-1 bg-(--ink-black)/15" />
            <span>or</span>
            <span className="h-px flex-1 bg-(--ink-black)/15" />
          </div>
          <div className="flex gap-2" role="tablist" aria-label="Sign-in method">
            <Button type="button" role="tab" aria-selected={authMethod === 'email'} variant={authMethod === 'email' ? 'primary' : 'secondary'} className="flex-1" onClick={() => { setAuthMethod('email'); setError(''); }}>Email</Button>
            <Button type="button" role="tab" aria-selected={authMethod === 'mobile'} variant={authMethod === 'mobile' ? 'primary' : 'secondary'} className="flex-1" onClick={() => { setAuthMethod('mobile'); setError(''); }}>Mobile</Button>
          </div>
          {authMethod === 'mobile' && (
            <div className="mt-4 space-y-4">
              {error && <FormFeedback error>{error}</FormFeedback>}
              <Input label="Name (new accounts)" autoComplete="name" value={mobileName} onChange={(e) => setMobileName(e.target.value)} disabled={mobileBusy} />
              <Input label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" prefix="+91" value={mobilePhone.replace(/\D/g, '')} onChange={(e) => setMobilePhone(e.target.value.replace(/\D/g, '').slice(0, 10))} validate={(v) => /^\d{10}$/.test(v.replace(/\D/g, '')) ? null : 'Enter a 10-digit mobile number.'} disabled={mobileBusy} />
              {otpSent && (
                <Input label="6-digit code" inputMode="numeric" value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))} validate={(v) => /^\d{6}$/.test(v) ? null : 'Enter the 6-digit code.'} disabled={mobileBusy} />
              )}
              <div className="flex flex-wrap gap-2">
                {!otpSent ? (
                  <Button type="button" variant="primary" className="flex-1" disabled={mobileBusy || !/^\d{10}$/.test(mobilePhone)} onClick={() => void mobileRequest('request')}>
                    {mobileBusy ? 'Sending…' : 'Send OTP'}
                  </Button>
                ) : (
                  <Button type="button" variant="primary" className="flex-1" disabled={mobileBusy || !/^\d{6}$/.test(otpCode)} onClick={() => void mobileRequest('verify')}>
                    {mobileBusy ? 'Verifying…' : 'Verify and sign in'}
                  </Button>
                )}
              </div>
              <p className="text-sm text-(--ink-black)/75">New number? Register with name and mobile number without an OTP:</p>
              <Button type="button" variant="secondary" fullWidth disabled={mobileBusy || !mobileName.trim() || !/^\d{10}$/.test(mobilePhone)} onClick={() => void mobileRequest('quick')}>
                {mobileBusy ? 'Creating…' : 'Quick register with mobile'}
              </Button>
            </div>
          )}
          {authMethod === 'email' && (<form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="space-y-4">
            {error && <FormFeedback error>{error}</FormFeedback>}
            {mode === 'register' && <Input id="user-name" label="Name" name="displayName" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} validate={(value) => value.trim() ? null : 'Enter your name.'} error={attempted && !name.trim() ? 'Enter your name.' : undefined} disabled={submitting} />}
            <Input id="user-email" label="Email" name="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} validate={validateEmail} error={attempted ? validateEmail(email) ?? undefined : undefined} disabled={submitting} />
            <Input key={mode} id="user-password" label="Password" name="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required placeholder={mode === 'register' ? 'At least 8 characters' : undefined} value={password} onChange={(event) => setPassword(event.target.value)} validate={passwordError} error={attempted ? passwordError(password) ?? undefined : undefined} disabled={submitting} />
            {mode === 'login' && <Link href="/forgot-password" className={recoveryLink}>Forgot password?</Link>}
            <Button type="submit" variant="acid" fullWidth disabled={submitting}>
              {submitting && <Loader2 size={17} className="motion-safe:animate-spin" aria-hidden="true" />}
              {mode === 'login' ? (submitting ? 'Signing in…' : 'Sign in') : (submitting ? 'Creating account…' : 'Create account')}
            </Button>
            {mode === 'register' && (
              <nav aria-label="Account policies" className="flex flex-wrap gap-x-4 text-sm">
                <Link href="/terms" className={recoveryLink}>Terms of use</Link>
                <Link href="/privacy" className={recoveryLink}>Privacy policy</Link>
              </nav>
            )}
          </form>)}
          <div className="mt-4 border-t border-(--ink-black)/15 pt-2">
            <FormButton variant="ghost" onClick={() => { setMode((current) => current === 'login' ? 'register' : 'login'); setPassword(''); setAttempted(false); setError(''); }} className="px-1! underline decoration-(--ink-black)/35 underline-offset-4">
              {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}
            </FormButton>
          </div>
          </div>
        </section>
      </div>
    );
  }

  return <>{children(user, handleLogout)}</>;
}
