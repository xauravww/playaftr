'use client';

import { Megaphone } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { publicContainer } from '@/components/public/PublicUI';
import { useT } from '@/context/LangContext';

export function SiteAnnouncement() {
  const t = useT();
  const text = useGamingCafe().announcementText.trim();
  if (!text) return null;

  return (
    <aside aria-label={t('Café announcement')} className={publicContainer}>
      <div className="flex items-start gap-2.5 border-b border-(--ink-black)/15 py-3 text-sm text-(--ink-black)/75">
        <Megaphone size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-(--ink-black)" />
        <p className="min-w-0 wrap-anywhere">{t(text)}</p>
      </div>
    </aside>
  );
}
