'use client';

import Image from 'next/image';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { cafePhotos } from '@/lib/media';
import { OPENING_HOURS } from '@/lib/place';
import { QuickBookButton } from '@/components/booking/QuickBookButton';
import { PublicLink, publicContainer } from '@/components/public/PublicUI';
import { useT } from '@/context/LangContext';

export default function HeroSection() {
  const photo = cafePhotos[0];
  const t = useT();

  return (
    <section className={`${publicContainer} pt-6 sm:pt-10`} aria-labelledby="home-heading">
      <div className="grid overflow-hidden rounded-2xl border-2 border-(--ink-black) bg-white shadow-brutal md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col items-start justify-center px-5 py-8 sm:p-10 lg:px-12 lg:py-14">
          <h1 id="home-heading" className="font-dela text-[clamp(1.85rem,4.15vw,3.85rem)] leading-[1.14]">
            <span className="block">{t('Gaming café')}</span> <span className="block">{t('in Gurgaon')}</span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-(--ink-black)/75 lg:text-lg">{t('Book a gaming PC, PS5 pod, or racing simulator in Sector 5. Play solo, bring friends, or walk in and ask what’s free.')}</p>
          <div className="mt-6 flex w-full flex-wrap gap-3 sm:w-auto">
            <QuickBookButton className="px-4!" />
            <PublicLink href="/games">{t('Browse games')} <ArrowRight size={16} aria-hidden="true" /></PublicLink>
          </div>
        </div>
        <div className="relative aspect-[16/10] min-w-0 bg-(--ink-black) md:aspect-auto md:border-l-2 md:border-(--ink-black)">
          <Image src={photo.src} alt={t(photo.alt)} fill loading="eager" fetchPriority="high" sizes="(min-width: 1280px) 576px, (min-width: 768px) 48vw, 100vw" className="object-cover object-center" />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2 border-b border-(--ink-black)/15 pb-4 text-sm font-semibold">
        <PublicLink href="/contact" variant="text" className="justify-start! no-underline hover:underline"><MapPin className="shrink-0" size={17} aria-hidden="true" /> {t('Sarah Tower, Sector 5')}</PublicLink>
        <p className="flex min-h-11 items-center gap-2 text-(--ink-black)/75"><Clock className="shrink-0" size={17} aria-hidden="true" /> {t(`Open ${OPENING_HOURS} daily`, `रोज़ाना ${OPENING_HOURS} खुला`)}</p>
      </div>
    </section>
  );
}
