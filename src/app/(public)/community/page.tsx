'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Trophy, Star } from 'lucide-react';

export default function CommunityPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetch('/api/platform?resource=leaderboard')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.leaderboard && setLeaderboard(d.leaderboard));

    fetch('/api/platform?resource=reviews')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.reviews && setReviews(d.reviews));
  }, []);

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
            <h2 className="font-dela text-lg flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5" />
              <span>OVERALL LEADERBOARD</span>
            </h2>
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
