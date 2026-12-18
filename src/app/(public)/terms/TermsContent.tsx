'use client';

import { MessageCircle } from 'lucide-react';
import { LegalDocument, LegalSection } from '@/components/public/LegalDocument';
import { PublicLink } from '@/components/public/PublicUI';
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '@/lib/contact';
import { useT } from '@/context/LangContext';

export default function TermsContent() {
  const t = useT();

  return (
    <LegalDocument
      path="/terms"
      title={t('Terms of use')}
      intro={t('What to know when using the PlayAftr website and booking a gaming session at the café.')}
    >
      <LegalSection title={t('Your account')}>
        <p>{t('Use accurate contact details when creating an account or booking. Keep your password and gaming pass private, and contact the desk if you think someone else is using your account or reservation.')}</p>
      </LegalSection>
      <LegalSection title={t('Reservations and check-in')}>
        <p>{t('Choose a station, date, start time, and duration from the available options. Times are shown in India Standard Time. Keep the booking reference from your confirmation and show your pass or give the reference to staff when you arrive.')}</p>
      </LegalSection>
      <LegalSection title={t('Prices and payment')}>
        <p>{t('Pay at the café when you arrive. The booking summary shows the station charge and any extras or discounts selected in the form. Check the summary before confirming and ask the desk if anything is unclear.')}</p>
      </LegalSection>
      <LegalSection title={t('Changes and cancellations')}>
        <p>{t('If you need to change or cancel your reservation, or if you are running late, contact the desk with your booking reference. Ask the desk about any charges or refunds that apply to the change before proceeding.')}</p>
      </LegalSection>
      <LegalSection title={t('Using the café')}>
        <p>{t('Follow staff instructions, handle equipment with care, and respect other players. Separate rules may apply to game accounts and online services provided by game publishers or console platforms.')}</p>
      </LegalSection>
      <LegalSection title={t('Contact the desk')}>
        <p>{t('For questions about these terms, a reservation, or payment at the café, contact PlayAftr.')}</p>
        <PublicLink href={WHATSAPP_URL} variant="text"><MessageCircle size={17} aria-hidden="true" /> WhatsApp: {WHATSAPP_DISPLAY}</PublicLink>
      </LegalSection>
    </LegalDocument>
  );
}
