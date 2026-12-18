import { getActiveLang } from './i18n';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const shortDateEn = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const shortDateHi = new Intl.DateTimeFormat('hi-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const dateLocale = () => (getActiveLang() === 'hi' ? 'hi-IN' : 'en-IN');

export const formatRupees = (amount: number) => rupees.format(amount);

export function formatShortDate(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return (getActiveLang() === 'hi' ? shortDateHi : shortDateEn).format(date);
}
