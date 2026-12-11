'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Lock, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { newPasswordError, normalizeEmail } from '@/lib/auth-validation';

export type AuthUser = {
  id: string;
  email: string;
  phone?: string | null;
  name: string;
  role: 'user' | 'admin';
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
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);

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

  if (requireAdmin && (checking || user?.role !== 'admin')) {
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
      <div className="py-12 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#09090B]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`flex items-center justify-center ${compact ? 'py-4' : 'min-h-[70vh] p-4'}`}>
        <div className="w-full max-w-md bg-white border-2 border-[#09090B] rounded-[16px] p-5 sm:p-7 shadow-[6px_6px_0px_0px_#09090B]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge variant="acid">
            <Lock className="w-3.5 h-3.5" />
            <span>{mode === 'login' ? 'LOGIN REQUIRED' : 'CREATE ACCOUNT'}</span>
          </Badge>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border-2 border-[#09090B] bg-[#F8F4E8] font-dela text-[11px] uppercase text-[#09090B] hover:bg-[#D2E823] transition-colors min-h-11"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK</span>
          </Link>
        </div>
        <h3 className="font-dela text-xl sm:text-2xl uppercase text-[#09090B] mb-1">
          {mode === 'login' ? 'SIGN IN TO CONTINUE' : 'REGISTER YOUR ACCOUNT'}
        </h3>
        <p className="font-space text-xs sm:text-sm text-[#09090B]/70 font-bold mb-5">
          Sign in with your email to book a gaming slot.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-[#FF3366]/10 border-2 border-[#09090B] text-xs font-bold text-[#09090B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <Input
              label="Name"
              type="text"
              required
              autoComplete="name"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              validate={(value) => value.trim() ? null : 'Enter your name.'}
            />
          )}

          <Input
            label="Email"
            type="email"
            required
            autoComplete="username"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            validate={validateEmail}
          />

            <Input
              key={mode}
              label="Password"
              type="password"
              required
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              validate={mode === 'register' ? newPasswordError : validatePassword}
            />

            {mode === 'login' && <Link href="/forgot-password" className={recoveryLink}>Forgot password?</Link>}

          <Button type="submit" variant="acid" size="lg" fullWidth disabled={submitting}>
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{mode === 'login' ? 'LOGIN' : 'CREATE ACCOUNT'}</span>
          </Button>
        </form>

        <div className="mt-4 border-t border-[#09090B]/15 pt-3 text-center">
          <Button
            variant="ghost"
            onClick={() => {
              setMode((m) => (m === 'login' ? 'register' : 'login'));
              setPassword('');
              setError('');
            }}
            className="font-(family-name:--font-mono)! text-xs! font-bold normal-case! text-(--ink-black) underline"
          >
            {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Login'}
          </Button>
        </div>
        </div>
      </div>
    );
  }

  return <>{children(user, handleLogout)}</>;
}
