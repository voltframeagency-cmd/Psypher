"use client";

import React, { useEffect, useMemo, useState } from "react";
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

type JourneyKey = "journey_a" | "journey_b" | "journey_c";

const JOURNEY_CONFIG: Record<
  JourneyKey,
  {
    label: string;
    subtitle: string;
    totalItems: string;
    estTime: string;
    modules: PsychometricModuleDefinition["id"][];
    disclosure: string;
  }
> = {
  journey_a: {
    label: "Journey A — Direct IPIP-50 Intro",
    subtitle: "Fast public-domain Big Five scan for free preview acquisition.",
    totalItems: "50 items",
    estTime: "~7 min",
    modules: ["ipip-50-v1"],
    disclosure:
      "Upgrading later to IPIP-NEO-120 requires answering a separate 120-item deep inventory. Responses are NOT silently reused across incompatible scales.",
  },
  journey_b: {
    label: "Journey B — Direct IPIP-NEO-120 Deep",
    subtitle: "Complete 5-domain, 30-facet profile from the start.",
    totalItems: "120 items",
    estTime: "~16 min",
    modules: ["ipip-neo-120-v1"],
    disclosure:
      "Single comprehensive session with keyboard 1–5 shortcuts and resumable local progress. Scores are raw linear 0–100 (non-normative).",
  },
  journey_c: {
    label: "Journey C — Progressive Modular Path",
    subtitle: "Independent optional modules completed at your own pace.",
    totalItems: "50–90 items",
    estTime: "7–20 min",
    modules: ["ipip-50-v1", "attachment-mod-v1", "shadow-mod-v1", "values-mod-v1", "scenarios-mod-v1"],
    disclosure:
      "Each module saves independently and can be resumed anytime. Remaining item burden is shown transparently before you begin.",
  },
};

