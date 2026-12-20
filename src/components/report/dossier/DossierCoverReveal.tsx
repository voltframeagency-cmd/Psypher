"use client";

import React from "react";
import Image from "next/image";
import { ShieldCheck, Sparkles, Compass } from "lucide-react";
import type { Neo120Report } from "@/lib/psychology/modular/neo120-report";
import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import { WAVE5_UI } from "@/lib/psychology/modular/neo120-wave5-locales";

interface DossierCoverRevealProps {
  report: Neo120Report;
  personaName: string;
  personaDescription: string;
  syntheticNotice: string;
  methodologyLabel: string;
  locale: Neo120Locale;
  isLight: boolean;
  cardClass: string;
  subtleText: string;
  chipClass: string;
}

export default function DossierCoverReveal({
  report,
  personaName,
  personaDescription,
  syntheticNotice,
  methodologyLabel,
  locale,
  isLight,
  cardClass,
  subtleText,
  chipClass,
}: DossierCoverRevealProps) {
  const w5 = WAVE5_UI[locale];
  const { commissionedCover, chapters } = report;
  const sculpture = commissionedCover.sculpture;

  const altText = locale === "es" ? sculpture.altEs : sculpture.altEn;

  return (
    <section
      id="ch-01"
      className={`rounded-3xl border overflow-hidden ${cardClass}`}
      data-testid="deep-dossier-cover"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Cover Column */}
        <div className="lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-mono uppercase tracking-[0.2em] ${chipClass}`}
              >
                <ShieldCheck className="w-3 h-3" />
                {w5.coverEyebrow}
              </span>
              <span
                className={`px-3 py-1 rounded-full border text-[10px] font-mono uppercase tracking-widest ${
                  isLight ? "border-zinc-200 text-zinc-600" : "border-white/10 text-zinc-400"
                }`}
              >
                {w5.reportIdLabel}: {commissionedCover.reportId}
              </span>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#7C3AED]">
                {commissionedCover.editorialTitle}
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight leading-[1.08]">
                {personaName}
              </h1>
              <p className={`text-sm sm:text-base leading-relaxed max-w-2xl ${subtleText}`}>
                {commissionedCover.subtitle} — {personaDescription}
              </p>
            </div>

            <div
              className={`rounded-2xl border p-4 sm:p-5 space-y-1.5 ${
                isLight ? "bg-[#F8F7FC] border-[#E4E1EE]" : "bg-black/35 border-white/10"
              }`}
            >
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C3AED]">
                <Sparkles className="w-3 h-3" />
                {w5.openingObsLabel}
              </p>
              <p className="text-sm leading-relaxed max-w-[68ch]">
                {commissionedCover.openingObservation}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <p className={`text-[11px] font-mono ${subtleText}`}>{syntheticNotice}</p>
            <p className={`text-[10px] font-mono leading-relaxed ${subtleText}`}>
              {methodologyLabel} {report.scaleDisclaimer}
            </p>
          </div>
        </div>

        {/* Right Museum Sculpture Column */}
        <div
          className={`lg:col-span-5 relative flex flex-col justify-between p-6 sm:p-8 border-t lg:border-t-0 lg:border-l ${
            isLight
              ? "bg-[#0F1016] text-[#FAFAF8] border-[#E4E1EE]"
              : "bg-[#050507] text-[#FAFAF8] border-white/10"
          }`}
        >
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
            <span>IPIP-NEO-120 · {report.reportVersion}</span>
            <span className="text-violet-300">{w5.materialLabel}</span>
          </div>

          <div className="my-5 flex items-center justify-center">
            <div className="w-full max-w-[340px] rounded-2xl overflow-hidden border border-white/10 bg-[#08080B] shadow-2xl shadow-violet-950/30">
              <Image
                src={sculpture.src}
                alt={altText}
                width={sculpture.aspect === "wide" ? 960 : 768}
                height={sculpture.aspect === "wide" ? 540 : 768}
                unoptimized
                priority
                data-testid="dossier-cover-sculpture"
                className={`w-full object-cover ${
                  sculpture.aspect === "wide" ? "aspect-[16/10]" : "aspect-square"
                }`}
              />
            </div>
          </div>

          <div className="space-y-1 text-center lg:text-left">
            <div className="text-xs font-medium text-white">
              {commissionedCover.materialComposition}
            </div>
            <div className="text-[10px] font-mono text-zinc-400">
              {locale === "es" ? sculpture.motifEs : sculpture.motifEn} ·{" "}
              {report.reproducibilityDigest}
            </div>
          </div>
        </div>
      </div>

      {/* 9-Chapter Jump Strip */}
      <div
        data-testid="chapter-nav-strip"
        className={`border-t px-6 sm:px-9 py-4 print:hidden ${
          isLight ? "border-zinc-200 bg-[#FAFAF8]" : "border-white/10 bg-black/30"
        }`}
      >
        <div className="flex items-center gap-2 mb-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7C3AED]">
          <Compass className="w-3 h-3" />
          {w5.chaptersStripLabel}
        </div>
        <div className="flex flex-wrap gap-2">
          {chapters.map((ch) => (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[10px] font-mono transition-colors duration-150 ${
                isLight
                  ? "border-zinc-200 bg-white text-zinc-800 hover:border-[#6D28D9]"
                  : "border-white/10 bg-white/[0.03] text-zinc-200 hover:border-violet-400"
              }`}
            >
              <span className="text-[#7C3AED] font-semibold">{ch.number}</span>
              <span>{ch.title}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
