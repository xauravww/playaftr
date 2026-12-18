'use client';

import React, { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  ActionButton,
  AdminInput,
  EditorHeader,
  EmptyState,
  Feedback,
  ListFooter,
  PAGE_SIZE,
  SearchField,
  SectionHeader,
  StatusBadge,
  formatRupees,
  panelClass,
  validatePrice,
  validateRequired,
} from './admin-ui';
import { errorMessage } from './admin-request';
import { useT } from '@/context/LangContext';

type PricingTab = 'rules' | 'coupons';

export function AdminPricing() {
  const t = useT();
  const [tab, setTab] = useState<PricingTab>('rules');
  const [rules, setRules] = useState<{ id: string; name: string; rule_type: string; multiplier: number; flat_price?: number | null }[]>([]);
  const [coupons, setCoupons] = useState<{ id: string; code: string; discount_percent: number; min_spend?: number | null; is_active?: boolean | null }[]>([]);
  const items = tab === 'rules' ? rules : coupons;
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);

  // Rule form
  const [ruleName, setRuleName] = useState('');
  const [ruleType, setRuleType] = useState('weekend');
  const [multiplier, setMultiplier] = useState('1.2');
  const [flatPrice, setFlatPrice] = useState('');

  // Coupon form
  const [code, setCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState('15');
  const [minSpend, setMinSpend] = useState('200');

  const resource = tab === 'rules' ? 'pricing_rules' : 'coupons';

  const load = useCallback(() => fetch(`/api/platform?resource=${resource}`)
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t('Could not load pricing & offers.'));
      setLoadError('');
      if (tab === 'rules') setRules(data.items || []);
      else setCoupons(data.items || []);
    })
    .catch((err) => setLoadError(errorMessage(err, t('Could not load pricing & offers.'))))
    .finally(() => setLoading(false)), [resource, tab, t]);

  useEffect(() => {
    void load();
  }, [load]);

  function selectTab(next: PricingTab) {
    setLoading(true);
    setTab(next);
    setSearch('');
    setLimit(PAGE_SIZE);
    setCreating(false);
    setNotice(null);
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const action = tab === 'rules' ? 'create_pricing_rule' : 'create_coupon';
      const payload = tab === 'rules'
        ? { name: ruleName.trim(), ruleType, multiplier: Number(multiplier) || 1, flatPrice: flatPrice ? Number(flatPrice) : null }
        : { code: code.trim().toUpperCase(), discountPercent: Number(discountPercent) || 10, minSpend: Number(minSpend) || 0 };

      const res = await fetch('/api/platform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t('Could not save.'));
      await load();
      setCreating(false);
      setRuleName('');
      setCode('');
      setNotice({ text: tab === 'rules' ? t('Pricing rule saved.') : t('Coupon created.') });
    } catch (err) {
      setNotice({ text: errorMessage(err, t('Could not save.')), error: true });
    } finally {
      setSaving(false);
    }
  };

  const term = search.trim().toLowerCase();
  const filtered = items.filter((item) => JSON.stringify(item).toLowerCase().includes(term));

  if (creating) {
    return (
      <div className="max-w-3xl space-y-5 sm:space-y-6">
        <EditorHeader
          title={tab === 'rules' ? t('Add pricing rule') : t('Add coupon')}
          backLabel={tab === 'rules' ? t('Back to pricing rules') : t('Back to coupons')}
          onBack={() => setCreating(false)}
          busy={saving}
        />
        <form onSubmit={handleCreate} className={`${panelClass} space-y-5 p-4 sm:p-6`}>
          {notice?.error && <Feedback error>{notice.text}</Feedback>}
          {tab === 'rules' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminInput label={t('Rule name')} required value={ruleName} onChange={(e) => setRuleName(e.target.value)} validate={validateRequired('a rule name')} placeholder={t('Weekend Peak')} />
              <CustomSelect
                label={t('Rule type')}
                value={ruleType}
                onChange={setRuleType}
                options={[
                  { value: 'weekday', label: t('Weekday') },
                  { value: 'weekend', label: t('Weekend') },
                  { value: 'peak', label: t('Peak-hour') },
                  { value: 'off_peak', label: t('Off-peak') },
                  { value: 'multiplayer', label: t('Multiplayer') },
                  { value: 'package', label: t('Custom package') },
                ]}
              />
              <AdminInput label={t('Price multiplier')} type="number" step="0.05" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} />
              <AdminInput label={t('Flat package price (₹, optional)')} type="number" value={flatPrice} onChange={(e) => setFlatPrice(e.target.value)} validate={(v) => (v ? validatePrice(v) : null)} />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminInput label={t('Promo code')} required value={code} onChange={(e) => setCode(e.target.value)} validate={validateRequired('a promo code')} placeholder="PLAY20" />
              <AdminInput label={t('Discount (%)')} type="number" min="1" max="100" required value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} />
              <AdminInput label={t('Minimum spend (₹)')} type="number" min="0" value={minSpend} onChange={(e) => setMinSpend(e.target.value)} />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 border-t border-(--ink-black)/15 pt-4">
            <ActionButton type="submit" disabled={saving}>{saving ? t('Saving…') : t('Save')}</ActionButton>
            <ActionButton type="button" variant="ghost" onClick={() => setCreating(false)} disabled={saving}>{t('Cancel')}</ActionButton>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t('Pricing & Offers')}
        description={t('Configure weekday/weekend, peak-hour, multiplayer, packages, and promo codes.')}
        action={tab === 'rules' ? t('Add pricing rule') : t('Add coupon')}
        onAction={() => setCreating(true)}
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Pricing and offers')}>
        <ActionButton role="tab" aria-selected={tab === 'rules'} size="sm" variant={tab === 'rules' ? 'primary' : 'secondary'} onClick={() => selectTab('rules')}>
          {t('Pricing rules')}
        </ActionButton>
        <ActionButton role="tab" aria-selected={tab === 'coupons'} size="sm" variant={tab === 'coupons' ? 'primary' : 'secondary'} onClick={() => selectTab('coupons')}>
          {t('Coupons & offers')}
        </ActionButton>
      </div>

      <section className={panelClass} aria-label={t('Pricing list')} aria-busy={loading}>
        {loading && items.length === 0 ? (
          <div className="px-5 py-8" role="status">{t('Loading…')}</div>
        ) : loadError && items.length === 0 ? (
          <EmptyState title={t('Couldn’t load')} action={<ActionButton variant="secondary" onClick={() => void load()}>{t('Try again')}</ActionButton>}>{loadError}</EmptyState>
        ) : (
          <>
            <div className="px-4 py-4 sm:px-5">
              <SearchField label={t('Search')} placeholder={tab === 'rules' ? t('Search pricing rules') : t('Search coupons')} value={search} onChange={(v) => { setSearch(v); setLimit(PAGE_SIZE); }} />
              {notice && <div className="mt-3"><Feedback error={notice.error}>{notice.text}</Feedback></div>}
            </div>
            {filtered.length ? (
              <ul className="divide-y divide-(--ink-black)/15 border-t border-(--ink-black)/15">
                {filtered.slice(0, limit).map((rawItem) => { const item = rawItem as { id: string; name?: string; rule_type?: string; flat_price?: number | null; multiplier?: number; code?: string; discount_percent?: number; min_spend?: number | null; is_active?: boolean | null }; return (
                  <li key={item.id} className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5">
                    {tab === 'rules' ? (
                      <>
                        <div className="min-w-0">
                          <h2 className="font-bold wrap-anywhere">{item.name}</h2>
                          <p className="mt-0.5 text-sm text-(--ink-black)/75">
                            {t(item.rule_type ?? '')} · {item.flat_price ? formatRupees(item.flat_price) : t(`${item.multiplier}x rate`, `${item.multiplier}x दर`)}
                          </p>
                        </div>
                        <StatusBadge tone="live">{t(item.rule_type ?? '')}</StatusBadge>
                      </>
                    ) : (
                      <>
                        <div className="min-w-0">
                          <h2 className="font-bold wrap-anywhere">{item.code}</h2>
                          <p className="mt-0.5 text-sm text-(--ink-black)/75">
                            {t(`${item.discount_percent}% off · Min spend ${formatRupees(item.min_spend || 0)}`, `${item.discount_percent}% छूट · न्यूनतम खर्च ${formatRupees(item.min_spend || 0)}`)}
                          </p>
                        </div>
                        <StatusBadge tone={item.is_active === false ? 'muted' : 'live'}>
                          {item.is_active === false ? t('Inactive') : t('Active')}
                        </StatusBadge>
                      </>
                    )}
                  </li>
                ); })}
              </ul>
            ) : (
              <div className="border-t border-(--ink-black)/15">
                <EmptyState
                  title={tab === 'rules' ? t('No pricing rules yet') : t('No coupons yet')}
                  action={<ActionButton size="sm" onClick={() => setCreating(true)}>{tab === 'rules' ? t('Add pricing rule') : t('Add coupon')}</ActionButton>}
                >
                  {tab === 'rules' ? t('Add weekday, weekend, peak-hour, or package pricing rules.') : t('Create promo codes for customers.')}
                </EmptyState>
              </div>
            )}
            <ListFooter shown={limit} total={filtered.length} onMore={() => setLimit((n) => n + PAGE_SIZE)} />
          </>
        )}
      </section>
    </div>
  );
}
