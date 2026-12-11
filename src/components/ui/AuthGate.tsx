'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Lock, LogOut } from 'lucide-react';

export type AuthUser = {
  id: string;
  email: string;
  phone?: string | null;
  name: string;
  role: 'user' | 'admin';
};

interface AuthGateProps {
  requireAdmin?: boolean;
  children: (user: AuthUser, logout: () => Promise<void>) => React.ReactNode;
}

export function AuthGate({ requireAdmin = false, children }: AuthGateProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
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

  if (checking) {
    return (
      <div className="py-12 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#09090B]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border-2 border-[#09090B] rounded-[16px] p-5 sm:p-7 shadow-[6px_6px_0px_0px_#09090B]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D2E823] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase">
            <Lock className="w-3.5 h-3.5" />
            <span>{mode === 'login' ? 'LOGIN REQUIRED' : 'CREATE ACCOUNT'}</span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border-2 border-[#09090B] bg-[#F8F4E8] font-dela text-[11px] uppercase text-[#09090B] hover:bg-[#D2E823] transition-colors min-h-[36px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK</span>
          </Link>
        </div>
        <h3 className="font-dela text-xl sm:text-2xl uppercase text-[#09090B] mb-1">
          {mode === 'login' ? 'SIGN IN TO CONTINUE' : 'REGISTER YOUR ACCOUNT'}
        </h3>
        <p className="font-space text-xs sm:text-sm text-[#09090B]/70 font-bold mb-5">
          {requireAdmin
            ? 'Admin credentials are required to access this panel.'
            : 'Sign in with your email to book a gaming slot.'}
        </p>

        {error && (
          <div className="mb-4 p-3 bg-[#FF3366]/10 border-2 border-[#09090B] text-xs font-bold text-[#09090B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div>
              <label className="font-dela text-xs uppercase text-[#09090B] block mb-1">Name</label>
              <input
                type="text"
                required
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] min-h-[44px]"
              />
            </div>
          )}

          <div>
            <label className="font-dela text-xs uppercase text-[#09090B] block mb-1">Email</label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] min-h-[44px]"
            />
          </div>

          <div>
            <label className="font-dela text-xs uppercase text-[#09090B] block mb-1">Password</label>
            <input
              type="password"
              required
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] min-h-[44px]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-brutal-acid py-3 text-sm rounded-[10px] shadow-brutal min-h-[48px] flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{mode === 'login' ? 'LOGIN' : 'CREATE ACCOUNT'}</span>
          </button>
        </form>

        {!requireAdmin && (
          <div className="mt-4 pt-3 border-t border-[#09090B]/15 text-center">
            <button
              type="button"
              onClick={() => {
                setMode((m) => (m === 'login' ? 'register' : 'login'));
                setError('');
              }}
              className="font-mono-code text-xs font-bold text-[#09090B] underline hover:text-[#09090B]/70"
            >
              {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Login'}
            </button>
          </div>
        )}
        </div>
      </div>
    );
  }

  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border-2 border-[#09090B] rounded-[16px] p-6 shadow-[6px_6px_0px_0px_#09090B] text-center space-y-4">
        <h3 className="font-dela text-xl uppercase text-[#09090B]">ACCESS DENIED</h3>
        <p className="font-space text-sm text-[#09090B]/70 font-bold">
          Signed in as {user.name} ({user.email}). Admin role is required.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 border-2 border-[#09090B] bg-[#D2E823] font-dela text-xs uppercase rounded-[8px] min-h-[44px]"
        >
          <LogOut className="w-4 h-4" />
          <span>LOGOUT</span>
        </button>
        </div>
      </div>
    );
  }

  return <>{children(user, handleLogout)}</>;
}
