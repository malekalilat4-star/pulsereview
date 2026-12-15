import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-xl bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full">
          PulseReview • UK &amp; US Clinics &amp; Salons
        </span>
        <h1 className="text-3xl font-bold text-slate-900 mt-4">
          More 5-Star Google Reviews. Fewer Public Complaints.
        </h1>
        <p className="text-slate-600 mt-3">
          Send happy 4–5 star visitors straight to Google Reviews, and route 1–3 star feedback to a private inbox first.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/r/smile-dental-london"
            className="bg-teal-600 text-white font-semibold px-5 py-3 rounded-xl hover:bg-teal-700"
          >
            Test Live Demo (/r/smile-dental-london)
          </Link>
        </div>
      </div>
    </main>
  );
}
