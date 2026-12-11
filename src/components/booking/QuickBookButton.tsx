'use client';

import { ArrowRight } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { FormButton } from '@/components/ui/FormControls';

export function QuickBookButton({ className = '' }: { className?: string }) {
  const { setIsBookingModalOpen } = useGamingCafe();
  return <FormButton onClick={() => setIsBookingModalOpen(true)} className={className}>Book a slot <ArrowRight size={17} aria-hidden="true" /></FormButton>;
}
