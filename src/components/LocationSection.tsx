'use client';

import { ArrowRight, ArrowUpRight, Clock, MapPin } from 'lucide-react';
import { GOOGLE_MAPS_URL, OPENING_HOURS, PLACE_ADDRESS } from '@/lib/place';
import { PublicLink, publicContainer, publicPanel } from '@/components/public/PublicUI';
import { useT } from '@/context/LangContext';

export default function LocationSection() {
  const t = useT();

  return (
    <section id="location" className={`${publicContainer} scroll-mt-24 py-8 sm:py-10`} aria-labelledby="location-heading">
      <h2 id="location-heading" className="font-dela text-2xl sm:text-3xl">{t('Location and hours')}</h2>
      <div className={`${publicPanel} mt-4 grid divide-y divide-(--ink-black)/15 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:divide-x md:divide-y-0`}>
        <dl className="grid min-w-0 gap-5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <MapPin size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div><dt className="font-bold">{t('Address')}</dt><dd className="mt-1 text-sm leading-relaxed text-(--ink-black)/75">{t(PLACE_ADDRESS)}</dd></div>
          </div>
          <div className="flex items-start gap-3">
            <Clock size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div><dt className="font-bold">{t('Opening hours')}</dt><dd className="mt-1 text-sm text-(--ink-black)/75">{t(`${OPENING_HOURS}, every day`, `${t(OPENING_HOURS)}, रोज़ाना`)}</dd></div>
          </div>
        </dl>
        <div className="flex min-w-0 flex-col items-start justify-center p-5 sm:p-6">
          <h3 className="text-lg font-bold">{t('Planning a visit?')}</h3>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-(--ink-black)/75">{t('The café is on the first floor of Sarah Tower, near Mata Chintpurni Mandir.')}</p>
          <div className="mt-4 flex flex-wrap gap-2 sm:gap-3">
            <PublicLink href={GOOGLE_MAPS_URL} variant="primary">{t('Get directions')} <ArrowUpRight size={16} aria-hidden="true" /></PublicLink>
            <PublicLink href="/contact" variant="text">{t('Contact the desk')} <ArrowRight size={16} aria-hidden="true" /></PublicLink>
          </div>
        </div>
      </div>
    </section>
  );
}
