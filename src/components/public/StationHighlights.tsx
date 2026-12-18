'use client';

import { ArrowRight, Gamepad2, Gauge, Monitor } from 'lucide-react';
import { PublicLink, publicContainer, publicPanel } from './PublicUI';
import { useT } from '@/context/LangContext';

const setups = [
  { icon: Monitor, title: 'Gaming PCs', detail: 'RTX 4090 and RTX 4070 Ti rigs with high-refresh displays.' },
  { icon: Gamepad2, title: 'PS5 pods', detail: 'PS4 and PS5 discs, big screens, and two DualSense controllers.' },
  { icon: Gauge, title: 'Racing cockpit', detail: 'A direct-drive wheel, pedals, and a three-screen setup.' },
];

export function StationHighlights() {
  const t = useT();

  return (
    <section id="stations" className={`${publicContainer} scroll-mt-24 py-8`} aria-labelledby="setups-heading">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="setups-heading" className="font-dela text-2xl sm:text-3xl">{t('Pick your setup')}</h2>
          <p className="mt-1 text-sm text-(--ink-black)/75">{t('Choose a station by the hour.')}</p>
        </div>
        <PublicLink href="/about" variant="text">{t('See all setups')} <ArrowRight size={16} aria-hidden="true" /></PublicLink>
      </div>
      <ul className={`${publicPanel} grid divide-y divide-(--ink-black)/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0`}>
        {setups.map(({ icon: Icon, title, detail }) => (
          <li key={title} className="flex min-w-0 items-start gap-3 p-4 sm:p-5">
            <Icon size={21} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div><h3 className="font-bold">{t(title)}</h3><p className="mt-1 text-sm leading-relaxed text-(--ink-black)/75">{t(detail)}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
