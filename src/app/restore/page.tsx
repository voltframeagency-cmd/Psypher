"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Loader2, ArrowRight, ShieldCheck } from "lucide-react";

/**
 * PSYPHER RESTORE: MAGIC-LINK RECOVERY INTERFACE
 * Emails a private high-entropy bearer link to the Stripe receipt address.
 */
export default function RestorePage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to process recovery request.");
        return;
      }

      setStatus("success");
      setMessage(
        data.message ||
          "If a completed dossier matches that email, a private access link has been sent."
      );
    } catch {
      setStatus("error");
      setMessage("An unexpected error occurred. Please try again.");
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
          <div className="w-12 h-12 bg-black/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-6 h-6 text-[#6D28D9]" />
          </div>
          <h1 className="text-[11px] tracking-[0.6em] font-black uppercase text-[#6D28D9]">
            Dossier_Restoration
          </h1>
          <p className="text-3xl font-bold tracking-tight text-balance">
            Restore Your Personal Intelligence Dossier
          </p>
          <p className="text-xs text-black/50 font-mono tracking-tight leading-relaxed max-w-xs mx-auto">
            Enter the email associated with your Stripe receipt. We will send a private magic-link URL.
          </p>
        </div>

        <form onSubmit={handleRestore} className="space-y-6">
          <div className="relative group">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              required
              className="w-full h-16 bg-black/[0.02] border-b border-black/10 px-6 pr-12 font-mono text-sm placeholder:text-black/25 focus:outline-none focus:border-[#6D28D9] transition-all group-hover:bg-black/[0.04]"
            />
            <div className="absolute top-1/2 -translate-y-1/2 right-5">
              <Search className="w-4 h-4 text-black/25 group-focus-within:text-[#6D28D9] transition-colors" />
            </div>
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full h-14 bg-[#0A0A0A] text-[#FDFDFD] text-[10px] tracking-[0.35em] font-black uppercase flex items-center justify-center gap-3 hover:bg-[#6D28D9] transition-all disabled:bg-black/20 rounded-xl"
          >
            {status === "loading" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending Magic Link
              </>
            ) : (
              <>
                Send Access Link
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {status === "success" && (
          <div className="p-6 bg-[#6D28D9]/5 border border-[#6D28D9]/15 rounded-xl space-y-2">
            <p className="text-xs font-mono text-[#6D28D9] font-bold text-center leading-relaxed">
              {message}
            </p>
          </div>
        )}

        {status === "error" && (
          <p className="text-[11px] font-mono text-red-600 text-center font-bold">
            {message}
          </p>
        )}

        <div className="text-center">
          <Link
            href="/unlock"
            className="text-[10px] font-mono uppercase tracking-[0.25em] text-black/40 hover:text-[#6D28D9]"
          >
            ← Have a token or receipt ID? Go to /unlock
          </Link>
        </div>
      </div>

      <div className="absolute bottom-10 text-[8px] tracking-[0.4em] text-black/20 uppercase font-mono">
        Psypher Psychometric Intelligence Platform
      </div>
    </main>
  );
}
