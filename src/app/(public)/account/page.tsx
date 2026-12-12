'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AuthGate } from '@/components/ui/AuthGate';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import { Wallet, User, Bell, LogOut, Check } from 'lucide-react';

export default function AccountPage() {
  return (
    <main className="flex min-h-dvh flex-col bg-(--bg-paper) text-(--ink-black)">
      <Navbar />
      <section className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-8">
        <AuthGate>
          {(user, logout) => <AccountDashboard user={user} onLogout={logout} />}
        </AuthGate>
      </section>
      <Footer />
    </main>
  );
}

function AccountDashboard({ user, onLogout }: { user: any; onLogout: () => Promise<void> }) {
  const [tab, setTab] = useState<'profile' | 'wallet' | 'notifications'>('profile');
  const [name, setName] = useState(user.name || '');
  const [gamerTag, setGamerTag] = useState('');
  const [phone, setPhone] = useState(user.phone || '');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [tier, setTier] = useState('silver');
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [topupAmount, setTopupAmount] = useState('500');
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
          setLoyaltyPoints(data.profile.loyalty_points || 0);
          setTier(data.profile.tier || 'silver');
        }
      });

    fetch('/api/wallet')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setBalance(data.balance || 0);
          setTransactions(data.transactions || []);
        }
      });

    fetch('/api/platform?resource=notifications')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.notifications) setNotifications(data.notifications);
      });
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, gamerTag, phone, gender, dob }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ type: 'err', text: data.error || 'Could not update profile.' });
    } else {
      setMessage({ type: 'ok', text: 'Profile updated.' });
    }
  };

  const handleTopup = async (amountVal: number) => {
    setMessage(null);
    const res = await fetch('/api/wallet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: amountVal, reason: 'Self top-up' }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ type: 'err', text: data.error || 'Top-up failed.' });
    } else {
      setBalance(data.balance);
      setTransactions((prev) => [data.transaction, ...prev]);
      setMessage({ type: 'ok', text: `Added ₹${amountVal} to wallet.` });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border-2 border-[#09090B] rounded-xl p-5 shadow-brutal">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="acid">{tier.toUpperCase()} TIER</Badge>
            <Badge variant="dark">{loyaltyPoints} PTS</Badge>
          </div>
          <h1 className="font-dela text-2xl">{gamerTag || name}</h1>
          <p className="font-mono-code text-xs text-[#09090B]/70">{user.email}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={onLogout}>
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant={tab === 'profile' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('profile')}>
          <User className="w-4 h-4" />
          <span>Profile</span>
        </Button>
        <Button variant={tab === 'wallet' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('wallet')}>
          <Wallet className="w-4 h-4" />
          <span>Wallet (₹{balance})</span>
        </Button>
        <Button variant={tab === 'notifications' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('notifications')}>
          <Bell className="w-4 h-4" />
          <span>Notifications ({notifications.length})</span>
        </Button>
      </div>

      {message && (
        <div className={`p-3 border-2 border-[#09090B] rounded-lg text-xs font-bold flex items-center gap-2 ${message.type === 'ok' ? 'bg-[#D2E823]' : 'bg-[#FF3366]/15'}`}>
          {message.type === 'ok' && <Check className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="bg-white border-2 border-[#09090B] rounded-xl p-5 sm:p-6 shadow-brutal space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Unique Gamer Tag" value={gamerTag} onChange={(e) => setGamerTag(e.target.value.toUpperCase())} placeholder="SHADOW_99" />
            <Input label="Mobile Number" prefix="+91" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} />
            <div>
              <label className="font-dela text-xs uppercase text-[#09090B] block mb-1.5">Gender</label>
              <CustomSelect
                value={gender}
                onChange={setGender}
                placeholder="Select gender"
                options={[
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                  { value: 'other', label: 'Other' },
                ]}
              />
            </div>
            <div>
              <label className="font-dela text-xs uppercase text-[#09090B] block mb-1.5">Date of Birth</label>
              <CustomDatePicker value={dob} onChange={setDob} />
            </div>
          </div>
          <Button type="submit" variant="acid">Save Profile</Button>
        </form>
      )}

      {tab === 'wallet' && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-[#09090B] rounded-xl p-5 shadow-brutal space-y-4">
            <div>
              <span className="font-mono-code text-xs uppercase text-[#09090B]/60">Available Balance</span>
              <div className="font-dela text-3xl">₹{balance}</div>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-40">
                <Input label="Amount (₹)" type="number" value={topupAmount} onChange={(e) => setTopupAmount(e.target.value)} />
              </div>
              <Button variant="acid" onClick={() => handleTopup(Number(topupAmount) || 500)}>Add Money</Button>
              <Button variant="secondary" size="sm" onClick={() => handleTopup(100)}>+₹100</Button>
              <Button variant="secondary" size="sm" onClick={() => handleTopup(500)}>+₹500</Button>
              <Button variant="secondary" size="sm" onClick={() => handleTopup(1000)}>+₹1000</Button>
            </div>
          </div>

          <div className="bg-white border-2 border-[#09090B] rounded-xl p-5 shadow-brutal">
            <h2 className="font-dela text-sm uppercase mb-3">Transaction History</h2>
            {transactions.length === 0 ? (
              <p className="text-xs text-[#09090B]/60 font-mono-code">No wallet transactions yet.</p>
            ) : (
              <div className="divide-y divide-[#09090B]/15">
                {transactions.map((tx) => (
                  <div key={tx.id} className="py-2.5 flex items-center justify-between text-xs font-mono-code">
                    <div>
                      <span className="font-bold block">{tx.reason || tx.type}</span>
                      <span className="text-[#09090B]/60">{new Date(tx.created_at).toLocaleString()}</span>
                    </div>
                    <span className={`font-bold ${tx.amount >= 0 ? 'text-[#10B981]' : 'text-[#FF3366]'}`}>
                      {tx.amount >= 0 ? `+₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white border-2 border-[#09090B] rounded-xl p-5 shadow-brutal">
          <h2 className="font-dela text-sm uppercase mb-3">Notifications</h2>
          {notifications.length === 0 ? (
            <p className="text-xs text-[#09090B]/60 font-mono-code">No notifications yet.</p>
          ) : (
            <div className="divide-y divide-[#09090B]/15">
              {notifications.map((n) => (
                <div key={n.id} className="py-3">
                  <div className="font-bold text-sm">{n.title}</div>
                  <p className="text-xs text-[#09090B]/75">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
