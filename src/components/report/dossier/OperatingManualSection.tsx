"use client";

import React from "react";
import Image from "next/image";
import type { Neo120Report } from "@/lib/psychology/modular/neo120-report";
import { LOCALE_STRINGS, type Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import { WAVE5_UI } from "@/lib/psychology/modular/neo120-wave5-locales";

interface OperatingManualSectionProps {
  report: Neo120Report;
  locale: Neo120Locale;
  isLight: boolean;
  cardClass: string;
  subtleText: string;
  chipClass: string;
}

export default function OperatingManualSection({
  report,
  locale,
  isLight,
  cardClass,
  subtleText,
  chipClass,
}: OperatingManualSectionProps) {
  const w5 = WAVE5_UI[locale];
  const ui = LOCALE_STRINGS[locale].ui;
  const { pressureProfile, modularChapters } = report;

  return (
    <div className="space-y-10">
      {/* Chapter 06 — Under Pressure */}
      <section id="ch-06" className={`rounded-3xl border overflow-hidden ${cardClass}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div
            className={`lg:col-span-5 border-b lg:border-b-0 lg:border-r ${
              isLight
                ? "bg-gradient-to-br from-[#F4F2FA] via-white to-[#E8EAF0]/60 border-[#E8EAF0] flex items-center justify-center p-6"
                : "bg-[#08080B] border-white/10"
            }`}
          >
            {isLight ? (
              <Image
                src="/assets/sculptures/ethereal/ch06-pressure-light-alpha.webp"
                alt={
                  locale === "es"
                    ? "Arco arquitectónico de porcelana plateada sostenido bajo tensión por cables de malla violeta"
                    : "Cantilevered porcelain-silver architectural arch held in calm tensile equilibrium by wireframe cables"
                }
                width={580}
                height={580}
                unoptimized
                className="w-full max-w-[290px] aspect-square object-contain"
                style={{
                  filter: "drop-shadow(0 18px 28px rgba(59,45,122,0.14))",
                }}
              />
            ) : (
              <Image
                src={pressureProfile.plate.src}
                alt={locale === "es" ? pressureProfile.plate.altEs : pressureProfile.plate.altEn}
                width={960}
                height={540}
                unoptimized
                className="w-full h-full object-cover aspect-[16/10] lg:aspect-auto"
              />
            )}
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`font-mono text-[10px] uppercase tracking-[0.25em] ${isLight ? "text-[#7A3FE0]" : "text-[#7C3AED]"}`}>
                {w5.manualEyebrow}
              </p>
              <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-mono ${chipClass}`}>
                {w5.derivedBadge}
              </span>
            </div>
            <h2 className={`font-serif text-2xl sm:text-3xl font-normal ${isLight ? "text-[#3B2D7A]" : ""}`}>
              {w5.pressureHeading}
            </h2>
            <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
              {pressureProfile.summary}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div
                className={`rounded-xl border p-3.5 space-y-1 ${
                  isLight ? "bg-[#F4F2FA] border-[#E8EAF0]" : "bg-black/30 border-white/10"
                }`}
              >
                <div className="font-mono text-[9px] uppercase tracking-wider text-emerald-500">
                  {w5.adaptiveLabel}
                </div>
                <p className="text-xs leading-relaxed">{pressureProfile.adaptiveResponse}</p>
              </div>
              <div
                className={`rounded-xl border p-3.5 space-y-1 ${
                  isLight ? "bg-[#F4F2FA] border-[#E8EAF0]" : "bg-black/30 border-white/10"
                }`}
              >
                <div className="font-mono text-[9px] uppercase tracking-wider text-amber-500">
                  {w5.stretchLabel}
                </div>
                <p className="text-xs leading-relaxed">{pressureProfile.stretchSignals}</p>
              </div>
              <div
                className={`rounded-xl border p-3.5 space-y-1 ${
                  isLight ? "bg-[#F4F2FA] border-[#E8EAF0]" : "bg-black/30 border-white/10"
                }`}
              >
                <div className={`font-mono text-[9px] uppercase tracking-wider ${isLight ? "text-[#7A3FE0]" : "text-[#7C3AED]"}`}>
                  {w5.recoveryLabel}
                </div>
                <p className="text-xs leading-relaxed">{pressureProfile.recoveryCue}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapters 07 & 08 — Honest Modular Previews (Zero Fabricated Scores) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section id="ch-07" className={`rounded-3xl border overflow-hidden flex flex-col ${cardClass}`}>
          <div
            className={`border-b ${
              isLight
                ? "bg-gradient-to-br from-[#F4F2FA] via-white to-[#E8EAF0]/60 border-[#E8EAF0] flex items-center justify-center p-5 aspect-[16/9]"
                : "bg-[#08080B] border-white/10"
            }`}
          >
            {isLight ? (
              <Image
                src="/assets/sculptures/ethereal/ch07-relationships-light-alpha.webp"
                alt={
                  locale === "es"
                    ? "Dos perfiles facetados de porcelana plateada conectados por una red de nodos violeta"
                    : "Two autonomous porcelain-silver wireframe profiles connected by an overlapping violet node lattice"
                }
                width={560}
                height={560}
                unoptimized
                className="h-full w-auto max-h-[240px] object-contain"
                style={{
                  filter: "drop-shadow(0 16px 26px rgba(59,45,122,0.14))",
                }}
              />
            ) : (
              <Image
                src={modularChapters.relationships.plate.src}
                alt={
                  locale === "es"
                    ? modularChapters.relationships.plate.altEs
                    : modularChapters.relationships.plate.altEn
                }
                width={960}
                height={540}
                unoptimized
                className="w-full aspect-[16/9] object-cover"
              />
            )}
          </div>
          <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-500 text-[9px] font-mono uppercase tracking-wider">
                  {w5.modularBadge}
                </span>
              </div>
              <h2 className={`font-serif text-xl sm:text-2xl font-normal ${isLight ? "text-[#3B2D7A]" : ""}`}>
                {w5.relationshipsHeading}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed">
                {modularChapters.relationships.directlyAssessedSummary}
              </p>
              <p className={`text-[11px] leading-relaxed ${subtleText}`}>
                {modularChapters.relationships.moduleDisclosure}
              </p>
            </div>
            <div className={`pt-2 border-t flex flex-wrap items-center justify-between gap-2 ${isLight ? "border-[#E8EAF0]" : "border-white/10"}`}>
              <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono ${chipClass}`}>
                {modularChapters.relationships.evidence
                  .map((e) => `${e.domain} ${e.score ?? "N/A"}/100`)
                  .join(" · ")}
              </span>
            </div>
          </div>
        </section>

        <section id="ch-08" className={`rounded-3xl border overflow-hidden flex flex-col ${cardClass}`}>
          <div
            className={`border-b ${
              isLight
                ? "bg-gradient-to-br from-[#F4F2FA] via-white to-[#E8EAF0]/60 border-[#E8EAF0] flex items-center justify-center p-5 aspect-[16/9]"
                : "bg-[#08080B] border-white/10"
            }`}
          >
            {isLight ? (
              <Image
                src="/assets/sculptures/ethereal/ch08-motivations-light-alpha.webp"
                alt={
                  locale === "es"
                    ? "Vasija arquitectónica facetada con red cristalina interior iluminada en violeta"
                    : "Open-seamed porcelain-silver architectural vessel revealing an illuminated internal violet lattice"
                }
                width={560}
                height={560}
                unoptimized
                className="h-full w-auto max-h-[240px] object-contain"
                style={{
                  filter: "drop-shadow(0 16px 26px rgba(59,45,122,0.14))",
                }}
              />
            ) : (
              <Image
                src={modularChapters.motivations.plate.src}
                alt={
                  locale === "es"
                    ? modularChapters.motivations.plate.altEs
                    : modularChapters.motivations.plate.altEn
                }
                width={960}
                height={540}
                unoptimized
                className="w-full aspect-[16/9] object-cover"
              />
            )}
          </div>
          <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-500 text-[9px] font-mono uppercase tracking-wider">
                  {w5.modularBadge}
                </span>
              </div>
              <h2 className={`font-serif text-xl sm:text-2xl font-normal ${isLight ? "text-[#3B2D7A]" : ""}`}>
                {w5.motivationsHeading}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed">
                {modularChapters.motivations.directlyAssessedSummary}
              </p>
              <p className={`text-[11px] leading-relaxed ${subtleText}`}>
                {modularChapters.motivations.moduleDisclosure}
              </p>
            </div>
            <div className={`pt-2 border-t flex flex-wrap items-center justify-between gap-2 ${isLight ? "border-[#E8EAF0]" : "border-white/10"}`}>
              <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono ${chipClass}`}>
                {modularChapters.motivations.evidence
                  .map((e) => `${e.domain} ${e.score ?? "N/A"}/100`)
                  .join(" · ")}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Chapter 09 — Milkman 9-Field Personal Development Plan */}
      <section id="ch-09" className="space-y-4">
        {isLight ? (
          <div className={`rounded-3xl border overflow-hidden ${cardClass}`}>
            <div className="grid grid-cols-1 md:grid-cols-12 items-center">
              <div className="md:col-span-8 p-6 sm:p-8 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7A3FE0]">
                    {w5.manualEyebrow}
                  </p>
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono ${chipClass}`}>
                    {w5.assessedBadge}
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#3B2D7A]">
                  {w5.developmentHeading}
                </h2>
                <p className={`text-xs sm:text-sm max-w-2xl leading-relaxed ${subtleText}`}>
                  {w5.developmentSub}
                </p>
              </div>
              <div className="md:col-span-4 bg-gradient-to-br from-[#F4F2FA] via-white to-[#E8EAF0]/60 border-t md:border-t-0 md:border-l border-[#E8EAF0] flex items-center justify-center p-5">
                <Image
                  src="/assets/sculptures/ethereal/ch09-development-light-alpha.webp"
                  alt={
                    locale === "es"
                      ? "Fragmentos facetados dispersos reorganizándose en una forma ascendente coherente"
                      : "Dispersed porcelain-silver fragments ascending and reorganizing into a coherent architectural form"
                  }
                  width={440}
                  height={440}
                  unoptimized
                  className="w-full max-w-[220px] aspect-square object-contain"
                  style={{
                    filter: "drop-shadow(0 16px 26px rgba(59,45,122,0.14))",
                  }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
                {w5.manualEyebrow}
              </p>
              <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono ${chipClass}`}>
                {w5.assessedBadge}
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal">
              {w5.developmentHeading}
            </h2>
            <p className={`text-xs sm:text-sm max-w-3xl leading-relaxed ${subtleText}`}>
              {w5.developmentSub}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.developmentPlaybook.map((exp) => (
            <article key={exp.id} className={`rounded-2xl border p-6 space-y-2.5 ${cardClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold">{exp.title}</h3>
                <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono ${chipClass}`}>
                  {exp.evidence
                    .map((e) => `${e.facet ?? e.domain} ${e.score ?? "N/A"}/100`)
                    .join(" · ")}
                </span>
              </div>

              {exp.obstacleMatched && (
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#7C3AED]">
                  {w5.obstacleLabel}: {exp.obstacleMatched}
                </p>
              )}

              {exp.selectionRationale && (
                <p className={`text-[11px] italic leading-relaxed ${subtleText}`}>
                  {exp.selectionRationale}
                </p>
              )}

              {exp.triggerCue && (
                <div
                  className={`rounded-xl border p-3 text-xs leading-relaxed ${
                    isLight ? "bg-[#F4F2FA] border-[#E8EAF0]" : "bg-black/30 border-white/10"
                  }`}
                >
                  <strong>{w5.triggerLabel}:</strong> {exp.triggerCue}
                </div>
              )}

              <p className="text-xs leading-relaxed">
                <strong>{ui.activityLabel}</strong> {exp.activity}
              </p>
              <p className={`text-xs ${subtleText}`}>
                <strong>{ui.timeLabel}</strong> {exp.timeCommitment}
              </p>
              <p className="text-xs">
                <strong>{ui.outcomeLabel}</strong> {exp.observableOutcome}
              </p>
              <p className="text-xs">
                <strong>{ui.reflectionLabel}</strong> {exp.reflectionQuestion}
              </p>
              {exp.freshStartAnchor && (
                <p className={`text-xs ${subtleText}`}>
                  <strong>{w5.freshStartLabel}:</strong> {exp.freshStartAnchor}
                </p>
              )}
              <p className={`text-[11px] ${subtleText}`}>
                <strong>{ui.unsuitableLabel}</strong> {exp.whenUnsuitable}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
