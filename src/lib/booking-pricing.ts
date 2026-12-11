export type PromoCode = 'FIRSTBLOOD' | 'ACID100';

export function calculateBookingAmounts(stationCost: number, foodCost: number, code?: string | null) {
  const subtotal = stationCost + foodCost;
  const promo = code?.toUpperCase();
  const discount = promo === 'FIRSTBLOOD' ? Math.round(subtotal * 0.2) : promo === 'ACID100' ? Math.min(100, subtotal) : 0;
  return { subtotal, discount, totalAmount: Math.max(0, subtotal - discount) };
}
