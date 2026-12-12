'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { Badge } from '@/components/ui/Badge';

type OpsTab = 'kitchen' | 'expenses' | 'equipment' | 'queue' | 'lost_and_found';

export function AdminOperations() {
  const [subTab, setSubTab] = useState<OpsTab>('kitchen');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [expCategory, setExpCategory] = useState('rent');
  const [expAmount, setExpAmount] = useState('');
  const [expDesc, setExpDesc] = useState('');

  const [eqName, setEqName] = useState('');
  const [eqType, setEqType] = useState('controller');
  const [eqCondition, setEqCondition] = useState('good');

  const [qName, setQName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qStation, setQStation] = useState('PS5');

  const [lafItem, setLafItem] = useState('');
  const [lafDesc, setLafDesc] = useState('');

  const loadItems = async (resource: OpsTab) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/platform?resource=${resource}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems(subTab);
  }, [subTab]);

  const postAction = async (action: string, payload: unknown) => {
    const res = await fetch('/api/platform', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
    if (res.ok) loadItems(subTab);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'kitchen', label: 'Kitchen Orders' },
          { id: 'expenses', label: 'Expenses & P&L' },
          { id: 'equipment', label: 'Equipment' },
          { id: 'queue', label: 'Waiting Queue' },
          { id: 'lost_and_found', label: 'Lost & Found' },
        ].map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={subTab === t.id ? 'primary' : 'secondary'}
            onClick={() => setSubTab(t.id as OpsTab)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {subTab === 'expenses' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            postAction('addExpense', { category: expCategory, amount: Number(expAmount), description: expDesc });
            setExpAmount('');
            setExpDesc('');
          }}
          className="bg-white border-2 border-[#09090B] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="font-dela text-xs uppercase block mb-1">Category</label>
            <CustomSelect
              value={expCategory}
              onChange={setExpCategory}
              options={[
                { value: 'rent', label: 'Rent' },
                { value: 'electricity', label: 'Electricity' },
                { value: 'salary', label: 'Staff Salary' },
                { value: 'food', label: 'Food & Drinks' },
                { value: 'equipment', label: 'Equipment' },
                { value: 'marketing', label: 'Marketing' },
              ]}
            />
          </div>
          <Input label="Amount (₹)" type="number" required value={expAmount} onChange={(e) => setExpAmount(e.target.value)} />
          <Input label="Description" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} />
          <Button type="submit" variant="acid">Add Expense</Button>
        </form>
      )}

      {subTab === 'equipment' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            postAction('addEquipment', { name: eqName, type: eqType, condition: eqCondition });
            setEqName('');
          }}
          className="bg-white border-2 border-[#09090B] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <Input label="Equipment Name" required value={eqName} onChange={(e) => setEqName(e.target.value)} placeholder="DualSense #4" />
          <div>
            <label className="font-dela text-xs uppercase block mb-1">Type</label>
            <CustomSelect
              value={eqType}
              onChange={setEqType}
              options={[
                { value: 'controller', label: 'Controller' },
                { value: 'console', label: 'Console' },
                { value: 'headset', label: 'Headset' },
                { value: 'wheel', label: 'Racing Wheel' },
              ]}
            />
          </div>
          <div>
            <label className="font-dela text-xs uppercase block mb-1">Condition</label>
            <CustomSelect
              value={eqCondition}
              onChange={setEqCondition}
              options={[
                { value: 'good', label: 'Good' },
                { value: 'repair', label: 'Needs Repair' },
                { value: 'retired', label: 'Retired' },
              ]}
            />
          </div>
          <Button type="submit" variant="acid">Add Equipment</Button>
        </form>
      )}

      {subTab === 'queue' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            postAction('addQueue', { customerName: qName, phone: qPhone, stationType: qStation });
            setQName('');
            setQPhone('');
          }}
          className="bg-white border-2 border-[#09090B] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <Input label="Customer Name" required value={qName} onChange={(e) => setQName(e.target.value)} />
          <Input label="Phone" prefix="+91" required value={qPhone} onChange={(e) => setQPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} />
          <Input label="Station Type" required value={qStation} onChange={(e) => setQStation(e.target.value)} />
          <Button type="submit" variant="acid">Add to Queue</Button>
        </form>
      )}

      {subTab === 'lost_and_found' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            postAction('addLostFound', { itemName: lafItem, description: lafDesc });
            setLafItem('');
            setLafDesc('');
          }}
          className="bg-white border-2 border-[#09090B] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
        >
          <Input label="Item Name" required value={lafItem} onChange={(e) => setLafItem(e.target.value)} placeholder="Black Wallet" />
          <Input label="Description" value={lafDesc} onChange={(e) => setLafDesc(e.target.value)} />
          <Button type="submit" variant="acid">Log Item</Button>
        </form>
      )}

      <div className="bg-white border-2 border-[#09090B] rounded-xl p-4">
        {loading ? (
          <p className="text-xs font-mono-code text-[#09090B]/60">Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-xs font-mono-code text-[#09090B]/60">No records yet.</p>
        ) : (
          <div className="divide-y divide-[#09090B]/15">
            {items.map((item) => (
              <div key={item.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-code">
                <div>
                  <span className="font-bold block">
                    {item.customer_name || item.name || item.item_name || item.category || item.id}
                  </span>
                  <span className="text-[#09090B]/60">
                    {item.description || item.type || item.station_type || (item.total_amount ? `₹${item.total_amount}` : '')}
                    {item.amount ? ` · ₹${item.amount}` : ''}
                  </span>
                </div>
                {subTab === 'kitchen' ? (
                  <div className="w-36">
                    <CustomSelect
                      value={item.status}
                      onChange={(s) => postAction('updateKitchenStatus', { id: item.id, status: s })}
                      options={[
                        { value: 'pending', label: 'Pending' },
                        { value: 'preparing', label: 'Preparing' },
                        { value: 'ready', label: 'Ready' },
                        { value: 'served', label: 'Served' },
                      ]}
                    />
                  </div>
                ) : (
                  <Badge variant="paper">{item.status || item.condition || item.expense_date}</Badge>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
