'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function ClinicReviewPage({ params }: { params: { slug: string } }) {
  const [business, setBusiness] = useState<any>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [patientName, setPatientName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBusiness() {
      const { data } = await supabase
        .from('businesses')
        .select('*')
        .eq('slug', params.slug)
        .single();
      setBusiness(data);
      setLoading(false);
    }
    fetchBusiness();
  }, [params.slug]);

  async function handleRate(stars: number) {
    setRating(stars);
    if (!business) return;

    await supabase.from('feedback_events').insert({
      business_id: business.id,
      rating: stars,
      routed_to: stars >= 4 ? 'google' : 'private',
    });

    if (stars >= 4) {
      window.location.href = business.google_review_url;
    }
  }

  async function handleSendPrivate(e: React.FormEvent) {
    e.preventDefault();
    if (!business || !rating) return;

    await supabase.from('private_feedback').insert({
      business_id: business.id,
      rating,
      comment,
      patient_name: patientName || null,
      contact_info: contactInfo || null,
    });

    setSubmitted(true);
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!business) return <div className="min-h-screen flex items-center justify-center">Business not found.</div>;

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 text-center shadow-sm">
        <p className="text-xs uppercase tracking-wider font-semibold text-teal-700 bg-teal-50 inline-block px-3 py-1 rounded-full">
          {business.niche === 'salon' ? 'Salon Feedback' : 'Dental Patient Feedback'}
        </p>
        <h1 className="text-2xl font-bold text-slate-900 mt-3">{business.name}</h1>
        <p className="text-slate-600 mt-1">How was your visit with us today?</p>

        <div className="flex justify-center gap-2 my-6">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleRate(n)}
              className={`w-12 h-12 rounded-xl text-2xl font-bold transition ${
                rating && n <= rating
                  ? 'bg-amber-400 text-white'
                  : 'bg-slate-100 text-slate-400 hover:bg-amber-100'
              }`}
            >
              ★
            </button>
          ))}
        </div>

        {rating && rating <= 3 && !submitted && (
          <form onSubmit={handleSendPrivate} className="text-left space-y-3 border-t pt-4">
            <p className="text-sm font-medium text-slate-800">
              Sorry your experience wasn&apos;t 5 stars. Share details privately with our team:
            </p>
            <textarea
              required
              rows={3}
              placeholder="How can we improve?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Your name (optional)"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Email or phone (optional)"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full bg-slate-900 text-white font-semibold py-2.5 rounded-lg hover:bg-slate-800"
            >
              Send Private Feedback
            </button>
          </form>
        )}

        {submitted && (
          <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl text-sm font-medium">
            Thank you. Your private feedback has been received.
          </div>
        )}
      </div>
    </main>
  );
}
