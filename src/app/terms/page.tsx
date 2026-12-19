import Link from "next/link";

export const metadata = {
  title: "Terms of Service (Draft) — Psypher",
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] text-[#08080B] px-6 py-16 md:py-24">
      <article className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-3 border-b border-black/10 pb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-mono text-[10px] tracking-[0.2em] uppercase">
            Draft — For Qualified Legal Review
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs font-mono text-zinc-500">
            Last updated: 2026-12-19 · Governing law pending counsel review
          </p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">1. Non-Clinical Service Scope</h2>
          <p>
            Psypher provides educational self-reflection reports based on self-reported questionnaires
            and structured scenarios. Psypher is <strong>not</strong> a medical, clinical, psychological,
            legal, or employment-selection diagnostic service and does not replace qualified healthcare
            professionals.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">2. Eligibility & Consent</h2>
          <p>
            Users must be at least <code>18 years old</code> (or age of digital consent under applicable
            law). Comparative/compatibility features require informed voluntary participation from both
            individuals.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">3. One-Time Digital Purchases</h2>
          <p>
            Paid reports are sold as one-time purchases (no recurring subscriptions). Access is granted
            via a private link and signed HttpOnly session cookie. Keep private access links
            confidential.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">4. Operator Details (Pending)</h2>
          <p>
            <code>[LEGAL_ENTITY_NAME]</code> · <code>[GOVERNING_JURISDICTION]</code> · Support:{" "}
            <code>[SUPPORT_EMAIL]</code>.
          </p>
        </section>

        <div className="pt-8 border-t border-black/10 flex flex-wrap gap-4 text-xs font-mono uppercase tracking-widest">
          <Link href="/" className="underline hover:text-[#6D28D9]">Home</Link>
          <Link href="/privacy" className="underline hover:text-[#6D28D9]">Privacy</Link>
          <Link href="/refunds" className="underline hover:text-[#6D28D9]">Refunds</Link>
        </div>
      </article>
    </main>
  );
}
