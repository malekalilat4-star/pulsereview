'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Business = {
  id: string;
  name: string;
  slug: string;
  google_review_url?: string | null;
};

export default function ClinicReviewPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? 'smile-dental-london';

  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadBusiness() {
      setLoading(true);
      const { data } = await supabase
        .from('businesses')
        .select('*')
        .eq('slug', slug)
        .single();

      if (data) {
        setBusiness(data);
      } else {
        setBusiness({
          id: 'demo',
          name: 'Smile Dental London',
          slug,
        });
      }
      setLoading(false);
    }

    loadBusiness();
  }, [slug]);

  async function handleRatingSelect(stars: number) {
    setRating(stars);
    setErrorMsg(null);

    await supabase.from('feedback_events').insert({
      business_slug: slug,
      rating: stars,
      channel: stars >= 4 ? 'public_prompt' : 'private_form',
    });
  }

  async function handlePrivateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;

    const { error } = await supabase.from('private_feedback').insert({
      business_slug: slug,
      rating: rating ?? 2,
      comment: message.trim(),
    });

    if (error) {
      setErrorMsg('Could not send feedback. Please try again.');
      return;
    }

    setSubmitted(true);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-12">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          PulseReview
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">
          {loading ? 'Loading...' : business?.name ?? 'Smile Dental London'}
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          How was your visit today? Tap a star rating to share your experience.
        </p>

        <div className="mt-6 flex items-center gap-3">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => handleRatingSelect(star)}
              className={`h-12 w-12 rounded-xl border text-lg font-bold transition ${
                rating === star
                  ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                  : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-slate-500'
              }`}
            >
              {star}★
            </button>
          ))}
        </div>

        {rating !== null && rating >= 4 && (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <p className="text-sm font-medium text-emerald-200">
              Glad you had a great visit! Would you like to leave a public review?
            </p>
            <a
              href={business?.google_review_url || 'https://www.google.com'}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Continue to Public Review
            </a>
          </div>
        )}

        {rating !== null && rating < 4 && !submitted && (
          <form onSubmit={handlePrivateSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-200">
                Tell us how we can improve privately
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share what happened during your appointment..."
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            {errorMsg && <p className="text-sm text-rose-400">{errorMsg}</p>}
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Send Private Feedback
            </button>
          </form>
        )}

        {submitted && (
          <div className="mt-6 rounded-xl border border-slate-700 bg-slate-800/80 p-4 text-sm text-slate-200">
            Thank you. Your private feedback has been sent to the clinic team.
          </div>
        )}
      </div>
    </main>
  );
}
