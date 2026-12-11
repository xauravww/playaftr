'use client';

import { useId, useState } from 'react';
import { ChevronDown, Minus, Plus } from 'lucide-react';
import type { BookingAddon, FoodItem } from '@/types';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { FormButton, FormInput, formPanelClass } from '@/components/ui/FormControls';
import type { PromoCode } from '@/lib/booking-pricing';
import { formatRupees } from '@/lib/format';

const pageSize = 12;

export function BookingExtras({ menu, items, onQuantityChange, promo, onPromoChange, disabled }: {
  menu: FoodItem[];
  items: BookingAddon[];
  onQuantityChange: (id: string, delta: number) => void;
  promo: PromoCode | null;
  onPromoChange: (code: PromoCode | null) => void;
  disabled: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [limit, setLimit] = useState(pageSize);
  const [code, setCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const quantity = items.reduce((total, item) => total + item.quantity, 0);

  function applyCode() {
    const value = code.trim().toUpperCase();
    if (value !== 'FIRSTBLOOD' && value !== 'ACID100') {
      setPromoError(value ? 'That code isn’t valid. Check the spelling and try again.' : 'Enter a promo code.');
      return;
    }
    setPromoError('');
    onPromoChange(value);
  }

  return (
    <section className={formPanelClass} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>
        <FormButton variant="ghost" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls={`${id}-body`} fullWidth className="justify-between! rounded-xl! border-transparent! px-4! py-3! text-base! sm:px-5!">
          <span>Extras <span className="font-normal text-(--ink-black)/70">{quantity ? `· ${quantity} ${quantity === 1 ? 'item' : 'items'}` : '(optional)'}</span></span>
          <ChevronDown size={17} className={open ? 'rotate-180' : undefined} aria-hidden="true" />
        </FormButton>
      </h2>
      {open && (
        <div id={`${id}-body`} className="space-y-4 border-t border-(--ink-black)/15 px-4 py-4 sm:px-5">
          <CustomSelect
            label="Add food or drinks"
            value=""
            onChange={(itemId) => onQuantityChange(itemId, 1)}
            searchable
            searchPlaceholder="Search food or drinks"
            placeholder={menu.length ? 'Choose an item' : 'No food or drinks available'}
            options={menu.map((item) => ({ value: item.id, label: item.name, description: formatRupees(item.price), keywords: `${item.category} ${item.tag}` }))}
            disabled={disabled || menu.length === 0}
          />

          {items.length > 0 && (
            <ul aria-label="Added food and drinks" className="divide-y divide-(--ink-black)/15 border-y border-(--ink-black)/15">
              {items.slice(0, limit).map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div className="min-w-0 flex-1 basis-24">
                    <p className="wrap-anywhere text-sm font-semibold">{item.name}</p>
                    <p className="text-xs tabular-nums text-(--ink-black)/75">{formatRupees(item.quantity * item.price)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1" aria-label={`Quantity for ${item.name}`}>
                    <FormButton variant="ghost" size="sm" disabled={disabled} onClick={() => onQuantityChange(item.id, -1)} aria-label={item.quantity === 1 ? `Remove ${item.name}` : `Add one fewer ${item.name}`} className="p-0!"><Minus size={16} aria-hidden="true" /></FormButton>
                    <span className="min-w-5 text-center text-sm font-bold tabular-nums" aria-live="polite">{item.quantity}</span>
                    <FormButton variant="ghost" size="sm" disabled={disabled} onClick={() => onQuantityChange(item.id, 1)} aria-label={`Add another ${item.name}`} className="p-0!"><Plus size={16} aria-hidden="true" /></FormButton>
                  </div>
                </li>
              ))}
              {items.length > limit && <li className="py-2"><FormButton variant="ghost" size="sm" onClick={() => setLimit((value) => value + pageSize)}>Show more items</FormButton></li>}
            </ul>
          )}

          <div className="grid items-start gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <FormInput label="Promo code" value={code} onChange={(event) => { setCode(event.target.value); setPromoError(''); if (promo) onPromoChange(null); }} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); if (!promo) applyCode(); } }} error={promoError || undefined} disabled={disabled} autoCapitalize="characters" />
            <FormButton variant="secondary" onClick={applyCode} disabled={disabled || Boolean(promo)} className="sm:mt-6.5">Apply code</FormButton>
            {promo && <p role="status" className="text-sm font-semibold text-(--status-ready-ink) sm:col-span-2">{promo} applied.</p>}
          </div>
        </div>
      )}
    </section>
  );
}
