'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Trophy, Star } from 'lucide-react';

type LeaderRow = { gamer_tag: string; wins: number; points: number };
type ReviewRow = { id: string; gamer_tag?: string; rating: number; comment?: string; owner_reply?: string | null; photo_url?: string | null };
type TournamentRow = { id: string; title: string; game: string; date: string; prizePool: string; entryFee: string; status: string; registeredSlots?: number; maxSlots?: number };

export default function CommunityPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderRow[]>([]);
  const [period, setPeriod] = useState<'all' | 'week' | 'month'>('all');
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [tournaments, setTournaments] = useState<TournamentRow[]>([]);
  const [tournamentStatus, setTournamentStatus] = useState<Record<string, string>>({});
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const query = period === 'all' ? '' : `&period=${period}`;
    fetch(`/api/platform?resource=leaderboard${query}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.leaderboard && setLeaderboard(d.leaderboard));

    fetch('/api/platform?resource=reviews')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.reviews && setReviews(d.reviews));

    fetch('/api/cafe-data')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.tournaments)) {
          setTournaments(d.tournaments.filter((item: TournamentRow) => item.status !== 'completed'));
        }
      });
  }, [period]);

  const registerTournament = async (tournamentId: string) => {
    setTournamentStatus((prev) => ({ ...prev, [tournamentId]: 'Registering…' }));
    const res = await fetch('/api/platform', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'registerTournament', payload: { tournamentId } }),
    });
    const data = await res.json().catch(() => ({}));
    setTournamentStatus((prev) => ({
      ...prev,
      [tournamentId]: res.ok ? 'Registered. See you at the tournament.' : data.error || 'Could not register.',
    }));
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('');
    const res = await fetch('/api/platform', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'createReview', payload: { rating, comment } }),
    });
    if (res.status === 401) {
      setStatus('Please sign in first to submit a review.');
      return;
    }
    if (res.ok) {
      setComment('');
      setStatus('Review submitted!');
      const d = await fetch('/api/platform?resource=reviews').then((r) => r.json());
      if (d?.reviews) setReviews(d.reviews);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col bg-(--bg-paper) text-(--ink-black)">
      <Navbar />
      <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 space-y-10">
        <div>
          <Badge variant="acid">LEADERBOARDS &amp; REVIEWS</Badge>
          <h1 className="font-dela text-3xl mt-2">COMMUNITY</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border-2 border-[#09090B] rounded-xl p-5 shadow-brutal">
            <h2 className="font-dela text-lg flex items-center gap-2 mb-3">
              <Trophy className="w-5 h-5" />
              <span>{period === 'all' ? 'ALL-TIME LEADERBOARD' : period === 'week' ? 'WEEKLY LEADERBOARD' : 'MONTHLY LEADERBOARD'}</span>
            </h2>
            <div className="flex gap-1.5 mb-4" role="tablist" aria-label="Leaderboard period">
              {([['all', 'All time'], ['week', 'This week'], ['month', 'This month']] as const).map(([value, label]) => (
                <Button key={value} size="sm" variant={period === value ? 'acid' : 'secondary'} onClick={() => setPeriod(value)}>{label}</Button>
              ))}
            </div>
            {leaderboard.length === 0 ? (
              <p className="text-xs font-mono-code text-[#09090B]/60">No tournament scores recorded yet.</p>
            ) : (
              <div className="divide-y divide-[#09090B]/15">
                {leaderboard.map((row, idx) => (
                  <div key={row.gamer_tag} className="py-2.5 flex items-center justify-between text-xs font-mono-code">
                    <span className="font-bold">#{idx + 1} {row.gamer_tag}</span>
                    <span>{row.wins} wins · {row.points} pts</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-white border-2 border-[#09090B] rounded-xl p-5 shadow-brutal space-y-3">
              <h3 className="font-dela text-sm uppercase">Upcoming tournaments</h3>
              {tournaments.length === 0 ? (
                <p className="text-xs font-mono-code text-[#09090B]/60">No upcoming tournaments right now.</p>
              ) : tournaments.map((item) => (
                <div key={item.id} className="border-t border-[#09090B]/10 py-2.5 first:border-t-0">
                  <p className="text-sm font-bold">{item.title}</p>
                  <p className="text-xs text-[#09090B]/70">{item.game} · {item.date} · Prize {item.prizePool} · Entry {item.entryFee}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Button size="sm" variant="primary" onClick={() => void registerTournament(item.id)}>Register</Button>
                    {tournamentStatus[item.id] && <span className="text-xs font-bold">{tournamentStatus[item.id]}</span>}
                  </div>
                </div>
              ))}
              <p className="text-xs text-[#09090B]/60">Entry fees are charged to your wallet. Top up at the front desk if needed. Set your gamer tag on your account first.</p>
            </div>

            <form onSubmit={submitReview} className="bg-white border-2 border-[#09090B] rounded-xl p-5 shadow-brutal space-y-3">
              <h2 className="font-dela text-lg flex items-center gap-2">
                <Star className="w-5 h-5" />
                <span>LEAVE A REVIEW</span>
              </h2>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Button key={s} size="sm" variant={rating >= s ? 'acid' : 'secondary'} onClick={() => setRating(s)}>
                    {s}★
                  </Button>
                ))}
              </div>
              <Input label="Comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience..." required />
              {status && <p className="text-xs font-bold">{status}</p>}
              <Button type="submit" variant="primary">Submit Review</Button>
            </form>

            <div className="bg-white border-2 border-[#09090B] rounded-xl p-5 shadow-brutal space-y-3">
              <h3 className="font-dela text-sm uppercase">Recent Reviews</h3>
              {reviews.length === 0 ? (
                <p className="text-xs font-mono-code text-[#09090B]/60">No reviews yet.</p>
              ) : (
                <div className="divide-y divide-[#09090B]/15">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="py-2.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{rev.gamer_tag || 'Player'}</span>
                        <span>{'★'.repeat(rev.rating)}</span>
                      </div>
                      <p className="text-xs text-[#09090B]/80 mt-1">{rev.comment}</p>
                      {rev.photo_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={rev.photo_url} alt="Customer photo" className="mt-2 h-24 w-full rounded-lg border border-[#09090B]/20 object-cover" />
                      )}
                      {rev.owner_reply && <p className="text-xs mt-1.5"><strong>Cafe reply:</strong> {rev.owner_reply}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
