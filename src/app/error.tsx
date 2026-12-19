"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Psypher Error Boundary]", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#08080B] text-[#FAFAF8] flex items-center justify-center px-6">
      <div className="max-w-lg w-full border border-white/10 bg-[#0F1020]/70 rounded-2xl p-10 space-y-6">
        <p className="font-mono text-[11px] tracking-[0.3em] uppercase text-violet-400">
          Psypher // Runtime Recovery
        </p>
        <h1 className="font-serif text-3xl font-normal tracking-tight">
          We hit an unexpected interruption.
        </h1>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Your saved assessment data and private session remain protected. Try reloading this view or return to the homepage.
        </p>
        {error.digest && (
          <p className="font-mono text-[10px] text-zinc-500">
            Ref: {error.digest}
          </p>
        )}
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="px-5 py-2.5 rounded-full bg-[#6D28D9] text-white text-xs font-mono uppercase tracking-widest hover:bg-violet-600 transition-colors cursor-pointer"
          >
            Retry View
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full border border-white/15 text-zinc-200 text-xs font-mono uppercase tracking-widest hover:border-white/40 transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
