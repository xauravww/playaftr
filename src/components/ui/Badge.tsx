'use client';

import React from 'react';

type BadgeVariant = 'acid' | 'dark' | 'paper' | 'outline';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

const badgeClasses: Record<BadgeVariant, string> = {
  acid: 'bg-[#D2E823] text-[#09090B] border-2 border-[#09090B]',
  dark: 'bg-[#09090B] text-[#D2E823] border-2 border-[#09090B]',
  paper: 'bg-[#F8F4E8] text-[#09090B] border-2 border-[#09090B]',
  outline: 'bg-transparent text-[#09090B] border-2 border-[#09090B]',
};

export function Badge({ variant = 'acid', className = '', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-dela uppercase shadow-[2px_2px_0px_0px_#09090B] ${badgeClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
