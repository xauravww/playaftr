import Link from 'next/link';
import { AtSign, MessageCircle } from 'lucide-react';
import { INSTAGRAM_URL, WHATSAPP_URL } from '@/lib/contact';
import { OPENING_HOURS, PLACE_ADDRESS } from '@/lib/place';
import { publicPages } from '@/lib/site-seo';
import { publicContainer } from '@/components/public/PublicUI';

const groups = [
  { label: 'Explore', paths: ['/book', '/games', '/about', '/contact'] },
  { label: 'Legal', paths: ['/privacy', '/terms'] },
] as const;

export default function Footer() {
  return (
    <footer className="bg-(--ink-black) text-(--bg-paper) [--admin-focus:var(--acid-lime)]">
      <div className={`${publicContainer} grid gap-x-10 gap-y-6 py-8 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:py-10`}>
        <div>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-md bg-(--acid-lime) font-dela text-base text-(--ink-black)">P</span>
            <span className="font-dela text-base">PLAYAFTR</span>
          </Link>
          <address className="mt-2 max-w-sm text-sm leading-relaxed text-(--bg-paper)/75 not-italic">{PLACE_ADDRESS}</address>
          <p className="mt-1 text-sm text-(--bg-paper)/75">Open {OPENING_HOURS} daily</p>
          <div className="mt-2 flex flex-wrap gap-x-4 text-sm font-semibold">
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded hover:text-(--acid-lime)"><MessageCircle size={16} aria-hidden="true" /> WhatsApp</a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded hover:text-(--acid-lime)"><AtSign size={16} aria-hidden="true" /> Instagram</a>
          </div>
        </div>

        <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-4">
          {groups.map(({ label, paths }) => (
            <div key={label}>
              <p className="mb-1 text-sm font-bold">{label}</p>
              <ul className="text-sm text-(--bg-paper)/75">
                {paths.map((path) => <li key={path}><Link href={path} className="inline-flex min-h-11 items-center rounded hover:text-(--acid-lime)">{publicPages[path].label}</Link></li>)}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
