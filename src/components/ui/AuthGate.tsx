'use client';

import React, { useEffect, useId, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronDown, Loader2, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormButton } from '@/components/ui/FormControls';
import { newPasswordError, normalizeEmail } from '@/lib/auth-validation';
import { useT } from '@/context/LangContext';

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
const fieldLabel = 'mb-1.5 block text-sm font-semibold';
const fieldClass = 'font-(family-name:--font-space)! text-base! font-medium!';
const submitStyle = 'font-(family-name:--font-space)! font-bold normal-case! tracking-normal!';
const recoveryLink = 'inline-flex min-h-11 items-center rounded-sm text-sm font-semibold underline decoration-(--ink-black)/35 underline-offset-4 hover:decoration-current';
const authCardClass = 'flex min-h-[40rem] w-full max-w-md flex-col overflow-hidden rounded-xl border-2 border-(--ink-black) bg-white shadow-brutal';

function AuthCard({ titleId, children }: { titleId: string; children: ReactNode }) {
  return (
    <section aria-labelledby={titleId} className={authCardClass}>
      <div className="flex shrink-0 items-center gap-3 border-b-2 border-(--ink-black) bg-(--ink-black) px-5 py-4 text-(--bg-paper) sm:px-7">
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-md bg-(--acid-lime) font-dela text-(--ink-black)">P</span>
        <span className="font-dela text-sm tracking-tight">PLAYAFTR</span>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-7">{children}</div>
    </section>
  );
}

function AuthError({ children }: { children: string }) {
  return <p role="alert" className="rounded-lg border border-(--status-danger-border) bg-(--status-danger-bg) p-3 text-sm font-semibold text-(--status-danger-ink)">{children}</p>;
}

