"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { Neo120Report } from "@/lib/psychology/modular/neo120-report";
import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import { WAVE5_UI } from "@/lib/psychology/modular/neo120-wave5-locales";

type HiddenCostTab = "strength" | "overextended" | "watch";

interface HiddenCostsInteractiveProps {
  report: Neo120Report;
  locale: Neo120Locale;
  isLight: boolean;
  cardClass: string;
  subtleText: string;
  chipClass: string;
}

export default function HiddenCostsInteractive({
  report,
  locale,
  isLight,
  cardClass,
  subtleText,
  chipClass,
}: HiddenCostsInteractiveProps) {
  const w5 = WAVE5_UI[locale];
  const [activeTabs, setActiveTabs] = useState<Record<string, HiddenCostTab>>({});

  const getTab = (domainId: string): HiddenCostTab => activeTabs[domainId] ?? "strength";

  return (
    <div className="space-y-10">
      {/* Chapter 04 — Nettle Trait Trade-Offs with Paired Sculptures */}
      <section id="ch-04" className="space-y-5">
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
            {w5.hiddenCostsEyebrow}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal">
            {w5.hiddenCostsHeading}
          </h2>
          <p className={`text-xs sm:text-sm leading-relaxed max-w-3xl ${subtleText}`}>
            {w5.hiddenCostsSub}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {report.hiddenCosts.map((item, idx) => {
            const tab = getTab(item.domainId);
            const showOverextended = tab === "overextended" || tab === "watch";
            const activeSrc = showOverextended ? item.overextendedAsset : item.strengthAsset;
            const activeAlt = showOverextended ? item.overextendedAlt : item.strengthAlt;

            const activeCopy =
              tab === "strength"
                ? item.strengthState
                : tab === "overextended"
                  ? item.overextendedState
                  : item.whatToWatchFor;

            const tabBtnClass = (selected: boolean) =>
              `px-2.5 py-1.5 rounded-full text-[10px] font-mono transition-colors duration-150 cursor-pointer ${
                selected
                  ? "bg-[#6D28D9] text-white"
                  : isLight
                    ? "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                    : "bg-white/5 text-zinc-300 hover:bg-white/10"
              }`;

            return (
              <article
                key={item.domainId}
                data-testid={`hidden-cost-card-${idx}`}
                className={`rounded-3xl border overflow-hidden flex flex-col ${cardClass}`}
              >
                <div className="relative bg-[#08080B] aspect-square overflow-hidden border-b border-white/10">
                  <Image
                    src={activeSrc}
                    alt={activeAlt}
                    width={768}
                    height={768}
                    unoptimized
                    data-testid={idx === 0 ? "hidden-cost-primary-img" : undefined}
                    className="w-full h-full object-cover transition-opacity duration-200"
                  />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-[9px] font-mono uppercase tracking-wider text-white backdrop-blur-sm">
                      {item.domainLabel} · {item.score !== null ? `${item.score}%` : "N/A"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider backdrop-blur-sm border ${
                        showOverextended
                          ? "bg-amber-500/20 border-amber-400/40 text-amber-200"
                          : "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                      }`}
                    >
                      {showOverextended ? w5.tabOverextended : w5.tabStrength}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold leading-snug">{item.headline}</h3>
                      <p className={`text-[10px] font-mono ${subtleText}`}>
                        {item.materialLabel}
                      </p>
                    </div>

                    <div
                      className="flex flex-wrap gap-1.5 print:hidden"
                      role="tablist"
                      aria-label={item.headline}
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "strength"}
                        data-testid={idx === 0 ? "hidden-cost-tab-strength" : undefined}
                        onClick={() =>
                          setActiveTabs((prev) => ({ ...prev, [item.domainId]: "strength" }))
                        }
                        className={tabBtnClass(tab === "strength")}
                      >
                        {w5.tabStrength}
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "overextended"}
                        data-testid={idx === 0 ? "hidden-cost-tab-overextended" : undefined}
                        onClick={() =>
                          setActiveTabs((prev) => ({ ...prev, [item.domainId]: "overextended" }))
                        }
                        className={tabBtnClass(tab === "overextended")}
                      >
                        {w5.tabOverextended}
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "watch"}
                        data-testid={idx === 0 ? "hidden-cost-tab-watch" : undefined}
                        onClick={() =>
                          setActiveTabs((prev) => ({ ...prev, [item.domainId]: "watch" }))
                        }
                        className={tabBtnClass(tab === "watch")}
                      >
                        {w5.tabWatch}
                      </button>
                    </div>

                    <p
                      data-testid={idx === 0 ? "hidden-cost-primary-copy" : undefined}
                      className={`text-xs sm:text-sm leading-relaxed ${
                        tab === "watch"
                          ? isLight
                            ? "text-[#4C1D95] font-medium"
                            : "text-violet-200 font-medium"
                          : subtleText
                      }`}
                    >
                      {activeCopy}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/10 space-y-1.5 print:block">
                    <div className="hidden print:block text-[10px] space-y-1 text-black">
                      <p>
                        <strong>{w5.tabStrength}:</strong> {item.strengthState}
                      </p>
                      <p>
                        <strong>{w5.tabOverextended}:</strong> {item.overextendedState}
                      </p>
                      <p>
                        <strong>{w5.tabWatch}:</strong> {item.whatToWatchFor}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[9px] font-mono ${chipClass}`}
                      >
                        {item.evidence
                          .map((e) => `${e.domain} ${e.score ?? "N/A"}%`)
                          .join(" · ")}
                      </span>
                      {showOverextended &&
                        item.overextendedOrigin === "derived_tension_grade_pending_nb3_regen" && (
                        <span className={`text-[9px] font-mono ${subtleText}`}>
                          {w5.derivedAssetNote}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Chapter 05 — Finn Collaborative Feedback Scaffold (Level 1 -> Level 2) */}
      <section id="ch-05" className={`rounded-3xl border p-6 sm:p-8 space-y-5 ${cardClass}`}>
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
            {w5.finnEyebrow}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal">{w5.finnHeading}</h2>
          <p className={`text-xs sm:text-sm max-w-3xl leading-relaxed ${subtleText}`}>
            {w5.finnSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className={`rounded-2xl border p-5 space-y-2.5 ${
              isLight ? "bg-[#F8F7FC] border-[#E4E1EE]" : "bg-black/30 border-white/10"
            }`}
          >
            <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-500">
              {w5.level1Label}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed">
              {report.finnReflections.level1Anchors.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
          </div>
          <div
            className={`rounded-2xl border p-5 space-y-2.5 ${
              isLight ? "bg-[#F8F7FC] border-[#E4E1EE]" : "bg-black/30 border-white/10"
            }`}
          >
            <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C3AED]">
              {w5.level2Label}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed">
              {report.finnReflections.level2Hypotheses.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
