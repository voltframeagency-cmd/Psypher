"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { isModularExperimentalEnabled } from "@/lib/psychology/modular/flags";
import {
  MODULAR_REGISTRY,
  canReuseResponses,
  type PsychometricModuleDefinition,
} from "@/lib/psychology/modular/registry";
import {
  clearModuleProgress,
  loadModuleProgress,
  saveModuleProgress,
  scoreModularResponses,
} from "@/lib/psychology/modular/engine";
import { MODULE_SAMPLE_ITEMS } from "@/lib/psychology/modular/items";

const MODULE_IDS = Object.keys(MODULAR_REGISTRY) as PsychometricModuleDefinition["id"][];

export default function ModularExperimentalPage() {
  const enabled = isModularExperimentalEnabled();
  const [selectedId, setSelectedId] =
    useState<PsychometricModuleDefinition["id"]>("ipip-50-v1");
  const [responses, setResponses] = useState<Record<string, number>>(() => {
    if (typeof window === "undefined") return {};
    return loadModuleProgress("ipip-50-v1")?.responses ?? {};
  });
  const [notice, setNotice] = useState<string | null>(null);

  const def = MODULAR_REGISTRY[selectedId];
  const items = MODULE_SAMPLE_ITEMS[selectedId] || [];
  const snapshot = useMemo(
    () => scoreModularResponses(selectedId, responses),
    [selectedId, responses]
  );

  if (!enabled) {
    return (
      <main className="min-h-screen bg-[#08080B] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl border border-white/10 bg-[#101016] p-8 text-center space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-violet-300">
            Development Feature Flag Off
          </p>
          <h1 className="font-serif text-3xl font-normal">
            Experimental Modular Track Disabled
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            The IPIP-50 and IPIP-NEO-120 modular assessment prototype is strictly disabled in
            production builds while licensing and scientific validation remain under review.
          </p>
          <Link
            href="/assessment"
            className="inline-flex px-6 py-3 rounded-full bg-[#6D28D9] text-white text-xs font-mono uppercase tracking-widest"
          >
            Open Active Assessment
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#08080B] text-[#FAFAF8] px-6 py-12 md:px-12">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="space-y-2 border-b border-white/10 pb-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-300">
            Experimental Dev-Only Prototype // Production Scoring Untouched
          </p>
          <h1 className="font-serif text-4xl">Modular Assessment Workbench</h1>
          <p className="text-sm text-zinc-400">
            Can IPIP-50 responses be reused inside IPIP-NEO-120?{" "}
            <strong className="text-white">
              {canReuseResponses("ipip-50-v1", "ipip-neo-120-v1") ? "YES" : "NO (blocked by registry policy)"}
            </strong>
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {MODULE_IDS.map((id) => {
            const m = MODULAR_REGISTRY[id];
            const active = selectedId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSelectedId(id);
                  setResponses(loadModuleProgress(id)?.responses ?? {});
                  setNotice(null);
                }}
                className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer ${
                  active
                    ? "border-violet-500 bg-violet-500/10"
                    : "border-white/10 bg-[#101016] hover:border-white/25"
                }`}
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-violet-300">
                  {m.id} · v{m.version}
                </div>
                <div className="text-sm font-semibold mt-1">{m.title}</div>
                <div className="text-[11px] text-zinc-400 mt-1">
                  {m.itemCount} items · ~{m.estimatedMinutes} min
                </div>
              </button>
            );
          })}
        </div>

        <section className="rounded-3xl border border-white/10 bg-[#0F1016] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl">{def.title}</h2>
              <p className="text-xs text-zinc-400">
                Key: {def.scoringKeyVersion} · License: {def.licenseStatus} · Digest:{" "}
                <code className="text-violet-300">{snapshot.reproducibilityDigest}</code>
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  saveModuleProgress(selectedId, responses);
                  setNotice("Saved progress locally.");
                }}
                className="px-4 py-2 rounded-full bg-[#6D28D9] text-white text-[10px] font-mono uppercase tracking-wider cursor-pointer"
              >
                Save Progress
              </button>
              <button
                type="button"
                onClick={() => {
                  clearModuleProgress(selectedId);
                  setResponses({});
                  setNotice("Cleared saved progress.");
                }}
                className="px-4 py-2 rounded-full border border-white/15 text-zinc-300 text-[10px] font-mono uppercase tracking-wider cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
          {notice && <p className="text-xs text-emerald-300">{notice}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {snapshot.dimensions.map((d) => (
              <div key={d.id} className="rounded-xl border border-white/10 bg-black/30 p-3">
                <div className="text-[10px] font-mono uppercase text-zinc-400 truncate">
                  {d.label}
                </div>
                <div className="text-xl font-mono font-bold mt-1">
                  {d.score !== null ? `${d.score}%` : "Insufficient"}
                </div>
                <div className="text-[10px] text-zinc-500">
                  {d.answeredCount}/{d.expectedCount} items
                </div>
              </div>
            ))}
          </div>

          {items.length > 0 ? (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2">
              {items.slice(0, 15).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/20 p-3"
                >
                  <span className="text-xs text-zinc-200">{item.prompt}</span>
                  <div className="flex gap-1.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setResponses((prev) => ({ ...prev, [item.id]: n }))}
                        className={`w-7 h-7 rounded-full text-xs font-mono cursor-pointer ${
                          responses[item.id] === n
                            ? "bg-[#6D28D9] text-white"
                            : "bg-white/5 text-zinc-400 hover:bg-white/15"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-400">
              Item bank pending final licensing/attribution verification for this module.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
