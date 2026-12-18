'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search } from 'lucide-react';
import { Button } from './Button';
import { FormButton, FormInput } from './FormControls';
import { pickerPosition } from './picker-position';
import { useT } from '@/context/LangContext';

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  keywords?: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  disabled?: boolean;
  label?: string;
  ariaLabel?: string;
  error?: string;
}

const optionPageSize = 24;

export function CustomSelect({
  value, onChange, options, placeholder = 'Select…', className = '', searchable = false, disabled = false,
  searchPlaceholder = 'Search options', label, ariaLabel, error,
}: CustomSelectProps) {
  const t = useT();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(optionPageSize);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const expanded = open && !disabled;

  useEffect(() => {
    if (!expanded) return;

    const updatePosition = () => {
      if (buttonRef.current) setMenuStyle(pickerPosition(buttonRef.current));
    };
    const closeOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!containerRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
    };
    const focusFrame = requestAnimationFrame(() => {
      const menu = menuRef.current;
      const initial = menu?.querySelector<HTMLElement>(searchable ? 'input' : '[aria-selected="true"]');
      (initial ?? menu?.querySelector<HTMLElement>('[role="option"]') ?? menu)?.focus({ preventScroll: true });
      if (!searchable) initial?.scrollIntoView({ block: 'nearest' });
    });
    document.addEventListener('pointerdown', closeOutside);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', updatePosition);
    viewport?.addEventListener('scroll', updatePosition);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener('pointerdown', closeOutside);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
      viewport?.removeEventListener('resize', updatePosition);
      viewport?.removeEventListener('scroll', updatePosition);
    };
  }, [expanded, searchable]);

  function openMenu() {
    setQuery('');
    setLimit(optionPageSize);
    if (buttonRef.current) setMenuStyle(pickerPosition(buttonRef.current));
    setOpen(true);
  }

  function closeMenu(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus({ preventScroll: true });
  }

  function handleMenuKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
      }
      closeMenu(true);
      return;
    }
    if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      const firstOption = menuRef.current?.querySelector<HTMLButtonElement>('[role="option"]');
      if (filtered.length === 1) firstOption?.click();
      else firstOption?.focus();
      return;
    }
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key) || ((event.key === 'Home' || event.key === 'End') && event.target instanceof HTMLInputElement)) return;
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="option"], [data-picker-more]') ?? []);
    if (!items.length) return;
    event.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 :
      event.key === 'ArrowUp' ? (index <= 0 ? items.length - 1 : index - 1) : (index + 1) % items.length;
    items[next]?.focus();
  }

  const selected = options.find((option) => option.value === value);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = searchable && terms.length ? options.filter((option) => {
    const text = `${option.label} ${option.description ?? ''} ${option.keywords ?? ''}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  }) : options;
  const displayed = searchable ? filtered.slice(0, limit) : filtered;

  function showMore() {
    setLimit((count) => count + optionPageSize);
    requestAnimationFrame(() => menuRef.current?.querySelectorAll<HTMLElement>('[role="option"]')[limit]?.focus());
  }

  return (
    <div ref={containerRef} className={`min-w-0 ${className}`}>
      {label && <label id={`${id}-label`} htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>}
      <Button
        variant="ghost"
        id={id}
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={() => expanded ? closeMenu() : openMenu()}
        onKeyDown={(event) => {
          if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !expanded) {
            event.preventDefault();
            openMenu();
          }
        }}
        className={`min-h-11! w-full min-w-0 justify-between! rounded-lg! bg-(--bg-paper)! px-3! py-2! text-left font-(family-name:--font-space)! text-sm! font-semibold normal-case! tracking-normal! shadow-brutal-xs hover:bg-(--acid-lime)/20! disabled:opacity-55 ${error ? 'border-(--status-danger-border)!' : 'border-(--ink-black)!'}`}
        aria-haspopup="listbox"
        aria-expanded={expanded}
        aria-controls={expanded ? `${id}-options` : undefined}
        aria-labelledby={label ? `${id}-label ${id}-value` : ariaLabel ? `${id}-label ${id}-value` : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        {ariaLabel && !label && <span id={`${id}-label`} className="sr-only">{ariaLabel}</span>}
        <span id={`${id}-value`} className="min-w-0 wrap-anywhere">{selected ? selected.label : t(placeholder)}</span>
        <ChevronDown className={`size-4 shrink-0 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
      </Button>
      {error && <p id={`${id}-error`} className="mt-1 text-xs font-bold text-(--status-danger-ink)">{error}</p>}

      {expanded && createPortal(
        <div ref={menuRef} tabIndex={-1} onKeyDown={handleMenuKeys} style={menuStyle} className="overflow-y-auto overscroll-contain rounded-lg border-2 border-(--ink-black) bg-white shadow-brutal">
          {searchable && <div className="sticky top-0 z-10 border-b border-(--ink-black)/20 bg-white p-2">
            <div className="relative">
              <FormInput type="search" aria-label={t(searchPlaceholder)} placeholder={t(searchPlaceholder)} value={query} onChange={(event) => { setQuery(event.target.value); setLimit(optionPageSize); }} className="pl-9! focus-visible:outline-2 focus-visible:outline-offset-1 [&::-webkit-search-cancel-button]:hidden" />
              <Search size={15} className="pointer-events-none absolute left-3 top-3.5 text-(--ink-black)/70" aria-hidden="true" />
            </div>
          </div>}
          <div id={`${id}-options`} role="listbox" aria-label={label ?? ariaLabel ?? t('Options')}>
            {displayed.map((option) => (
              <Button
                key={option.value}
                variant="ghost"
                role="option"
                tabIndex={-1}
                aria-selected={option.value === value}
                onClick={() => { closeMenu(true); onChange(option.value); }}
                fullWidth
                className={`min-h-11 justify-between! rounded-none! border-0! px-3! text-left font-(family-name:--font-space)! text-sm! font-semibold normal-case! tracking-normal! focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ink-black) ${option.value === value ? 'bg-(--acid-lime)!' : ''}`}
              >
                <span className="min-w-0 wrap-anywhere">{option.label}{option.description && <span className="block text-xs font-medium text-(--ink-black)/75">{option.description}</span>}</span>
                {option.value === value && <Check size={16} className="shrink-0" aria-hidden="true" />}
              </Button>
            ))}
          </div>
          {displayed.length < filtered.length && <div className="flex items-center justify-between gap-2 border-t border-(--ink-black)/15 px-3 py-1.5">
            <span role="status" className="text-xs text-(--ink-black)/75">{t(`${displayed.length} of ${filtered.length} results`, `${filtered.length} में से ${displayed.length} नतीजे`)}</span>
            <FormButton variant="ghost" size="sm" data-picker-more onClick={showMore} className="px-2!">{t('Show more')}</FormButton>
          </div>}
          {!filtered.length && <p role="status" className="px-3 py-3 text-sm text-(--ink-black)/75">{t('No options found.')}</p>}
        </div>, document.body,
      )}
    </div>
  );
}
