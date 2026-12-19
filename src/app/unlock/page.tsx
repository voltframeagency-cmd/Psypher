"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Loader2, ArrowRight, Lock } from "lucide-react";

/**
 * PSYPHER UNLOCK: SECURE REPORT ACCESS PORTAL
 * Accepts high-entropy magic-link access tokens or Stripe receipt IDs (pi_... / cs_...).
 * Human-readable clearance codes (e.g. VRTX-88) are display identifiers only.
 */
function UnlockPortalContent() {
  const searchParams = useSearchParams();
  const [inputCode, setInputCode] = useState(() => searchParams.get("token") || "");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    if (sessionId && sessionId.startsWith("cs_")) {
      router.replace(`/checkout?session_id=${encodeURIComponent(sessionId)}`);
    }
  }, [searchParams, router]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const key = inputCode.trim();
    if (!key) return;

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Access denied.");
        return;
      }

      setStatus("success");
      if (data.clearanceCode) {
        localStorage.setItem("psypher_clearance_code", data.clearanceCode);
      }

      setTimeout(() => {
        router.push(data.url);
      }, 900);
    } catch {
      setStatus("error");
      setMessage("System failure. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-[#FDFDFD] text-[#0A0A0A] flex flex-col items-center justify-center p-6 relative">
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,1) 0.5px, transparent 0.5px), linear-gradient(90deg, rgba(0,0,0,1) 0.5px, transparent 0.5px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="w-full max-w-md space-y-10 relative z-10">
        <div className="space-y-4 text-center">
          <div className="w-16 h-16 bg-black/5 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-black/5">
            <Lock className="w-6 h-6 text-[#6D28D9]" />
          </div>

          <h1 className="text-[10px] tracking-[0.55em] font-black uppercase text-[#6D28D9]">
            Dossier_Access_Portal
          </h1>

          <p className="text-3xl font-black tracking-tight text-balance leading-none">
            Open Your Dossier
          </p>

          <p className="text-[11px] text-black/50 font-mono tracking-tight leading-relaxed max-w-xs mx-auto py-3 border-y border-black/5">
            Enter your private access token from your email or your Stripe receipt ID (pi_...).
            <br />
            <span className="text-black/35">
              Short reference codes (e.g. VRTX-88) are display identifiers only.
            </span>
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-6">
          <div className="relative group">
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="Access token or Stripe receipt ID (pi_...)"
              autoComplete="off"
              spellCheck={false}
              required
              className="w-full h-16 bg-black/[0.02] border-b-2 border-black/10 px-5 pr-12 font-mono text-xs placeholder:text-black/30 focus:outline-none focus:border-[#6D28D9] transition-all group-hover:bg-black/[0.04] text-center tracking-wider"
            />
            <div className="absolute top-1/2 -translate-y-1/2 right-4">
              {status === "loading" && (
                <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
              )}
              {status === "success" && (
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={status === "loading" || status === "success"}
            className="w-full h-14 bg-black text-white hover:bg-[#6D28D9] transition-colors font-mono text-xs uppercase tracking-widest font-black rounded-xl flex items-center justify-center gap-3 disabled:opacity-50"
          >
            <span>Verify &amp; Open Dossier</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {status === "error" && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
            <p className="text-[11px] font-mono text-red-600 text-center leading-relaxed">
              {message}
            </p>
          </div>
        )}

        <div className="text-center space-y-2">
          <Link
            href="/restore"
            className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#6D28D9] hover:underline"
          >
            Lost your link? Request magic-link restoration →
          </Link>
        </div>
      </div>

      <div className="absolute bottom-10 text-[8px] tracking-[0.4em] text-black/20 uppercase font-mono">
        Psypher Psychometric Intelligence Platform
      </div>
    </main>
  );
}

export default function UnlockPortal() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#FDFDFD] text-[#0A0A0A] flex flex-col items-center justify-center p-6">
          <Loader2 className="w-8 h-8 animate-spin text-[#6D28D9]" />
        </main>
      }
    >
      <UnlockPortalContent />
    </Suspense>
  );
}
