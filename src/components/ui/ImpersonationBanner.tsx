'use client';

import { useEffect, useState } from 'react';
import { LogOut, ShieldAlert } from 'lucide-react';
import { useT } from '@/context/LangContext';

type ImpersonationState = {
  user: { id: string; name: string; email: string } | null;
  impersonating: { id: string; name: string; email: string } | null;
};

export function ImpersonationBanner() {
  const t = useT();
  const [state, setState] = useState<ImpersonationState | null>(null);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.impersonating && data?.user) {
          setState({ user: data.user, impersonating: data.impersonating });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!state?.impersonating || !state?.user) return null;

  async function exitImpersonation() {
    setExiting(true);
    try {
      const res = await fetch('/api/admin/impersonate', { method: 'DELETE' });
      if (res.ok) {
        window.location.href = '/admin';
        return;
      }
    } finally {
      setExiting(false);
    }
  }

  return (
    <div
      role="region"
      aria-label={t('Impersonation session', 'इम्पर्सनेशन सेशन')}
      className="sticky top-0 z-50 border-b-2 border-(--ink-black) bg-(--acid-lime) px-4 py-2 text-(--ink-black)"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2 font-bold">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>
            {t(`Impersonating ${state.user.name} (${state.user.email})`, `${state.user.name} (${state.user.email}) के रूप में`) }
          </span>
          <span className="hidden font-normal text-(--ink-black)/75 sm:inline">
            {t(`· Signed in as owner ${state.impersonating.name}`, `· ओनर ${state.impersonating.name} के रूप में साइन इन`)}
          </span>
        </div>
        <button
          type="button"
          disabled={exiting}
          onClick={() => void exitImpersonation()}
          className="inline-flex items-center gap-1.5 rounded-md border-2 border-(--ink-black) bg-white px-3 py-1 text-xs font-bold hover:bg-(--bg-paper) disabled:opacity-60"
        >
          <LogOut size={14} aria-hidden="true" />
          {exiting ? t('Exiting…', 'बाहर निकल रहे हैं…') : t('Exit impersonation', 'इम्पर्सनेशन से बाहर निकलें')}
        </button>
      </div>
    </div>
  );
}
