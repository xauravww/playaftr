'use client';

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md bg-[#F8F4E8] border-2 border-[#09090B] shadow-[8px_8px_0px_0px_#09090B] p-6"
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#09090B] shrink-0" />
            <h3 className="font-bold text-lg text-[#09090B]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 border-2 border-[#09090B] bg-white hover:bg-[#D2E823] transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#09090B]/80 mb-6">{message}</p>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 border-2 border-[#09090B] bg-white text-sm font-bold text-[#09090B] hover:bg-[#09090B]/5 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] px-4 py-2 border-2 border-[#09090B] bg-[#D2E823] text-sm font-bold text-[#09090B] shadow-[2px_2px_0px_0px_#09090B] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
