'use client';

import { useId, useRef, type ComponentPropsWithoutRef } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

type TextareaProps = Omit<ComponentPropsWithoutRef<'textarea'>, 'value' | 'onChange'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

export function Textarea({ id, label, value, onChange, error, disabled, className = '', 'aria-describedby': describedBy, ...props }: TextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  return (
    <div className="min-w-0">
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className="relative">
        <textarea
          ref={fieldRef}
          id={fieldId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={[describedBy, error ? errorId : undefined].filter(Boolean).join(' ') || undefined}
          className={`block min-h-24 w-full resize-y rounded-lg border-2 bg-white p-2.5 text-base shadow-brutal-xs focus:bg-(--bg-paper) ${error ? 'border-(--status-danger-border)' : 'border-(--ink-black)'} ${value && !disabled ? 'pr-11' : ''} ${className}`}
          {...props}
        />
        {value && !disabled && <Button variant="ghost" size="sm" aria-label={`Clear ${label}`} className="absolute top-0 right-0 min-h-11! w-11 border-transparent! p-0!" onClick={() => { fieldRef.current?.focus(); onChange(''); }}><X size={16} aria-hidden="true" /></Button>}
      </div>
      {error && <p id={errorId} className="mt-1 text-xs font-bold text-(--status-danger-ink)" aria-live="polite">{error}</p>}
    </div>
  );
}
