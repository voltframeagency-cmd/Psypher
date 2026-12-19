import Link from "next/link";

export const metadata = {
  title: "Privacy Policy (Draft) — Psypher",
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] text-[#08080B] px-6 py-16 md:py-24">
      <article className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-3 border-b border-black/10 pb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-mono text-[10px] tracking-[0.2em] uppercase">
            Draft — For Qualified Legal Review
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs font-mono text-zinc-500">
            Last updated: 2026-12-19 · Entity details pending founder registration
          </p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">1. Data Controller (Pending)</h2>
          <p>
            <code>[LEGAL_ENTITY_NAME]</code>, <code>[REGISTERED_ADDRESS]</code>, contact:{" "}
            <code>[SUPPORT_EMAIL]</code>. Do not deploy commercially until these placeholders are
            verified and approved by qualified legal counsel.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">2. Information Processed</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Self-reported questionnaire responses and optional scenario selections.</li>
            <li>Email address provided during Stripe checkout for magic-link delivery and recovery.</li>
            <li>Stripe Checkout session and payment intent identifiers (card details are processed directly by Stripe, never stored by Psypher).</li>
            <li>Signed HttpOnly session cookies used solely for report authorization and assessment ownership checks.</li>
          </ul>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">3. Security & Non-Indexing</h2>
          <p>
            Bearer tokens and one-time recovery links are stored as SHA-256 digests. Private routes
            (<code>/report</code>, <code>/unlock</code>, <code>/restore</code>, <code>/checkout</code>,{" "}
            <code>/api/*</code>) send <code>X-Robots-Tag: noindex, nofollow, noarchive</code>. No
            third-party advertising trackers are active without explicit consent.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">4. Retention & Deletion Rights</h2>
          <p>
            Default retention target is <code>180 days</code> (configurable in database schema via{" "}
            <code>retention_until</code>). Authorized report holders may request immediate soft-deletion
            and revocation via <code>POST /api/privacy/delete</code>. GDPR/UK GDPR rights (access,
            rectification, erasure, restriction, portability) will be handled via{" "}
            <code>[PRIVACY_EMAIL]</code>.
          </p>
        </section>

        <div className="pt-8 border-t border-black/10 flex flex-wrap gap-4 text-xs font-mono uppercase tracking-widest">
          <Link href="/" className="underline hover:text-[#6D28D9]">Home</Link>
          <Link href="/terms" className="underline hover:text-[#6D28D9]">Terms</Link>
          <Link href="/refunds" className="underline hover:text-[#6D28D9]">Refunds</Link>
        </div>
      </article>
    </main>
  );
}
