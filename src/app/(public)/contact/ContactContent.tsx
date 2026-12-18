'use client';

import { ArrowRight, ArrowUpRight, AtSign, Clock, MapPin, MessageCircle } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import MapEmbed from '@/components/MapEmbed';
import { PublicLink, publicContainer, publicPanel } from '@/components/public/PublicUI';
import { GOOGLE_MAPS_URL, OPENING_HOURS, PLACE_ADDRESS } from '@/lib/place';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_DISPLAY, WHATSAPP_URL } from '@/lib/contact';
import { useT } from '@/context/LangContext';

export default function ContactContent() {
  const t = useT();

  return (
    <>
      <PageHeader path="/contact" title={t('Contact and directions')} intro={t('Find us on the first floor of Sarah Tower in Sector 5, Gurgaon. Walk in during open hours or book a station before you come.')} />
      <section className={`${publicContainer} grid items-start gap-5 pb-8 md:grid-cols-2`} aria-label={t('Visit the café')}>
        <div className={publicPanel}>
          <dl className="divide-y divide-(--ink-black)/15 px-5 sm:px-6">
            <div className="flex gap-3 py-4">
              <MapPin size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div><dt className="font-bold">{t('Address')}</dt><dd className="mt-1 text-sm leading-relaxed text-(--ink-black)/75">{t(PLACE_ADDRESS)}</dd></div>
            </div>
            <div className="flex gap-3 py-4">
              <Clock size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div><dt className="font-bold">{t('Opening hours')}</dt><dd className="mt-1 text-sm text-(--ink-black)/75">{t(`${OPENING_HOURS}, every day`, `${t(OPENING_HOURS)}, रोज़ाना`)}</dd></div>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3 border-t border-(--ink-black)/15 p-5 sm:px-6">
            <PublicLink href={GOOGLE_MAPS_URL} variant="primary">{t('Get directions')} <ArrowUpRight size={16} aria-hidden="true" /></PublicLink>
            <PublicLink href="/book">{t('Book a slot')} <ArrowRight size={16} aria-hidden="true" /></PublicLink>
          </div>
        </div>
        <MapEmbed />
      </section>

      <section className={`${publicContainer} pb-10 sm:pb-12`} aria-labelledby="contact-desk-heading">
        <div className={`${publicPanel} p-5 sm:p-6`}>
          <h2 id="contact-desk-heading" className="text-xl font-bold">{t('Talk to the desk')}</h2>
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-(--ink-black)/75">{t('Ask about an existing booking, what’s available, or booking the five-player private room.')}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <PublicLink href={WHATSAPP_URL}><MessageCircle size={17} aria-hidden="true" /> WhatsApp: {WHATSAPP_DISPLAY}</PublicLink>
            <PublicLink href={INSTAGRAM_URL}><AtSign size={17} aria-hidden="true" /> Instagram: {INSTAGRAM_HANDLE}</PublicLink>
          </div>
        </div>
      </section>
    </>
  );
}
