"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  SYNTHETIC_PROFILE_SPECS,
  buildSyntheticProfile,
  compareSyntheticProfiles,
} from "@/lib/psychology/synthetic-profiles";

const BFI_KEYS = [
  "Openness",
  "Conscientiousness",
  "Extraversion",
  "Agreeableness",
  "Neuroticism",
] as const;

export default function ReportComparatorClient() {
  const [leftId, setLeftId] = useState(SYNTHETIC_PROFILE_SPECS[0].id);
  const [rightId, setRightId] = useState(SYNTHETIC_PROFILE_SPECS[1].id);
  const [locale, setLocale] = useState<"en" | "es">("en");

  const left = useMemo(
    () =>
      buildSyntheticProfile(
        SYNTHETIC_PROFILE_SPECS.find((p) => p.id === leftId) || SYNTHETIC_PROFILE_SPECS[0],
        locale
      ),
    [leftId, locale]
  );

  const right = useMemo(
    () =>
      buildSyntheticProfile(
        SYNTHETIC_PROFILE_SPECS.find((p) => p.id === rightId) || SYNTHETIC_PROFILE_SPECS[1],
        locale
      ),
    [rightId, locale]
  );

  const comparison = useMemo(() => compareSyntheticProfiles(left, right), [left, right]);

  return (
    <main className="min-h-screen bg-[#08080B] text-[#FAFAF8] px-6 py-12 md:px-12">
      <div className="max-w-7xl mx-auto space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-violet-300">
              Psypher // Internal Synthetic QA Tool (Noindex · Authorized Environment Only)
            </p>
            <h1 className="font-serif text-3xl md:text-5xl font-normal tracking-tight">
              Report Intelligence Comparator
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl">
              Side-by-side diagnostic comparing live deterministic outputs across synthetic
              54-item profiles — auditing score deltas, evidence citations, identical passages,
              contradictions, and missing-data handling. Paired with the 1,000-profile automated
              Quality Laboratory (`docs/REPORT_QUALITY_LAB.md`).
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setLocale((l) => (l === "en" ? "es" : "en"))}
              className="px-4 py-2 rounded-full border border-white/15 font-mono text-[10px] uppercase tracking-widest hover:border-violet-400 cursor-pointer"
            >
              Locale: {locale.toUpperCase()}
            </button>
            <Link
              href="/report?demo=true"
              className="px-4 py-2 rounded-full bg-[#6D28D9] text-white font-mono text-[10px] uppercase tracking-widest hover:bg-violet-700"
            >
              Sample Dossier
            </Link>
          </div>
        </header>

        {/* Controls */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5 text-xs font-mono uppercase tracking-wider text-zinc-400">
            Profile A
            <select
              value={leftId}
              onChange={(e) => setLeftId(e.target.value)}
              className="rounded-xl bg-[#121218] border border-white/15 px-4 py-3 text-sm font-sans text-white"
            >
              {SYNTHETIC_PROFILE_SPECS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} — {p.description}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-mono uppercase tracking-wider text-zinc-400">
            Profile B
            <select
              value={rightId}
              onChange={(e) => setRightId(e.target.value)}
              className="rounded-xl bg-[#121218] border border-white/15 px-4 py-3 text-sm font-sans text-white"
            >
              {SYNTHETIC_PROFILE_SPECS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} — {p.description}
                </option>
              ))}
            </select>
          </label>
        </section>

        {/* Overlap & Contradiction Diagnostics Banner */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#101016] p-5 space-y-1">
            <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              Identical Sentences
            </div>
            <div className="text-3xl font-mono font-bold text-white">
              {comparison.identicalSentences.length}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#101016] p-5 space-y-1">
            <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              Distinct Interactions
            </div>
            <div className="text-3xl font-mono font-bold text-emerald-400">
              {comparison.distinctInteractionCount}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#101016] p-5 space-y-1">
            <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              Shared Interactions
            </div>
            <div className="text-3xl font-mono font-bold text-violet-300">
              {comparison.sharedInteractionIds.length}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#101016] p-5 space-y-1">
            <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              Contradiction Flags
            </div>
            <div
              className={`text-3xl font-mono font-bold ${
                comparison.contradictionWarnings.length === 0
                  ? "text-emerald-400"
                  : "text-amber-400"
              }`}
            >
              {comparison.contradictionWarnings.length}
            </div>
          </div>
        </section>

        {comparison.identicalSentences.length > 0 && (
          <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-2">
            <h2 className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
              Identical Passage Audit ({comparison.identicalSentences.length})
            </h2>
            <ul className="list-disc pl-5 text-xs text-amber-100/80 space-y-1">
              {comparison.identicalSentences.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Side-by-side comparison */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[left, right].map((profile, idx) => (
            <article
              key={`${profile.spec.id}-${idx}`}
              className="rounded-3xl border border-white/10 bg-[#0F1016] p-7 space-y-6"
            >
              <div className="space-y-2 border-b border-white/10 pb-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                    {idx === 0 ? "Profile A" : "Profile B"} · {profile.spec.id}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {profile.spec.scenarios.length} scenarios
                  </span>
                </div>
                <h2 className="font-serif text-2xl">{profile.spec.label}</h2>
                <p className="text-xs text-zinc-400">{profile.spec.description}</p>
              </div>

              {/* Scores & Provenance */}
              <div className="space-y-2">
                <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  Big Five Scores ({profile.provenance.bigFive})
                </h3>
                <div className="grid grid-cols-5 gap-2 text-center">
                  {BFI_KEYS.map((k) => (
                    <div
                      key={k}
                      className="rounded-xl bg-black/30 border border-white/10 py-2 px-1"
                    >
                      <div className="text-[9px] font-mono text-zinc-400">
                        {k.slice(0, 3).toUpperCase()}
                      </div>
                      <div className="text-sm font-mono font-bold text-white">
                        {profile.report.selfReport.bfi[k]}%
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-2 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                    Attachment: {profile.report.selfReport.attachment.Style}
                  </span>
                  <span className="px-2 py-0.5 rounded-full border border-violet-400/30 bg-violet-500/10 text-violet-200">
                    Wiring (Derived): {profile.report.selfReport.cognitiveWiring}
                  </span>
                  <span className="px-2 py-0.5 rounded-full border border-white/15 bg-white/5 text-zinc-300">
                    Framing: {profile.provenance.responseFraming}
                  </span>
                </div>
              </div>

              {profile.missingDataFlags.length > 0 && (
                <div className="rounded-xl border border-zinc-600/40 bg-zinc-800/40 p-3 text-xs text-zinc-300 space-y-1">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    Missing / Validity Flags
                  </div>
                  {profile.missingDataFlags.map((flag) => (
                    <p key={flag}>{flag}</p>
                  ))}
                </div>
              )}

              {/* Evidence-Traceable Interactions */}
              <div className="space-y-3">
                <h3 className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                  Evidence-Traceable Trait Interactions
                </h3>
                {profile.interactions.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-black/25 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                      <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-200">
                        {item.evidenceCitation}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">{item.observation}</p>
                    <p className="text-[11px] text-emerald-300/90">
                      <strong>Advantage:</strong> {item.advantage}
                    </p>
                    <p className="text-[11px] text-amber-300/90">
                      <strong>Blind spot:</strong> {item.blindSpot}
                    </p>
                    <p className="text-[11px] text-violet-200/90">
                      <strong>7-day experiment:</strong> {item.experiment}
                    </p>
                  </div>
                ))}
              </div>

              {/* Raw generated summary */}
              <div className="space-y-2">
                <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  Executive Summary Output
                </h3>
                <pre className="whitespace-pre-wrap font-sans text-xs text-zinc-300 leading-relaxed rounded-2xl border border-white/10 bg-black/30 p-4 max-h-80 overflow-y-auto">
                  {profile.summary}
                </pre>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
