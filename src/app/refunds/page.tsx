import Link from "next/link";

export const metadata = {
  title: "Refund Policy (Draft) — Psypher",
  robots: { index: false, follow: false },
};

export default function RefundsPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] text-[#08080B] px-6 py-16 md:py-24">
      <article className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-3 border-b border-black/10 pb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-mono text-[10px] tracking-[0.2em] uppercase">
            Draft — For Qualified Legal Review
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight">
            Refund Policy
          </h1>
          <p className="text-xs font-mono text-zinc-500">
            Last updated: 2026-12-19 · EU/UK digital-content waiver terms pending review
          </p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">1. Transparent One-Time Billing</h2>
          <p>
            Psypher charges a single one-time fee per report tier. There are no automatic renewals,
            trial-to-subscription conversions, or hidden recurring fees.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">2. Refund Requests & Access Revocation</h2>
          <p>
            To request a refund within <code>[REFUND_WINDOW_DAYS]</code> days of purchase, contact{" "}
            <code>[SUPPORT_EMAIL]</code> with your Stripe receipt email or payment reference (never
            send your private access link). When a refund or chargeback is processed in Stripe, report
            access is revoked automatically via our verified webhook handler.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-zinc-700">
          <h2 className="text-lg font-semibold text-[#08080B]">3. Statutory Consumer Rights</h2>
          <p>
            Nothing in this draft policy restricts statutory consumer rights applicable in your
            jurisdiction (including EU/UK distance-selling rules where applicable). Confirm exact
            wording with qualified counsel prior to commercial launch.
          </p>
        </section>

        <div className="pt-8 border-t border-black/10 flex flex-wrap gap-4 text-xs font-mono uppercase tracking-widest">
          <Link href="/" className="underline hover:text-[#6D28D9]">Home</Link>
          <Link href="/privacy" className="underline hover:text-[#6D28D9]">Privacy</Link>
          <Link href="/terms" className="underline hover:text-[#6D28D9]">Terms</Link>
        </div>
      </article>
    </main>
  );
}