export function AuthGate({ requireAdmin = false, compact = false, children }: AuthGateProps) {
  const t = useT();
  const headingId = useId();
  const optionsId = `${headingId}-options`;
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showOptions, setShowOptions] = useState(false);
  const [mobileName, setMobileName] = useState('');
  const [mobilePhone, setMobilePhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [mobileBusy, setMobileBusy] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [noReferral, setNoReferral] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const getNextPath = () => {
    const raw = new URLSearchParams(window.location.search).get('next');
    if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return null;
    if (raw === `${window.location.pathname}${window.location.search}`) return null;
    return raw;
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authError = params.get('authError');
    if (!authError) return;
    params.delete('authError');
    const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState({}, '', nextUrl);
    Promise.resolve().then(() => setError(t(authError)));
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (!cancelled) {
          const nextUser = data.user || null;
          const next = nextUser ? getNextPath() : null;
          if (next) {
            window.location.assign(next);
            return;
          }
          setUser(nextUser);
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
      setError(t('Couldn’t sign out. Try again.'));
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
      const payload = mode === 'login' ? { email, password } : { name, email, password, referralCode: referralCode.trim() };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(t(data.error || 'Authentication failed.'));
      } else {
        const next = getNextPath();
        if (next) window.location.assign(next);
        else setUser(data.user);
      }
    } catch {
      setError(t('Network error. Please try again.'));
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
        body: JSON.stringify({ action, phone: mobilePhone, code: otpCode, name: mobileName, referralCode: referralCode.trim() || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(t(data.error || 'Mobile sign-in failed.'));
        return;
      }
      if (action === 'request') {
        setOtpSent(true);
        setError(data.devCode ? t(`Dev code: ${data.devCode}`, `डेव कोड: ${data.devCode}`) : t('Code sent. Enter the 6-digit code below.'));
      } else {
        const next = getNextPath();
        if (next) window.location.assign(next);
        else setUser(data.user);
      }
    } catch {
      setError(t('Network error. Please try again.'));
    } finally {
      setMobileBusy(false);
    }
  }

  if (requireAdmin && (checking || (user?.role !== 'admin' && user?.role !== 'owner'))) {
    return (
      <main className="grid min-h-dvh place-items-center px-4 py-8">
        <AuthCard titleId="staff-access-title">
          <h1 id="staff-access-title" className="font-dela text-2xl leading-tight sm:text-3xl">{user ? t('Staff access required') : t('Staff sign-in')}</h1>
          {checking ? (
            <p role="status" className="mt-4 flex items-center gap-2 text-sm text-(--ink-black)/75"><Loader2 size={16} className="motion-safe:animate-spin" aria-hidden="true" /> {t('Checking staff access…')}</p>
          ) : user ? (
            <div className="mt-2 space-y-4">
              <p className="wrap-anywhere text-sm text-(--ink-black)/75">{t(`You’re signed in as ${user.email}. Sign out to use a staff account.`, `आप ${user.email} से साइन इन हैं। स्टाफ अकाउंट इस्तेमाल करने के लिए साइन आउट करें।`)}</p>
              {error && <AuthError>{error}</AuthError>}
              <Button variant="acid" fullWidth onClick={switchAccount} disabled={submitting} className={submitStyle}><LogOut size={16} aria-hidden="true" />{submitting ? t('Signing out…') : t('Sign out')}</Button>
            </div>
          ) : (
            <>
              <p className="mt-2 text-sm text-(--ink-black)/75">{t('Use your PlayAftr staff account to manage bookings and the café.')}</p>
              <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="mt-5 space-y-4">
                {error && <AuthError>{error}</AuthError>}
                <Input id="staff-email" label={t('Staff email')} labelClassName={fieldLabel} className={fieldClass} type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} validate={validateStaffEmail} error={attempted && validateStaffEmail(email) ? t('Enter your staff email address.') : undefined} disabled={submitting} />
                <Input id="staff-password" label={t('Password')} labelClassName={fieldLabel} className={fieldClass} type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} validate={validatePassword} error={attempted && validatePassword(password) ? t('Enter your password.') : undefined} disabled={submitting} />
                <Link href="/forgot-password?from=staff" className={recoveryLink}>{t('Forgot password?')}</Link>
                <Button type="submit" variant="acid" fullWidth disabled={submitting} className={submitStyle}>{submitting ? t('Signing in…') : t('Sign in')}</Button>
              </form>
            </>
          )}
          <Link href="/" className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold underline decoration-(--ink-black)/35 underline-offset-4 hover:decoration-current">
            <ArrowLeft size={15} aria-hidden="true" /> {t('Back to website')}
          </Link>
        </AuthCard>
      </main>
    );
  }

  if (checking) {
    return (
      <div className={compact ? 'flex w-full justify-center' : 'flex min-h-[60vh] w-full items-center justify-center px-4'}>
        <AuthCard titleId={headingId}>
          <h2 id={headingId} className="font-dela text-2xl leading-tight sm:text-3xl">{t('Sign in')}</h2>
          <p role="status" className="mt-4 flex items-center gap-2 text-sm text-(--ink-black)/75"><Loader2 size={17} className="motion-safe:animate-spin" aria-hidden="true" /> {t('Checking sign-in…')}</p>
        </AuthCard>
      </div>
    );
  }

  if (!user) {
    const passwordError = mode === 'register' ? newPasswordError : validatePassword;
    const googleSignIn = async () => {
      setError('');
      try {
        const res = await fetch('/api/auth/google/status');
        const data = await res.json().catch(() => ({}));
        if (!data.configured) {
          setError(t('Google Sign-In is not configured on this server.'));
          return;
        }
      } catch {
        setError(t('Network error. Please try again.'));
        return;
      }
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/api/auth/google?next=${next}`;
    };
    const mobileDigits = mobilePhone.replace(/\D/g, '');
    const referralReady = mode !== 'register' || noReferral || referralCode.trim().length > 0;

    return (
      <div className={compact ? 'flex w-full justify-center' : 'flex min-h-[60vh] w-full items-center justify-center px-4'}>
        <AuthCard titleId={headingId}>
          <h2 id={headingId} className="font-dela text-2xl leading-tight sm:text-3xl">{mode === 'login' ? t('Sign in') : t('Create an account')}</h2>
          <p className="mt-2 text-sm text-(--ink-black)/75">{showOptions ? t('Choose how you want to continue.') : mode === 'login' ? t('Use your PlayAftr account to reserve a slot.') : t('Enter your details to continue to the booking form.')}</p>

          {mode === 'register' && (
            <div className="mt-5 space-y-2">
              <Input id="user-referral" label={t('Referral code')} name="referralCode" labelClassName={fieldLabel} className={fieldClass} autoComplete="off" placeholder={t('Enter referral code')} value={referralCode} onChange={(event) => { setReferralCode(event.target.value.toUpperCase()); if (event.target.value.trim()) setNoReferral(false); }} disabled={submitting || mobileBusy} />
              <label className="flex cursor-pointer items-start gap-2 text-sm text-(--ink-black)/80">
                <input type="checkbox" checked={noReferral} onChange={(event) => { setNoReferral(event.target.checked); if (event.target.checked) setReferralCode(''); }} disabled={submitting || mobileBusy} className="mt-0.5 size-4 shrink-0 accent-(--ink-black)" />
                <span>{t('Continue without referral code')}</span>
              </label>
            </div>
          )}

          {!showOptions ? (
            <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="mt-5 space-y-4">
              {error && <AuthError>{error}</AuthError>}
              {mode === 'register' && (
                <Input id="user-name" label={t('Name')} name="displayName" labelClassName={fieldLabel} className={fieldClass} autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} validate={(value) => value.trim() ? null : 'Enter your name.'} error={attempted && !name.trim() ? t('Enter your name.') : undefined} disabled={submitting} />
              )}
              <Input id="user-email" label={t('Email')} name="email" labelClassName={fieldLabel} className={fieldClass} type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} validate={validateEmail} error={attempted && validateEmail(email) ? t('Enter a valid email address.') : undefined} disabled={submitting} />
              <Input key={mode} id="user-password" label={t('Password')} name="password" labelClassName={fieldLabel} className={fieldClass} type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required placeholder={mode === 'register' ? t('At least 8 characters') : undefined} value={password} onChange={(event) => setPassword(event.target.value)} validate={passwordError} error={attempted && passwordError(password) ? t(passwordError(password) ?? '') : undefined} disabled={submitting} />
              {mode === 'login' && <Link href="/forgot-password" className={recoveryLink}>{t('Forgot password?')}</Link>}
              <Button type="submit" variant="acid" fullWidth disabled={submitting || !referralReady} className={submitStyle}>
                {submitting && <Loader2 size={17} className="motion-safe:animate-spin" aria-hidden="true" />}
                {mode === 'login' ? (submitting ? t('Signing in…') : t('Sign in')) : (submitting ? t('Creating account…') : t('Create account'))}
              </Button>
              {mode === 'register' && (
                <nav aria-label={t('Account policies')} className="flex flex-wrap gap-x-4 text-sm">
                  <Link href="/terms" className={recoveryLink}>{t('Terms of use')}</Link>
                  <Link href="/privacy" className={recoveryLink}>{t('Privacy policy')}</Link>
                </nav>
              )}
            </form>
          ) : (
            <div id={optionsId} className="mt-5 space-y-4 rounded-lg border border-(--ink-black)/15 p-4">
              {error && <AuthError>{error}</AuthError>}
              <Button type="button" variant="secondary" fullWidth disabled={submitting || !referralReady} className={submitStyle} onClick={() => void googleSignIn()}>
                {t('Continue with Google')}
              </Button>
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-(--ink-black)/50">
                <span className="h-px flex-1 bg-(--ink-black)/15" />
                <span>{t('or use mobile')}</span>
                <span className="h-px flex-1 bg-(--ink-black)/15" />
              </div>
              {mode === 'register' && (
                <Input label={t('Name')} labelClassName={fieldLabel} className={fieldClass} autoComplete="name" value={mobileName} onChange={(e) => setMobileName(e.target.value)} disabled={mobileBusy} />
              )}
              <Input label={t('Mobile number')} labelClassName={fieldLabel} className={fieldClass} type="tel" inputMode="numeric" autoComplete="tel-national" prefix="+91" value={mobileDigits} onChange={(e) => setMobilePhone(e.target.value.replace(/\D/g, '').slice(0, 10))} validate={(v) => /^\d{10}$/.test(v.replace(/\D/g, '')) ? null : t('Enter a 10-digit mobile number.')} disabled={mobileBusy} />
              {otpSent && (
                <Input label={t('6-digit code')} labelClassName={fieldLabel} className={fieldClass} inputMode="numeric" value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))} validate={(v) => /^\d{6}$/.test(v) ? null : t('Enter the 6-digit code.')} disabled={mobileBusy} />
              )}
              {!otpSent ? (
                <Button type="button" variant="primary" fullWidth className={submitStyle} disabled={mobileBusy || !referralReady || !/^\d{10}$/.test(mobileDigits) || (mode === 'register' && !mobileName.trim())} onClick={() => void mobileRequest('request')}>
                  {mobileBusy ? t('Sending…') : t('Send OTP')}
                </Button>
              ) : (
                <Button type="button" variant="primary" fullWidth className={submitStyle} disabled={mobileBusy || !/^\d{6}$/.test(otpCode)} onClick={() => void mobileRequest('verify')}>
                  {mobileBusy ? t('Verifying…') : t('Verify and sign in')}
                </Button>
              )}
            </div>
          )}

          <div className="mt-auto border-t border-(--ink-black)/15 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <FormButton variant="ghost" size="sm" onClick={() => { setMode((current) => current === 'login' ? 'register' : 'login'); setPassword(''); setAttempted(false); setError(''); }} className="px-1! underline decoration-(--ink-black)/35 underline-offset-4">
                {mode === 'login' ? t('New here? Create an account') : t('Already have an account? Sign in')}
              </FormButton>
              <FormButton variant="ghost" size="sm" aria-expanded={showOptions} aria-controls={optionsId} onClick={() => { setShowOptions((current) => !current); setError(''); }} className="px-1! underline decoration-(--ink-black)/35 underline-offset-4">
                {showOptions ? t('Use email instead') : <>{t('Other options')} <ChevronDown size={15} aria-hidden="true" /></>}
              </FormButton>
            </div>
          </div>
        </AuthCard>
      </div>
    );
  }

  return <>{children(user, handleLogout)}</>;
}
