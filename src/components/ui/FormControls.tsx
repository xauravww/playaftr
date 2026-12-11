'use client';

import type { ComponentProps, ReactNode } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';

export const formPanelClass = 'min-w-0 rounded-xl border border-(--ink-black)/20 bg-white';

export function FormButton({ className = '', ...props }: ComponentProps<typeof Button>) {
  return <Button className={`min-h-11! min-w-11 font-(family-name:--font-space)! font-bold normal-case! tracking-normal! motion-reduce:transition-none ${className}`} {...props} />;
}

export function FormInput(props: ComponentProps<typeof Input>) {
  return <Input {...props} labelClassName="block mb-1.5 text-sm font-semibold" className={`font-(family-name:--font-space)! text-base! font-medium! ${props.className ?? ''}`} />;
}

export function FormFeedback({ error, children }: { error?: boolean; children: ReactNode }) {
  const Icon = error ? CircleAlert : Check;
  return (
    <div role={error ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold ${error ? 'border-(--status-danger-border) bg-(--status-danger-bg) text-(--status-danger-ink)' : 'border-(--status-ready-border) bg-(--status-ready-bg) text-(--status-ready-ink)'}`}>
      <Icon size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </div>
  );
}
