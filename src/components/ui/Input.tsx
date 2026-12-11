'use client';

import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', id, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="font-dela text-xs uppercase text-[#09090B] block mb-1.5">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-[2px_2px_0px_0px_#09090B] focus:outline-none focus:bg-[#F8F4E8] min-h-[44px] ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-[11px] font-bold text-[#FF3366]">{error}</p>
      )}
    </div>
  );
}
