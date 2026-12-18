'use client';

import { ArrowRight } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { FormButton } from '@/components/ui/FormControls';
import { useT } from '@/context/LangContext';

export function QuickBookButton({ className = '' }: { className?: string }) {
  const t = useT();
  const { setIsBookingModalOpen } = useGamingCafe();
  return <FormButton onClick={() => setIsBookingModalOpen(true)} className={className}>{t('Book a slot')} <ArrowRight size={17} aria-hidden="true" /></FormButton>;
}
