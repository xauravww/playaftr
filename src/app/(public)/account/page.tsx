'use client';

import React, { useEffect, useState } from 'react';
import { Bell, CalendarDays, LogOut, User, Utensils, Wallet } from 'lucide-react';
import Footer from '@/components/Footer';
import { AuthGate, type AuthUser } from '@/components/ui/AuthGate';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import {
  ActionButton,
  AdminInput,
  EmptyState,
  Feedback,
  SectionHeader,
  StatusBadge,
  formatRupees,
  panelClass,
} from '@/components/admin/admin-ui';

type WalletTx = { id: string; amount: number; type: string; reason?: string | null; created_at: string };
type NotificationRow = { id: string; title: string; message: string; created_at: string; is_read?: boolean };
type BookingRow = {
  id: string; stationName?: string; date: string; timeSlot: string; durationHours: number;
  status: string; playerCount?: number; bookingFee?: number; receiptId?: string | null; paymentMethod?: string | null;
};
type MenuRow = { id: string; name: string; price: number; stockQty?: number };

export default function AccountPage() {
  return (
    <main className="flex min-h-dvh flex-col bg-(--bg-paper) text-(--ink-black)">
      <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <AuthGate>
          {(user, logout) => <AccountDashboard user={user} onLogout={logout} />}
        </AuthGate>
      </section>
      <Footer />
    </main>
  );
}

const NAV_ITEMS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'bookings', label: 'Bookings', icon: CalendarDays },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'food', label: 'Order food', icon: Utensils },
  { id: 'notifications', label: 'Notifications', icon: Bell },
] as const;

type Tab = (typeof NAV_ITEMS)[number]['id'];

