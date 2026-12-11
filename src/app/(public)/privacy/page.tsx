import { MessageCircle } from 'lucide-react';
import { LegalDocument, LegalSection } from '@/components/public/LegalDocument';
import { PublicLink } from '@/components/public/PublicUI';
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '@/lib/contact';
import { PLACE_NAME } from '@/lib/place';
import { publicMetadata } from '@/lib/site-seo';

export const metadata = publicMetadata('/privacy');

export default function PrivacyPage() {
  return (
    <LegalDocument path="/privacy" title="Privacy policy" intro={`How the PlayAftr website uses information when you browse, create an account, or book a slot at ${PLACE_NAME}.`}>
      <LegalSection title="Information you provide">
        <p>When you create an account, we collect your name and email address. Your password is stored as a salted hash. When you book, we record the player’s name, mobile number, email address, and reservation details such as the station, date, time, and duration.</p>
      </LegalSection>
      <LegalSection title="How we use it">
        <p>We use this information to manage your account, prevent overlapping reservations, check you in at the café, and respond to booking questions. We use your email address to send account messages such as welcome emails, booking confirmations, and password reset links.</p>
        <p>Payment is made at the café. The booking website does not ask for payment card details.</p>
      </LegalSection>
      <LegalSection title="Sign-in cookies and password reset">
        <p>The website uses a session cookie to keep you signed in. Signing out clears that cookie in your browser. Password reset links expire after 30 minutes and work only once. Updating your password ends older sign-in sessions.</p>
      </LegalSection>
      <LegalSection title="Services and external links">
        <p>Hosting, database, and email services help run the website and deliver account messages. The Google Maps embed and links to Google Maps, WhatsApp, and Instagram are provided by those companies. They handle information you share with them under their own privacy policies.</p>
      </LegalSection>
      <LegalSection title="Questions about your information">
        <p>Contact the desk to ask what information we hold about you or to request a correction or deletion. We may ask for details that let us identify your account or reservation.</p>
        <PublicLink href={WHATSAPP_URL} variant="text"><MessageCircle size={17} aria-hidden="true" /> WhatsApp: {WHATSAPP_DISPLAY}</PublicLink>
      </LegalSection>
    </LegalDocument>
  );
}
