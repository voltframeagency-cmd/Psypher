"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Lock,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Mail,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_PAID_TIER,
  PRICING_TEST_MODE_BANNER,
  PRICING_TIERS,
  PricingTierId,
  getActivePricingProfileId,
  resolvePricingTier,
} from "@/config/pricing";

const DISPLAY_TIER_ORDER: PricingTierId[] =
  getActivePricingProfileId() === "candidate_d_29_39"
    ? ["dossier", "executive"]
    : getActivePricingProfileId() === "candidate_a_19"
    ? ["dossier", "executive"]
    : ["core", "dossier", "executive"];

interface VerifiedFulfillment {
  verified: boolean;
  assessmentId: string;
  tier: PricingTierId;
  tierName: string;
  clearanceCode: string;
  accessToken: string;
  expiresAt: string;
  email: string | null;
  emailSent: boolean;
  reportUrl: string;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const sessionId = searchParams.get("session_id");
  const canceled = searchParams.get("canceled") === "true";
  const initialAssessmentId = searchParams.get("assessmentId") || searchParams.get("id");
  const initialTier = resolvePricingTier(searchParams.get("tier"))?.id || DEFAULT_PAID_TIER;

  const [selectedTier, setSelectedTier] = useState<PricingTierId>(initialTier);
  const [assessmentId, setAssessmentId] = useState<string | null>(initialAssessmentId);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [verifying, setVerifying] = useState(Boolean(sessionId));
  const [verifiedData, setVerifiedData] = useState<VerifiedFulfillment | null>(null);

  // Sync tier selection from URL
  useEffect(() => {
    const resolved = resolvePricingTier(searchParams.get("tier"));
    if (resolved) setSelectedTier(resolved.id);
    if (initialAssessmentId) setAssessmentId(initialAssessmentId);
  }, [searchParams, initialAssessmentId]);

