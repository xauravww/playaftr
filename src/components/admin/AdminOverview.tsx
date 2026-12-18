'use client';

import { useCallback, useEffect, useState } from 'react';
import { errorMessage, requestJson } from './admin-request';
import { ActionButton, EmptyState, Feedback, formatRupees, panelClass, SectionHeader } from './admin-ui';
import { useT } from '@/context/LangContext';

type Overview = {
  revenueToday: number;
  revenue7d: number;
  revenue30d: number;
  expenses30d: number;
  profit30d: number;
  foodSales30d: number;
  foodOrders30d: number;
  bookingsToday: number;
  gamingHours30d: number;
  newCustomers7d: number;
  paymentBreakdown: { payment_method: string; total: string; count: string }[];
  topFood: { name: string; qty: number; revenue: number }[];
  stationUsage: { station_name: string; hours: string; count: string }[];
};

export function AdminOverview() {
  const t = useT();
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback((signal?: AbortSignal) => (
    requestJson<{ overview: Overview }>('/api/platform?resource=overview', t('Couldn’t load the dashboard.'), { signal })
      .then((result) => {
        if (signal?.aborted) return;
        setData(result.overview);
        setError('');
      })
      .catch((err) => {
        if (!signal?.aborted) setError(errorMessage(err, t('Couldn’t load the dashboard.')));
      })
      .finally(() => {
        if (!signal?.aborted) setLoading(false);
      })
  ), []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <SectionHeader title={t('Overview')} description={t('Today’s money, bookings, and cafe activity.')} />
        <div className="px-1 py-8" role="status">{t('Loading overview…')}</div>
      </div>
    );
  }
  if (error && !data) {
    return (
      <div className="space-y-6">
        <SectionHeader title={t('Overview')} description={t('Today’s money, bookings, and cafe activity.')} />
        <section className={panelClass}>
          <EmptyState title={t('Overview couldn’t load')} action={<ActionButton variant="secondary" onClick={() => { setLoading(true); void load(); }}>{t('Try again')}</ActionButton>}>{error}</EmptyState>
        </section>
      </div>
    );
  }
  if (!data) return null;

  const cards = [
    { label: t('Revenue today'), value: formatRupees(data.revenueToday) },
    { label: t('Revenue (7 days)'), value: formatRupees(data.revenue7d) },
    { label: t('Revenue (30 days)'), value: formatRupees(data.revenue30d) },
    { label: t('Profit (30 days)'), value: formatRupees(data.profit30d) },
    { label: t('Bookings today'), value: String(data.bookingsToday) },
    { label: t('Gaming hours (30 days)'), value: `${Math.round(data.gamingHours30d * 10) / 10}h` },
    { label: t('Food & drink sales (30 days)'), value: formatRupees(data.foodSales30d) },
    { label: t('New customers (7 days)'), value: String(data.newCustomers7d) },
    { label: t('Expenses (30 days)'), value: formatRupees(data.expenses30d) },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader title={t('Overview')} description={t('Revenue from receipts, plus bookings, food sales, and expenses. Profit is revenue minus recorded expenses.')} />
      {error && <Feedback error>{error}</Feedback>}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className={`${panelClass} px-4 py-4`}>
            <dt className="text-sm font-semibold text-(--ink-black)/70">{card.label}</dt>
            <dd className="mt-1 font-dela text-xl tabular-nums sm:text-2xl">{card.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className={panelClass} aria-label={t('Payment method breakdown')}>
          <h2 className="border-b border-(--ink-black)/15 px-4 py-3 font-bold sm:px-5">{t('Payments by method')}</h2>
          {data.paymentBreakdown.length ? (
            <ul className="divide-y divide-(--ink-black)/10">
              {data.paymentBreakdown.map((row) => (
                <li key={row.payment_method} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm sm:px-5">
                  <span className="font-semibold capitalize">{t(row.payment_method)}</span>
                  <span className="tabular-nums">{formatRupees(Number(row.total))} · {t(`${row.count} payments`, `${row.count} भुगतान`)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="px-4 py-4 text-sm text-(--ink-black)/75 sm:px-5">{t('No receipts yet. Receipts appear when staff finish a session.')}</p>}
        </section>

        <section className={panelClass} aria-label={t('Top food and drink items')}>
          <h2 className="border-b border-(--ink-black)/15 px-4 py-3 font-bold sm:px-5">{t('Top food & drink (30 days)')}</h2>
          {data.topFood.length ? (
            <ul className="divide-y divide-(--ink-black)/10">
              {data.topFood.map((row) => (
                <li key={row.name} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm sm:px-5">
                  <span className="min-w-0 truncate font-semibold">{t(row.name)}</span>
                  <span className="tabular-nums">{t(`${row.qty} sold`, `${row.qty} बिके`)} · {formatRupees(row.revenue)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="px-4 py-4 text-sm text-(--ink-black)/75 sm:px-5">{t('No food orders in the last 30 days.')}</p>}
        </section>

        <section className={panelClass} aria-label={t('Station usage')}>
          <h2 className="border-b border-(--ink-black)/15 px-4 py-3 font-bold sm:px-5">{t('Station usage (30 days)')}</h2>
          {data.stationUsage.length ? (
            <ul className="divide-y divide-(--ink-black)/10">
              {data.stationUsage.map((row) => (
                <li key={row.station_name} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm sm:px-5">
                  <span className="min-w-0 truncate font-semibold">{t(row.station_name)}</span>
                  <span className="tabular-nums">{Math.round(Number(row.hours) * 10) / 10}h · {t(`${row.count} sessions`, `${row.count} सेशन`)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="px-4 py-4 text-sm text-(--ink-black)/75 sm:px-5">{t('No sessions in the last 30 days.')}</p>}
        </section>
      </div>
    </div>
  );
}
