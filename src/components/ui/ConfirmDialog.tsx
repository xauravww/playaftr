'use client';

import { useEffect, useId, useRef } from 'react';
import { Button } from './Button';
import { useT } from '@/context/LangContext';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', destructive = false, onConfirm, onCancel,
}: ConfirmDialogProps) {
  const t = useT();
  const id = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cancelRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/55 p-4" onClick={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-message`}
        className="w-full max-w-md rounded-xl border-2 border-(--ink-black) bg-white p-5 shadow-brutal-lg sm:p-6"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onCancel();
          } else if (event.key === 'Tab') {
            if (event.shiftKey && document.activeElement === cancelRef.current) {
              event.preventDefault();
              confirmRef.current?.focus();
            } else if (!event.shiftKey && document.activeElement === confirmRef.current) {
              event.preventDefault();
              cancelRef.current?.focus();
            }
          }
        }}
      >
        <h2 id={`${id}-title`} className="font-dela text-xl tracking-tight">{title}</h2>
        <p id={`${id}-message`} className="mt-2 wrap-anywhere text-sm text-(--ink-black)/80">{message}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2.5">
          <Button ref={cancelRef} variant="secondary" onClick={onCancel} className="font-(family-name:--font-space)! font-bold normal-case!">{t(cancelLabel)}</Button>
          <Button ref={confirmRef} variant={destructive ? 'danger' : 'acid'} onClick={onConfirm} className="font-(family-name:--font-space)! font-bold text-(--ink-black)! normal-case!">{t(confirmLabel)}</Button>
        </div>
      </div>
    </div>
  );
}
