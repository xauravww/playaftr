import { ArrowRight, Gamepad2, Gauge, Glasses, Monitor, Users, Utensils } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import PhotoGallery from '@/components/PhotoGallery';
import LocationSection from '@/components/LocationSection';
import { PublicLink, publicContainer, publicPanel } from '@/components/public/PublicUI';
import { OPENING_HOURS } from '@/lib/place';
import { publicMetadata } from '@/lib/site-seo';

export const metadata = publicMetadata('/about');

const setups = [
  { icon: Monitor, title: 'Gaming PCs', detail: 'RTX 4090 and RTX 4070 Ti rigs with 280Hz and 360Hz displays, mechanical keyboards, and gaming mice.' },
  { icon: Gamepad2, title: 'PS5 pods', detail: 'PlayStation consoles with big screens, sofa seating, and two DualSense controllers.' },
  { icon: Gauge, title: 'Racing cockpit', detail: 'A Fanatec direct-drive wheel, load-cell pedals, and three curved displays.' },
  { icon: Glasses, title: 'VR booth', detail: 'Meta Quest 3 with a padded space to move.' },
  { icon: Users, title: 'Private room', detail: 'Five PCs, a 75-inch TV for replays, and seating for your squad.' },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader path="/about" title="Inside PlayAftr" intro={`A gaming café in Sector 5, Gurgaon. Come for a console session, a race, or a few hours with your squad. Open ${OPENING_HOURS} daily.`} />

      <section className={`${publicContainer} pb-8`} aria-labelledby="inside-heading">
        <div className={`${publicPanel} mb-4 grid items-center gap-4 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto]`}>
          <div>
            <h2 id="inside-heading" className="text-xl font-bold">The room</h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-(--ink-black)/75">PlayAftr is on the first floor of Sarah Tower. The consoles, controllers, and discs are here. Pick a station ahead of time or ask the desk what’s free when you walk in.</p>
          </div>
          <PublicLink href="/book" variant="primary" className="justify-self-start">Book a slot <ArrowRight size={17} aria-hidden="true" /></PublicLink>
        </div>
        <PhotoGallery />
      </section>

      <section className={`${publicContainer} py-8`} aria-labelledby="equipment-heading">
        <h2 id="equipment-heading" className="font-dela text-2xl sm:text-3xl">Ways to play</h2>
        <ul className={`${publicPanel} mt-4 divide-y divide-(--ink-black)/15`}>
          {setups.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="grid items-start gap-1 py-4 px-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4 sm:px-6">
              <h3 className="flex items-center gap-2.5 font-bold"><Icon size={20} aria-hidden="true" /> {title}</h3>
              <p className="text-sm leading-relaxed text-(--ink-black)/75">{detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${publicContainer} py-8`} aria-label="Games and food">
        <div className={`${publicPanel} grid divide-y divide-(--ink-black)/15 sm:grid-cols-2 sm:divide-x sm:divide-y-0`}>
          <div className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold"><Gamepad2 size={20} aria-hidden="true" /> The game shelf</h2>
            <p className="mt-2 text-sm leading-relaxed text-(--ink-black)/75">Browse our PS4 and PS5 discs and check which console a title runs on.</p>
            <PublicLink href="/games" variant="text" className="mt-2">Browse games <ArrowRight size={16} aria-hidden="true" /></PublicLink>
          </div>
          <div className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold"><Utensils size={20} aria-hidden="true" /> Food and drinks</h2>
            <p className="mt-2 text-sm leading-relaxed text-(--ink-black)/75">Burgers, fries, shakes, and cold drinks are served at your seat. See what’s available under Extras when you book.</p>
            <PublicLink href="/book" variant="text" className="mt-2">Book a slot <ArrowRight size={16} aria-hidden="true" /></PublicLink>
          </div>
        </div>
      </section>

      <LocationSection />
    </>
  );
}