  // Verify Stripe Checkout session server-side when redirected back with ?session_id=cs_...
  useEffect(() => {
    if (!sessionId) return;
    let active = true;

    const verify = async () => {
      setVerifying(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/checkout/verify?session_id=${encodeURIComponent(sessionId)}`
        );
        const data = await res.json();
        if (!active) return;

        if (!res.ok || !data.verified) {
          setError(data.error || "Unable to verify payment session.");
          setVerifying(false);
          return;
        }

        setVerifiedData(data as VerifiedFulfillment);
        if (data.clearanceCode) {
          localStorage.setItem("psypher_clearance_code", data.clearanceCode);
        }
      } catch {
        if (active) setError("Network error while verifying payment.");
      } finally {
        if (active) setVerifying(false);
      }
    };

    verify();
    return () => {
      active = false;
    };
  }, [sessionId]);

  const ensureAssessmentId = async (): Promise<string | null> => {
    if (assessmentId) return assessmentId;

    const rawAnswers = sessionStorage.getItem("psypher_answers");
    if (!rawAnswers) return null;

    const parsedAnswers = JSON.parse(rawAnswers) as Record<string, unknown>;
    const saveRes = await fetch("/api/assessment/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: parsedAnswers, tier: selectedTier }),
    });
    const saveData = await saveRes.json();
    if (!saveRes.ok || !saveData.id) {
      throw new Error(saveData.error || "Unable to save your assessment session.");
    }
    setAssessmentId(saveData.id);
    return saveData.id;
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const id = await ensureAssessmentId();
      if (!id) {
        setError(
          "No completed assessment found in this session. Start the quick assessment first to personalize your dossier."
        );
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentId: id,
          tier: selectedTier,
          email: email.trim() || undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.url) {
        setError(data.error || "Unable to initialize Stripe Checkout.");
        setSubmitting(false);
        return;
      }

      window.location.href = data.url;
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Payment initialization failed."
      );
      setSubmitting(false);
    }
  };

  const activeTier = PRICING_TIERS[selectedTier];

  // --- POST-PURCHASE SERVER-VERIFIED CONFIRMATION ---
  if (sessionId) {
    return (
      <main className="min-h-screen bg-[#07070A] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-xl bg-[#0D0D14] border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl space-y-8 text-center">
          {verifying ? (
            <div className="py-12 space-y-4 flex flex-col items-center">
              <Loader2 className="w-10 h-10 animate-spin text-purple-400" />
              <p className="text-xs font-mono uppercase tracking-[0.35em] text-zinc-400">
                Verifying Payment Server-Side...
              </p>
            </div>
          ) : verifiedData ? (
            <>
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8 text-emerald-400" />
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-mono uppercase tracking-[0.4em] text-purple-300">
                  Payment Verified · Access Issued
                </p>
                <h1
                  className="text-3xl md:text-4xl font-normal tracking-tight text-white"
                  style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
                >
                  Your {verifiedData.tierName} is Unlocked
                </h1>
              </div>

              <div className="bg-black/40 border border-white/10 rounded-2xl p-6 space-y-4 text-left">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-zinc-500">
                    Visual Reference ID (Display Only)
                  </span>
                  <span className="font-mono text-sm font-bold text-white tracking-widest">
                    {verifiedData.clearanceCode}
                  </span>
                </div>
                <div className="border-t border-white/10 pt-4 space-y-2">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.25em] text-zinc-500">
                    Private Magic-Link Delivery
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed flex items-start gap-2">
                    <Mail className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span>
                      {verifiedData.emailSent && verifiedData.email
                        ? `Sent to ${verifiedData.email}. Keep that email for future access.`
                        : "Save the direct dossier link below — your access token is a high-entropy bearer credential."}
                    </span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => router.push(verifiedData.reportUrl)}
                className="w-full py-5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-mono text-xs font-bold uppercase tracking-[0.25em] rounded-full flex items-center justify-center gap-3 transition-all shadow-[0_0_30px_rgba(109,40,217,0.35)]"
              >
                Open Personal Intelligence Dossier
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                Access Window: Valid Through{" "}
                {new Date(verifiedData.expiresAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </>
          ) : (
            <div className="space-y-6 py-6">
              <p className="text-sm text-red-400 font-mono">{error || "Payment could not be verified."}</p>
              <Link
                href="/checkout"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-xs font-mono uppercase tracking-widest"
              >
                Return to Checkout
              </Link>
            </div>
          )}
        </div>
      </main>
    );
  }

  // --- LOCKED SINGLE-PAGE DARK CHECKOUT (NO GLOBAL NAV / FOOTER) ---
  return (
    <main className="min-h-screen bg-[#07070A] text-white flex flex-col justify-center py-12 px-6">
      <div className="max-w-6xl w-full mx-auto space-y-12">
        {/* Minimal Brand Mark Only — Zero Navigation Links */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 text-[9px] font-mono uppercase tracking-[0.35em] text-purple-300">
            <Lock className="w-3 h-3" />
            One-Time Purchase · No Subscription
          </div>
          <h1
            className="text-4xl md:text-6xl font-normal tracking-tight text-white"
            style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
          >
            Unlock Your Personal Intelligence Dossier
          </h1>
          <p className="text-sm text-zinc-400 max-w-xl mx-auto">
            Select your dossier depth below. Payment is verified server-side via Stripe, and a private high-entropy access link is issued immediately.
          </p>
        </div>

        {canceled && (
          <div className="max-w-xl mx-auto p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-center text-xs font-mono text-amber-200">
            Checkout was canceled — no charge was made. Your selection is ready when you are.
          </div>
        )}

        {/* Configurable Tier Grid (2 options for Model D/A, 3 options for Model B/C/Legacy) */}
        <div
          className={cn(
            "grid grid-cols-1 gap-6 items-stretch",
            DISPLAY_TIER_ORDER.length === 2
              ? "lg:grid-cols-2 max-w-4xl mx-auto w-full"
              : "lg:grid-cols-3"
          )}
        >
          {DISPLAY_TIER_ORDER.map((id) => {
            const tier = PRICING_TIERS[id];
            const isSelected = selectedTier === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedTier(id)}
                className={cn(
                  "text-left p-8 rounded-3xl border transition-all duration-300 flex flex-col justify-between relative overflow-hidden",
                  tier.highlighted
                    ? isSelected
                      ? "bg-[#110D1F] border-purple-500 shadow-[0_0_50px_rgba(109,40,217,0.28)]"
                      : "bg-[#0F0C19] border-purple-500/40"
                    : isSelected
                      ? "bg-[#111117] border-white/40"
                      : "bg-[#0B0B10] border-white/10 hover:border-white/25"
                )}
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] font-mono uppercase tracking-[0.3em] text-zinc-400">
                      {tier.anchorLabel}
                    </span>
                    {tier.highlighted && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-600/30 border border-purple-400/40 text-[8px] font-mono font-bold uppercase tracking-widest text-purple-200">
                        <Sparkles className="w-2.5 h-2.5" />
                        Recommended
                      </span>
                    )}
                  </div>

                  <div>
                    <h2
                      className="text-2xl text-white font-normal tracking-tight mb-2"
                      style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
                    >
                      {tier.name}
                    </h2>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-semibold tabular-nums text-white">
                        {tier.priceLabel}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                        one-time
                      </span>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-zinc-400">
                    {tier.description}
                  </p>

                  <ul className="space-y-2.5 pt-2">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-[11px] text-zinc-200"
                      >
                        <Check
                          className={cn(
                            "w-3.5 h-3.5 shrink-0 mt-0.5",
                            tier.highlighted ? "text-purple-400" : "text-zinc-400"
                          )}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8 mt-8 border-t border-white/10 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest">
                  <span className={isSelected ? "text-purple-300 font-bold" : "text-zinc-500"}>
                    {isSelected ? "Selected Tier" : "Choose Tier"}
                  </span>
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full border flex items-center justify-center",
                      isSelected
                        ? "border-purple-400 bg-purple-500"
                        : "border-zinc-600"
                    )}
                  >
                    {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Locked Payment Submission Panel + Nano Banana Vault Medallion */}
        <div className="max-w-4xl mx-auto w-full bg-[#0C0C12] border border-white/10 rounded-3xl p-8 md:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4 flex flex-col items-center text-center space-y-3">
            <div className="relative w-40 h-40 rounded-2xl overflow-hidden border border-white/10 shadow-xl">
              <Image
                src="/assets/prestige/moment-dossier-vault.jpg"
                alt="Psypher Personal Intelligence Dossier Vault"
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>
            <p className="text-[9px] font-mono uppercase tracking-[0.25em] text-zinc-500">
              Private Bearer Access
            </p>
          </div>

          <form
            onSubmit={handleCheckoutSubmit}
            className="md:col-span-8 space-y-5"
          >
            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-medium text-white">
                  {activeTier.name}
                </h3>
                <span className="text-2xl font-semibold tabular-nums text-purple-300">
                  {activeTier.priceLabel}
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Enter your email for magic-link delivery and Stripe receipt confirmation.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="checkout-email"
                className="block text-[9px] font-mono uppercase tracking-[0.25em] text-zinc-400"
              >
                Delivery Email
              </label>
              <input
                id="checkout-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                required
                className="w-full h-13 px-4 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 space-y-2">
                <p>{error}</p>
                {!assessmentId && (
                  <Link
                    href={`/assessment?tier=${selectedTier}`}
                    className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-white underline"
                  >
                    Start Assessment Now <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-14 rounded-full bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-50 text-white font-mono text-xs font-bold uppercase tracking-[0.22em] flex items-center justify-center gap-3 transition-all shadow-[0_0_24px_rgba(109,40,217,0.35)]"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connecting to Stripe...
                </>
              ) : (
                <>
                  Continue to Stripe — {activeTier.priceLabel}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] font-mono uppercase tracking-widest text-zinc-500">
              <span>Server-Verified Fulfillment</span>
              <span>One-Time Payment</span>
              <span>Encrypted via Stripe</span>
            </div>
            <p className="text-[9px] font-mono uppercase tracking-widest text-purple-300/80 text-center pt-1">
              {PRICING_TEST_MODE_BANNER}
            </p>
          </form>
        </div>

        <footer className="max-w-4xl mx-auto w-full pt-8 pb-4 flex flex-wrap items-center justify-center gap-6 text-[10px] font-mono uppercase tracking-widest text-zinc-500">
          <Link href="/privacy" className="hover:text-zinc-200 transition-colors">Privacy (Draft)</Link>
          <Link href="/terms" className="hover:text-zinc-200 transition-colors">Terms (Draft)</Link>
          <Link href="/refunds" className="hover:text-zinc-200 transition-colors">Refunds (Draft)</Link>
          <Link href="/restore" className="hover:text-zinc-200 transition-colors">Restore Access</Link>
        </footer>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#07070A] text-white flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
