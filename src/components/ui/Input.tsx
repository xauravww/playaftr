'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string;
  error?: string;
  prefix?: string;
  allowClear?: boolean;
  onClear?: () => void;
  validate?: (value: string) => string | null | undefined;
}

export function Input({
  label,
  error,
  prefix,
  allowClear = true,
  onClear,
  validate,
  className = '',
  id,
  value,
  onChange,
  disabled,
  ...props
}: InputProps) {
  const [liveError, setLiveError] = useState<string | null>(null);
  const displayError = error || liveError;
  const hasValue = value !== undefined && value !== null && String(value).length > 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (validate) {
      setLiveError(validate(e.target.value) || null);
    }
    onChange?.(e);
  };

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChange) {
      const syntheticEvent = {
        target: { value: '' },
        currentTarget: { value: '' },
      } as React.ChangeEvent<HTMLInputElement>;
      onChange(syntheticEvent);
    }
    if (validate) {
      setLiveError(validate('') || null);
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="font-dela text-xs uppercase text-[#09090B] block mb-1.5">
          {label}
        </label>
      )}
      <div className="relative flex items-stretch">
        {prefix && (
          <span className="inline-flex items-center px-3 bg-[#F8F4E8] border-2 border-r-0 border-[#09090B] rounded-l-[8px] font-mono-code text-xs font-bold text-[#09090B] shadow-[2px_2px_0px_0px_#09090B] select-none">
            {prefix}
          </span>
        )}
        <div className="relative flex-1">
          <input
            id={id}
            value={value}
            onChange={handleChange}
            disabled={disabled}
            className={`w-full bg-[#FFFFFF] border-2 ${
              displayError ? 'border-[#FF3366]' : 'border-[#09090B]'
            } ${prefix ? 'rounded-r-[8px] rounded-l-none' : 'rounded-[8px]'} p-2.5 ${
              allowClear && hasValue && !disabled ? 'pr-9' : ''
            } font-mono-code text-xs font-bold text-[#09090B] shadow-[2px_2px_0px_0px_#09090B] focus:outline-none focus:bg-[#F8F4E8] min-h-[44px] ${className}`}
            {...props}
          />
          {allowClear && hasValue && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-[#09090B]/10 text-[#09090B]/60 hover:text-[#09090B] transition-colors"
              aria-label="Clear input"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
      {displayError && (
        <p className="mt-1 text-[11px] font-bold text-[#FF3366]">{displayError}</p>
      )}
    </div>
  );
}
