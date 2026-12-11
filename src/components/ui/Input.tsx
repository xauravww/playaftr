'use client';

import React, { useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string;
  labelClassName?: string;
  error?: string;
  prefix?: string;
  allowClear?: boolean;
  onClear?: () => void;
  validate?: (value: string) => string | null | undefined;
}

export function Input({
  label,
  labelClassName = 'font-dela text-xs uppercase text-(--ink-black) block mb-1.5',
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
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: InputProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const displayError = error || liveError;
  const errorId = `${fieldId}-error`;
  const hasValue = value !== undefined && value !== null && String(value).length > 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (validate) {
      setLiveError(validate(e.target.value) || null);
    }
    onChange?.(e);
  };

  const handleClear = () => {
    inputRef.current?.focus();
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
        <label htmlFor={fieldId} className={labelClassName}>
          {label}
        </label>
      )}
      <div className="relative flex items-stretch">
        {prefix && (
          <span className="inline-flex items-center px-3 bg-[#F8F4E8] border-2 border-r-0 border-[#09090B] rounded-l-[8px] font-mono-code text-xs font-bold text-[#09090B] shadow-[2px_2px_0px_0px_#09090B] select-none">
            {prefix}
          </span>
        )}
        <div className="relative min-w-0 flex-1">
          <input
            ref={inputRef}
            id={fieldId}
            value={value}
            onChange={handleChange}
            disabled={disabled}
            aria-invalid={displayError ? true : invalid}
            aria-describedby={[describedBy, displayError ? errorId : undefined].filter(Boolean).join(' ') || undefined}
            className={`w-full bg-white border-2 ${
              displayError ? 'border-(--status-danger-border)' : 'border-(--ink-black)'
            } ${prefix ? 'rounded-r-[8px] rounded-l-none' : 'rounded-[8px]'} p-2.5 ${
              allowClear && hasValue && !disabled ? 'pr-11' : ''
            } font-mono-code text-xs font-bold text-[#09090B] shadow-[2px_2px_0px_0px_#09090B] focus:outline-none focus:bg-[#F8F4E8] min-h-[44px] ${className}`}
            {...props}
          />
          {allowClear && hasValue && !disabled && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="absolute top-1/2 right-0 -translate-y-1/2 min-h-11! w-11 rounded-lg! border-transparent! p-0! text-(--ink-black)/70 hover:text-(--ink-black)!"
              aria-label={`Clear ${label ?? props['aria-label'] ?? 'input'}`}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
      {displayError && (
        <p id={errorId} aria-live="polite" className="mt-1 text-xs font-bold text-(--status-danger-ink)">{displayError}</p>
      )}
    </div>
  );
}