export default function ModularExperimentalPage() {
  const enabled = isModularExperimentalEnabled();
  const [journey, setJourney] = useState<JourneyKey>("journey_a");
  const [selectedId, setSelectedId] =
    useState<PsychometricModuleDefinition["id"]>("ipip-50-v1");
  const [responses, setResponses] = useState<Record<string, number>>(() => {
    if (typeof window === "undefined") return {};
    return loadModuleProgress("ipip-50-v1")?.responses ?? {};
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const activeJourney = JOURNEY_CONFIG[journey];
  const def = MODULAR_REGISTRY[selectedId];
  const items = useMemo(() => MODULE_SAMPLE_ITEMS[selectedId] || [], [selectedId]);
  const snapshot = useMemo(
    () => scoreModularResponses(selectedId, responses),
    [selectedId, responses]
  );

  // Keyboard 1–5 accessibility shortcut for the currently focused item
  useEffect(() => {
    if (!enabled || items.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (["1", "2", "3", "4", "5"].includes(e.key)) {
        const item = items[activeIndex];
        if (!item) return;
        const val = Number(e.key);
        setResponses((prev) => {
          const next = { ...prev, [item.id]: val };
          saveModuleProgress(selectedId, next);
          return next;
        });
        setActiveIndex((idx) => Math.min(items.length - 1, idx + 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, items, activeIndex, selectedId]);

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
            The 3-journey IPIP-50 / IPIP-NEO-120 modular assessment prototype is strictly
            disabled in production builds while licensing and scientific validation remain under review.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/report/deep-preview"
              className="inline-flex px-5 py-2.5 rounded-full border border-white/20 text-zinc-200 text-xs font-mono uppercase tracking-widest"
            >
              Inspect 30-Facet Sample
            </Link>
            <Link
              href="/assessment"
              className="inline-flex px-5 py-2.5 rounded-full bg-[#6D28D9] text-white text-xs font-mono uppercase tracking-widest"
            >
              Open Active Assessment
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const answeredCount = items.filter((it) => responses[it.id] !== undefined).length;
  const remainingItems = Math.max(0, items.length - answeredCount);
  const progressPct = items.length > 0 ? Math.round((answeredCount / items.length) * 100) : 0;

  return (
    <main className="min-h-screen bg-[#08080B] text-[#FAFAF8] px-6 py-12 md:px-12">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="space-y-2 border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-300">
              Experimental Dev-Only Prototype // Production Scoring Untouched
            </p>
            <h1 className="font-serif text-4xl">3-Journey Modular Funnel Workbench</h1>
            <p className="text-sm text-zinc-400">
              IPIP-50 → IPIP-NEO-120 response reuse policy:{" "}
              <strong className="text-white">
                {canReuseResponses("ipip-50-v1", "ipip-neo-120-v1") ? "ALLOWED" : "BLOCKED (explicitly enforced)"}
              </strong>
            </p>
          </div>
          <Link
            href="/report/deep-preview"
            className="px-4 py-2 rounded-full bg-[#6D28D9] text-white font-mono text-[10px] uppercase tracking-wider self-start"
          >
            Preview 30-Facet Dossier
          </Link>
        </header>

        {/* 3-Journey Selector */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(Object.keys(JOURNEY_CONFIG) as JourneyKey[]).map((key) => {
            const j = JOURNEY_CONFIG[key];
            const active = journey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setJourney(key);
                  const first = j.modules[0];
                  setSelectedId(first);
                  setResponses(loadModuleProgress(first)?.responses ?? {});
                  setActiveIndex(0);
                  setNotice(null);
                }}
                className={`text-left rounded-2xl border p-5 transition-colors cursor-pointer ${
                  active
                    ? "border-violet-400 bg-violet-500/12"
                    : "border-white/10 bg-[#101016] hover:border-white/25"
                }`}
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-violet-300">
                  {j.totalItems} · {j.estTime}
                </div>
                <div className="text-base font-semibold mt-1">{j.label}</div>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{j.subtitle}</p>
              </button>
            );
          })}
        </section>

        <div className="rounded-2xl border border-amber-400/20 bg-amber-500/5 px-5 py-3 text-xs text-amber-100/90">
          {activeJourney.disclosure}
        </div>

        {/* Module Checklist within selected Journey */}
        {activeJourney.modules.length > 1 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {activeJourney.modules.map((id) => {
              const m = MODULAR_REGISTRY[id];
              const active = selectedId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSelectedId(id);
                    setResponses(loadModuleProgress(id)?.responses ?? {});
                    setActiveIndex(0);
                    setNotice(null);
                  }}
                  className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                    active
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-white/10 bg-[#101016] hover:border-white/25"
                  }`}
                >
                  <div className="font-mono text-[9px] uppercase text-violet-300">{m.id}</div>
                  <div className="text-xs font-semibold mt-0.5 line-clamp-1">{m.title}</div>
                  <div className="text-[10px] text-zinc-400 mt-1">
                    {m.itemCount} items · ~{m.estimatedMinutes}m
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Module Runner */}
        <section className="rounded-3xl border border-white/10 bg-[#0F1016] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl">{def.title}</h2>
              <p className="text-xs text-zinc-400">
                Key: {def.scoringKeyVersion} · Remaining: {remainingItems}/{items.length} items · Digest:{" "}
                <code className="text-violet-300">{snapshot.reproducibilityDigest}</code>
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  saveModuleProgress(selectedId, responses);
                  setNotice("Saved progress locally for resumption.");
                }}
                className="px-4 py-2 rounded-full bg-[#6D28D9] text-white text-[10px] font-mono uppercase tracking-wider cursor-pointer"
              >
                Save &amp; Pause
              </button>
              <button
                type="button"
                onClick={() => {
                  clearModuleProgress(selectedId);
                  setResponses({});
                  setActiveIndex(0);
                  setNotice("Cleared saved progress.");
                }}
                className="px-4 py-2 rounded-full border border-white/15 text-zinc-300 text-[10px] font-mono uppercase tracking-wider cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-[#7C3AED] transition-all" style={{ width: `${progressPct}%` }} />
          </div>
          {notice && <p className="text-xs text-emerald-300">{notice}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {snapshot.dimensions.map((d) => (
              <div key={d.id} className="rounded-xl border border-white/10 bg-black/30 p-3">
                <div className="text-[10px] font-mono uppercase text-zinc-400 truncate">{d.label}</div>
                <div className="text-xl font-mono font-bold mt-1">
                  {d.score !== null ? `${d.score}%` : "Insufficient"}
                </div>
                <div className="text-[10px] text-zinc-500">
                  {d.answeredCount}/{d.expectedCount} items
                </div>
              </div>
            ))}
          </div>

          {items.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-black/30 p-5 space-y-4">
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                <span>
                  Item {activeIndex + 1} of {items.length} (press keys 1–5)
                </span>
                <span>{items[activeIndex]?.dimensionId}</span>
              </div>
              <p className="text-lg font-medium">{items[activeIndex]?.prompt}</p>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((v) => {
                  const chosen = responses[items[activeIndex]?.id] === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        const it = items[activeIndex];
                        if (!it) return;
                        setResponses((prev) => {
                          const next = { ...prev, [it.id]: v };
                          saveModuleProgress(selectedId, next);
                          return next;
                        });
                        setActiveIndex((idx) => Math.min(items.length - 1, idx + 1));
                      }}
                      className={`py-3 rounded-xl border text-sm font-mono cursor-pointer ${
                        chosen
                          ? "border-violet-400 bg-violet-500/20 text-white"
                          : "border-white/15 bg-white/5 text-zinc-300 hover:border-white/35"
                      }`}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