function AccountDashboard({ user, onLogout }: { user: AuthUser; onLogout: () => Promise<void> }) {
  const [tab, setTab] = useState<Tab>('profile');
  const [name, setName] = useState(user.name || '');
  const [gamerTag, setGamerTag] = useState('');
  const [phone, setPhone] = useState(user.phone || '');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [tier, setTier] = useState('silver');
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTx[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [myBookings, setMyBookings] = useState<BookingRow[]>([]);
  const [menuItems, setMenuItems] = useState<MenuRow[]>([]);
  const [foodQty, setFoodQty] = useState<Record<string, number>>({});
  const [foodPayment, setFoodPayment] = useState('cash');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.profile) {
          setName(data.profile.name || '');
          setGamerTag(data.profile.gamer_tag || '');
          setPhone(data.profile.phone || '');
          setGender(data.profile.gender || '');
          setDob(data.profile.dob || '');
          setAvatarUrl(data.profile.avatar_url || '');
          setReferralCode(data.profile.referral_code || '');
          setLoyaltyPoints(data.profile.loyalty_points || 0);
          setTier(data.profile.tier || 'silver');
        }
      })
      .catch(() => {});

    fetch('/api/wallet')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setBalance(data.balance || 0);
          setTransactions(data.transactions || []);
        }
      })
      .catch(() => {});

    fetch('/api/bookings?mine=true')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.bookings) setMyBookings(data.bookings);
      })
      .catch(() => {});

    fetch('/api/cafe-data')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.foodMenu)) {
          setMenuItems(data.foodMenu.filter((item: MenuRow & { isSoldOut?: boolean }) => !item.isSoldOut));
        }
      })
      .catch(() => {});

    fetch('/api/platform?resource=notifications')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.notifications) {
          setNotifications(data.notifications);
          fetch('/api/platform', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'markNotificationsRead', payload: {} }),
          }).catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, gamerTag, phone, gender, dob, avatarUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || 'Could not update profile.' });
      } else {
        setMessage({ type: 'ok', text: 'Profile updated.' });
      }
    } catch {
      setMessage({ type: 'err', text: 'Could not update profile. Check your connection.' });
    } finally {
      setSaving(false);
    }
  };

  const redeemPoints = async (points: number) => {
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch('/api/platform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'redeemLoyalty', payload: { points } }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || 'Could not redeem points.' });
      } else {
        setLoyaltyPoints(data.remainingPoints);
        setBalance(data.balance);
        setMessage({ type: 'ok', text: `${points} points converted to ${formatRupees(points / 10)} wallet credit.` });
      }
    } catch {
      setMessage({ type: 'err', text: 'Could not redeem points. Try again.' });
    } finally {
      setSaving(false);
    }
  };

  const placeFoodOrder = async () => {
    const items = Object.entries(foodQty)
      .filter(([, qty]) => qty > 0)
      .map(([id, quantity]) => ({ id, quantity }));
    if (!items.length) {
      setMessage({ type: 'err', text: 'Add at least one item first.' });
      return;
    }
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch('/api/platform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'createKitchenOrder', payload: { items, paymentMethod: foodPayment } }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error || 'Could not place your order.' });
      } else {
        setFoodQty({});
        setMessage({ type: 'ok', text: `Order placed. Total ${formatRupees(data.totalAmount)}. The kitchen will update you in Notifications.` });
        if (foodPayment === 'wallet') {
          fetch('/api/wallet')
            .then((r) => (r.ok ? r.json() : null))
            .then((w) => { if (w) setBalance(w.balance); })
            .catch(() => {});
        }
      }
    } catch {
      setMessage({ type: 'err', text: 'Could not place your order. Try again.' });
    } finally {
      setSaving(false);
    }
  };

  const unread = notifications.filter((item) => !item.is_read).length;

  return (
    <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start">
      <aside className={`${panelClass} space-y-3 p-3 lg:sticky lg:top-20`}>
        <div className="border-b border-(--ink-black)/15 px-2 pb-3">
          <p className="truncate font-bold">{name || user.name}</p>
          <p className="truncate text-xs text-(--ink-black)/70">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <StatusBadge tone="live">{tier.toUpperCase()}</StatusBadge>
            <StatusBadge tone="neutral">{loyaltyPoints} pts</StatusBadge>
            <StatusBadge tone="neutral">{formatRupees(balance)}</StatusBadge>
          </div>
        </div>

        <nav aria-label="Account sections" className="flex flex-wrap gap-1 lg:flex-col">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            const count = item.id === 'notifications' && unread > 0 ? ` (${unread})` : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => { setTab(item.id); setMessage(null); }}
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm font-bold transition-colors ${
                  active
                    ? 'border-(--ink-black) bg-(--acid-lime) text-(--ink-black)'
                    : 'border-transparent text-(--ink-black)/80 hover:bg-(--bg-paper)'
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{item.label}{count}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-(--ink-black)/15 pt-2">
          <ActionButton variant="ghost" size="sm" className="w-full justify-start gap-2!" onClick={onLogout}>
            <LogOut size={15} aria-hidden="true" /> Sign out
          </ActionButton>
        </div>
      </aside>

      <div className="min-w-0 space-y-6">
        {tab === 'profile' && (
          <>
            <section className="overflow-hidden rounded-xl border-2 border-(--ink-black) bg-(--ink-black) text-(--bg-paper)" aria-label="Digital membership card">
              <div className="flex items-start justify-between gap-3 p-4 sm:p-5">
                <div>
                  <p className="text-xs font-bold tracking-widest text-(--bg-paper)/60">PLAYAFTR MEMBER CARD</p>
                  <p className="mt-2 font-dela text-xl">{gamerTag || 'SET YOUR GAMER TAG'}</p>
                  <p className="mt-1 text-sm text-(--bg-paper)/75">{name || user.name} · {tier.toUpperCase()} · {loyaltyPoints} points</p>
                </div>
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-(--bg-paper)/40 object-cover" />
                ) : (
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-(--acid-lime) font-dela text-lg text-(--ink-black)">P</span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-(--bg-paper)/25 px-4 py-3 text-sm sm:px-5">
                <span>Referral code: <strong>{referralCode || '—'}</strong></span>
                <span className="text-(--bg-paper)/70">Share your code: you earn 100 points when a friend joins with it.</span>
              </div>
            </section>

            <SectionHeader title="Profile" description="Update your personal details and gamer tag." />
            <form onSubmit={saveProfile} className={`${panelClass} space-y-5 p-4 sm:p-6`}>
              {message && <Feedback error={message.type === 'err'}>{message.text}</Feedback>}
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminInput label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
                <AdminInput label="Unique gamer tag" value={gamerTag} onChange={(e) => setGamerTag(e.target.value)} placeholder="SHADOW_99" />
                <AdminInput label="Mobile number" prefix="+91" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} />
                <CustomSelect
                  label="Gender"
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: '', label: 'Select gender' },
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' },
                  ]}
                />
                <CustomDatePicker label="Date of birth" value={dob} onChange={setDob} />
                <AdminInput label="Profile picture URL (optional)" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://…" />
              </div>
              <div className="border-t border-(--ink-black)/15 pt-4">
                <ActionButton type="submit" disabled={saving}>
                  {saving ? 'Saving…' : 'Save profile'}
                </ActionButton>
              </div>
            </form>
          </>
        )}

        {tab === 'bookings' && (
          <>
            <SectionHeader title="My bookings" description="Your gaming history on this account." />
            <section className={panelClass} aria-label="My bookings list">
              {myBookings.length === 0 ? (
                <EmptyState title="No bookings yet">Book a slot and it will show up here with your pass details.</EmptyState>
              ) : (
                <ul className="divide-y divide-(--ink-black)/15">
                  {myBookings.map((booking) => (
                    <li key={booking.id} className="grid min-w-0 gap-2 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5">
                      <div className="min-w-0">
                        <p className="font-bold wrap-anywhere">{booking.stationName || 'Station'} · {booking.date} · {booking.timeSlot}</p>
                        <p className="text-sm text-(--ink-black)/75">
                          {booking.id} · {booking.durationHours}h · booking fee {formatRupees(booking.bookingFee ?? 49 * (booking.playerCount ?? 1))} credited to bill
                          {booking.receiptId ? ` · Receipt ${booking.receiptId}` : ''}
                          {booking.paymentMethod ? ` · Paid by ${booking.paymentMethod}` : ''}
                        </p>
                      </div>
                      <StatusBadge tone={booking.status === 'completed' ? 'neutral' : booking.status === 'active' ? 'live' : 'ready'}>{booking.status}</StatusBadge>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        {tab === 'wallet' && (
          <>
            <SectionHeader title="Wallet" description={`Current balance: ${formatRupees(balance)}`} />
            <section className={panelClass} aria-label="Wallet balance and transactions">
              <div className="space-y-4 px-4 py-4 sm:px-5">
                {message && <Feedback error={message.type === 'err'}>{message.text}</Feedback>}
                <p className="text-sm text-(--ink-black)/80">
                  Add money at the front desk (cash, UPI, or card). Staff record your top-up right away and you get a notification with the new balance. You can also pay for finished sessions and food orders from this wallet.
                </p>
                <div className="space-y-2 border-t border-(--ink-black)/15 pt-4">
                  <p className="text-sm font-bold">Loyalty points: {loyaltyPoints} ({tier.toUpperCase()})</p>
                  <p className="text-sm text-(--ink-black)/75">Redeem 100 points for ₹10 wallet credit toward gaming time or food.</p>
                  <div className="flex flex-wrap gap-2">
                    {[100, 200, 500].map((pts) => (
                      <ActionButton key={pts} type="button" variant="secondary" disabled={saving || loyaltyPoints < pts} onClick={() => void redeemPoints(pts)}>
                        Redeem {pts} pts
                      </ActionButton>
                    ))}
                  </div>
                </div>
              </div>

              {transactions.length === 0 ? (
                <div className="border-t border-(--ink-black)/15">
                  <EmptyState title="No wallet transactions yet">Top up at the front desk to see transaction history here.</EmptyState>
                </div>
              ) : (
                <ul className="divide-y divide-(--ink-black)/15 border-t border-(--ink-black)/15">
                  {transactions.map((tx) => (
                    <li key={tx.id} className="grid min-w-0 gap-2 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5">
                      <div className="min-w-0">
                        <p className="font-bold wrap-anywhere">{tx.reason || tx.type}</p>
                        <p className="text-sm text-(--ink-black)/75">{new Date(tx.created_at).toLocaleString()}</p>
                      </div>
                      <StatusBadge tone={Number(tx.amount) >= 0 ? 'live' : 'warning'}>
                        {Number(tx.amount) >= 0 ? '+' : '-'}{formatRupees(Math.abs(Number(tx.amount)))}
                      </StatusBadge>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        {tab === 'food' && (
          <>
            <SectionHeader title="Order food & drink" description="Order to your station. Pay cash or UPI at the desk, or use your wallet balance." />
            <section className={panelClass} aria-label="Food ordering">
              <div className="space-y-4 px-4 py-4 sm:px-5">
                {message && <Feedback error={message.type === 'err'}>{message.text}</Feedback>}
                {menuItems.length === 0 ? (
                  <p className="text-sm text-(--ink-black)/75">The menu is loading or empty right now.</p>
                ) : (
                  <ul className="divide-y divide-(--ink-black)/10">
                    {menuItems.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{item.name}</span>
                          <span className="text-sm text-(--ink-black)/75">{formatRupees(item.price)}{typeof item.stockQty === 'number' ? ` · ${item.stockQty} left` : ''}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <ActionButton type="button" variant="secondary" size="sm" aria-label={`Remove one ${item.name}`} disabled={saving || !(foodQty[item.id] > 0)} onClick={() => setFoodQty((prev) => ({ ...prev, [item.id]: Math.max(0, (prev[item.id] ?? 0) - 1) }))}>−</ActionButton>
                          <span className="w-8 text-center font-bold tabular-nums">{foodQty[item.id] ?? 0}</span>
                          <ActionButton type="button" variant="secondary" size="sm" aria-label={`Add one ${item.name}`} disabled={saving} onClick={() => setFoodQty((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }))}>+</ActionButton>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap items-end gap-3 border-t border-(--ink-black)/15 pt-4">
                  <div className="w-44">
                    <CustomSelect label="Payment" value={foodPayment} onChange={setFoodPayment} options={[
                      { value: 'cash', label: 'Cash at desk' },
                      { value: 'upi', label: 'UPI' },
                      { value: 'wallet', label: `Wallet (${formatRupees(balance)})` },
                    ]} />
                  </div>
                  <ActionButton type="button" disabled={saving || !Object.values(foodQty).some((qty) => qty > 0)} onClick={() => void placeFoodOrder()}>
                    {saving ? 'Placing…' : 'Place order'}
                  </ActionButton>
                </div>
              </div>
            </section>
          </>
        )}

        {tab === 'notifications' && (
          <>
            <SectionHeader title="Notifications" description="Recent updates about your bookings, wallet, and food orders." />
            <section className={panelClass} aria-label="Notifications list">
              {notifications.length === 0 ? (
                <EmptyState title="No notifications yet">You’re all caught up.</EmptyState>
              ) : (
                <ul className="divide-y divide-(--ink-black)/15">
                  {notifications.map((item) => (
                    <li key={item.id} className="grid min-w-0 gap-2 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5">
                      <div className="min-w-0">
                        <p className="font-bold wrap-anywhere">{item.title}</p>
                        <p className="text-sm text-(--ink-black)/75 wrap-anywhere">{item.message}</p>
                      </div>
                      <StatusBadge tone="neutral">{new Date(item.created_at).toLocaleDateString()}</StatusBadge>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
