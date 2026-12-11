'use client';

import React from 'react';

type ButtonVariant = 'acid' | 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  acid: 'bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] shadow-[3px_3px_0px_0px_#09090B] hover:bg-[#c5db1c]',
  primary: 'bg-[#09090B] text-[#F8F4E8] border-2 border-[#09090B] shadow-[3px_3px_0px_0px_#D2E823] hover:bg-[#18181B]',
  secondary: 'bg-[#F8F4E8] text-[#09090B] border-2 border-[#09090B] shadow-[2px_2px_0px_0px_#09090B] hover:bg-[#D2E823]',
  danger: 'bg-[#FF3366] text-[#FFFFFF] border-2 border-[#09090B] shadow-[2px_2px_0px_0px_#09090B] hover:opacity-90',
  ghost: 'bg-transparent text-[#09090B] border-2 border-transparent hover:border-[#09090B] hover:bg-[#D2E823]/20',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs min-h-[40px]',
  md: 'px-4 py-2.5 text-xs sm:text-sm min-h-[44px]',
  lg: 'px-5 py-3.5 text-sm min-h-[48px]',
};

export function Button({
  variant = 'acid',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] font-dela uppercase tracking-tight transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
