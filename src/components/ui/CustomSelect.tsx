'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  searchable?: boolean;
  disabled?: boolean;
  label?: string;
  ariaLabel?: string;
  error?: string;
}

function positionMenu(trigger: HTMLButtonElement): CSSProperties {
  const rect = trigger.getBoundingClientRect();
  const above = rect.top - 12;
  const below = window.innerHeight - rect.bottom - 12;
  const opensUp = below < 240 && above > below;
  const width = Math.min(window.innerWidth - 16, Math.max(rect.width, 176));
  return {
    position: 'fixed',
    ...(opensUp ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
    left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)),
    width,
    maxHeight: Math.max(44, Math.min(264, opensUp ? above : below)),
    zIndex: 9999,
  };
}

export function CustomSelect({
  value, onChange, options, placeholder = 'Select…', className = '', searchable = false, disabled = false,
  label, ariaLabel, error,
}: CustomSelectProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const expanded = open && !disabled;

  useEffect(() => {
    if (!expanded) return;

    const updatePosition = () => {
      if (buttonRef.current) setMenuStyle(positionMenu(buttonRef.current));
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
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener('pointerdown', closeOutside);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [expanded, searchable]);

  function openMenu() {
    setQuery('');
    if (buttonRef.current) setMenuStyle(positionMenu(buttonRef.current));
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
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key) || ((event.key === 'Home' || event.key === 'End') && event.target instanceof HTMLInputElement)) return;
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
    if (!items.length) return;
    event.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 :
      event.key === 'ArrowUp' ? (index <= 0 ? items.length - 1 : index - 1) : (index + 1) % items.length;
    items[next]?.focus();
  }

  const selected = options.find((option) => option.value === value);
  const filtered = searchable && query.trim() ? options.filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase())) : options;

  return (
    <div ref={containerRef} className={`min-w-0 ${className}`}>
      {label && <label id={`${id}-label`} htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>}
      <button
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
        className={`flex min-h-11 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border-2 bg-(--bg-paper) px-3 py-2 text-left text-sm font-semibold text-(--ink-black) shadow-brutal-xs transition-colors hover:bg-(--acid-lime)/20 disabled:cursor-not-allowed disabled:opacity-55 ${error ? 'border-(--status-danger-border)' : 'border-(--ink-black)'}`}
        aria-haspopup="listbox"
        aria-expanded={expanded}
        aria-controls={expanded ? `${id}-options` : undefined}
        aria-labelledby={label ? `${id}-label ${id}-value` : ariaLabel ? `${id}-label ${id}-value` : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        {ariaLabel && !label && <span id={`${id}-label`} className="sr-only">{ariaLabel}</span>}
        <span id={`${id}-value`} className="min-w-0 wrap-anywhere">{selected ? selected.label : placeholder}</span>
        <ChevronDown className={`size-4 shrink-0 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {error && <p id={`${id}-error`} className="mt-1 text-xs font-bold text-(--status-danger-ink)">{error}</p>}

      {expanded && createPortal(
        <div ref={menuRef} tabIndex={-1} onKeyDown={handleMenuKeys} style={menuStyle} className="overflow-y-auto overscroll-contain rounded-lg border-2 border-(--ink-black) bg-white shadow-brutal">
          {searchable && <div className="sticky top-0 z-10 border-b border-(--ink-black)/20 bg-white p-2">
            <Input type="search" aria-label="Search options" placeholder="Search options" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>}
          <div id={`${id}-options`} role="listbox" aria-label={label ?? ariaLabel ?? 'Options'}>
            {filtered.map((option) => (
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
                <span className="min-w-0 wrap-anywhere">{option.label}</span>
                {option.value === value && <Check size={16} className="shrink-0" aria-hidden="true" />}
              </Button>
            ))}
          </div>
          {!filtered.length && <p role="status" className="px-3 py-3 text-sm text-(--ink-black)/75">No options found.</p>}
        </div>, document.body,
      )}
    </div>
  );
}
