"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  MOCKUP_LAYERS,
  RadarChartSection,
  RingChartSection,
  ProgressBarSection,
} from "@/components/landing/FrameworkVisualMockups";
import { MARKETING_SAMPLE_META } from "@/lib/psychology/marketing-sample";

interface ReportPreviewShowcaseProps {
  cardRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Isolated lazy-loaded Section 4 preview showcase (`SAMPLE #PZ-8274` + `L1` lock).
 * Keeping `FrameworkVisualMockups` and `MARKETING_SAMPLE_REPORT` (`scoring.ts` +
 * `scenarios.ts` + `SPANISH_LIWC_DICT`) out of the initial landing hydration bundle
 * cuts initial JS execution cost on throttled mobile CPUs.
 */
export default function ReportPreviewShowcase({ cardRef }: ReportPreviewShowcaseProps) {
  const [activeLayerIndex, setActiveLayerIndex] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);

  useEffect(() => {
    if (!autoCycle) return;
    const interval = setInterval(() => {
      setActiveLayerIndex((prev) => (prev + 1) % MOCKUP_LAYERS.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [autoCycle]);

  return (
    <div
      className="flex-1 w-full report-card relative"
      data-testid="marketing-preview-card"
      data-active-layer-id={MOCKUP_LAYERS[activeLayerIndex].id}
    >
      <div
        ref={cardRef}
        className="relative w-full aspect-[4/5] bg-[#141418] rounded-2xl border border-white/10 p-7 sm:p-8 shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="flex justify-between items-center gap-3 mb-6 relative z-20">
          <div className="flex items-center gap-2 min-w-0">
            <div className="text-[11px] font-mono tracking-[0.16em] text-[#C4B5FD] font-semibold truncate">
              {MARKETING_SAMPLE_META.reportId}
            </div>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[9px] font-mono uppercase tracking-wider text-zinc-300 whitespace-nowrap">
              {MOCKUP_LAYERS[activeLayerIndex].provenanceLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-black/50 border border-white/10 rounded-full px-2 py-1 select-none pointer-events-auto shrink-0">
            {MOCKUP_LAYERS.map((layer, idx) => (
              <button
                key={layer.id}
                type="button"
                aria-label={`Show ${layer.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoCycle(false);
                  setActiveLayerIndex(idx);
                }}
                className={cn(
                  "w-4 h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                  activeLayerIndex === idx
                    ? "bg-[#8B5CF6]"
                    : "bg-zinc-600 hover:bg-zinc-400"
                )}
                title={layer.title}
              />
            ))}
          </div>
        </div>

        <div className="mb-6 h-[215px] relative">
          <RadarChartSection isActive={activeLayerIndex === 0} />
          <RingChartSection isActive={activeLayerIndex === 1} />
          <ProgressBarSection isActive={activeLayerIndex === 2} />
        </div>

        <div className="flex-1 relative overflow-hidden">
          <h4
            className="text-[11px] font-bold tracking-[0.18em] text-[#A78BFA] mb-2 uppercase"
            key={`title-${activeLayerIndex}`}
          >
            {MOCKUP_LAYERS[activeLayerIndex].title}
          </h4>
          <div className="space-y-3">
            <p
              className="text-[13px] leading-relaxed text-zinc-100 font-medium"
              key={`desc-${activeLayerIndex}`}
            >
              {MOCKUP_LAYERS[activeLayerIndex].desc}
            </p>
            <p className="text-[11px] font-mono text-zinc-400">
              {MOCKUP_LAYERS[activeLayerIndex].note}
            </p>
            <div className="pt-2 pb-10 sm:pl-24 space-y-2 opacity-60 blur-[1.2px] select-none border-t border-white/10">
              <p className="text-[11px] leading-relaxed text-zinc-300">
                Unlocked dossier includes: Relational Attachment Blueprint, Value Orientation Estimate, Pressure Response Contrast, and Practical Weekly Experiments.
              </p>
              <p className="text-[11px] leading-relaxed text-zinc-400">
                Every section carries published reliability bounds and explicit measurement provenance.
              </p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#141418] via-[#141418]/75 to-transparent pointer-events-none flex items-end justify-end pb-7 pr-7">
          <Link
            href="/report?demo=true"
            className="relative group pointer-events-auto cursor-pointer z-30"
          >
            <span className="relative flex items-center gap-2.5 px-5 py-2 bg-[#0A0A0D]/90 border border-white/15 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase text-[#C4B5FD] shadow-2xl transition-colors duration-200 group-hover:border-[#8B5CF6]/60 group-hover:text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
              Inspect Sample Dossier
            </span>
          </Link>
        </div>
      </div>

      {/* Approved L1 Obsidian Clearance Lock (clear of teaser text) */}
      <Image
        src="/assets/prestige/locks/lock-l1-obsidian-alpha.webp"
        alt="Obsidian clearance lock sculpture"
        width={172}
        height={272}
        className="hidden sm:block absolute -left-20 -bottom-14 w-[144px] md:w-[168px] h-auto object-contain pointer-events-none z-30 floating-lock transition-transform duration-500"
        style={{
          filter:
            "drop-shadow(0 22px 32px rgba(0,0,0,0.82)) drop-shadow(0 0 18px rgba(109,40,217,0.24))",
        }}
      />
    </div>
  );
}
