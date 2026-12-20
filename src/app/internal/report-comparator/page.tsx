import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { isInternalToolAuthorized } from "@/lib/internal-access";
import ReportComparatorClient from "@/components/internal/ReportComparatorClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Psypher Internal QA — Report Comparator",
  robots: { index: false, follow: false },
};

export default function ReportComparatorPage() {
  if (!isInternalToolAuthorized()) {
    return (
      <main className="min-h-screen bg-[#08080B] text-[#FAFAF8] flex items-center justify-center px-6">
        <div className="max-w-lg w-full border border-white/10 bg-[#0F1020]/70 rounded-2xl p-10 space-y-5">
          <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-violet-300">
            Psypher // Access Policy
          </p>
          <h1 className="font-serif text-3xl font-normal tracking-tight">
            Internal QA Tool Restricted
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            The synthetic Report Intelligence Comparator is restricted to development and
            explicitly authorized internal QA environments (`PSYPHER_ENABLE_INTERNAL_TOOLS=true`).
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/report?demo=true"
              className="px-5 py-2.5 rounded-full bg-[#6D28D9] text-white text-xs font-mono uppercase tracking-widest hover:bg-violet-600 transition-colors"
            >
              Inspect Public Sample
            </Link>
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

  return <ReportComparatorClient />;
}
