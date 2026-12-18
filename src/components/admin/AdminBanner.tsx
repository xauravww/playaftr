'use client';

import { useState, type FormEvent } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Textarea } from '@/components/ui/Textarea';
import { ActionButton, EmptyState, Feedback, SectionHeader, panelClass } from './admin-ui';
import { errorMessage } from './admin-request';
import type { AdminCafe } from './useAdminCafe';
import { useT } from '@/context/LangContext';

export function AdminBanner({ cafe }: { cafe: AdminCafe }) {
  const t = useT();
  const { announcementText } = useGamingCafe();
  const text = cafe.data?.settings.announcementText;

  return (
    <div className="space-y-6">
      <SectionHeader title={t('Website banner')} description={t('Publish a short announcement at the top of the homepage.')} />
      {cafe.loading ? <div role="status" className={`${panelClass} p-5`}>{t('Loading the banner…')}</div> : cafe.error ? (
        <div className={panelClass}><EmptyState title={t('Banner couldn’t load')} action={<ActionButton variant="secondary" onClick={cafe.reload}>{t('Try again')}</ActionButton>}>{cafe.error}</EmptyState></div>
      ) : <BannerEditor published={typeof text === 'string' ? text : announcementText} publish={cafe.publishBanner} />}
    </div>
  );
}

function BannerEditor({ published, publish }: { published: string; publish: (text: string) => Promise<void> }) {
  const t = useT();
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);
  const value = draft ?? published;
  const next = value.trim().replace(/\s+/g, ' ');
  const hasChanges = next !== published;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!hasChanges || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      await publish(next);
      setDraft(null);
      setFeedback({ text: next ? t('Banner published.') : t('Banner cleared.') });
    } catch (error) {
      setFeedback({ text: errorMessage(error, t('Couldn’t publish the banner. Try again.')), error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={`${panelClass} max-w-3xl space-y-4 p-4 sm:p-5`} onSubmit={submit} aria-busy={saving}>
      <Textarea label={t('Announcement text')} value={value} onChange={(text) => { setDraft(text); setFeedback(null); }} rows={3} disabled={saving} />
      <div className="space-y-1.5">
        <h2 className="text-sm font-semibold">{t('Preview')}</h2>
        <p className="rounded-lg bg-(--ink-black) px-3 py-3 wrap-anywhere text-sm font-semibold text-(--bg-paper)">{next || t('No announcement text')}</p>
      </div>
      {feedback && <Feedback error={feedback.error}>{feedback.text}</Feedback>}
      <div className="flex flex-wrap gap-2.5 border-t border-(--ink-black)/15 pt-4">
        <ActionButton type="submit" disabled={!hasChanges || saving}>{saving ? t('Publishing…') : t('Publish banner')}</ActionButton>
        {hasChanges && <ActionButton variant="secondary" disabled={saving} onClick={() => { setDraft(null); setFeedback(null); }}>{t('Discard changes')}</ActionButton>}
      </div>
    </form>
  );
}
