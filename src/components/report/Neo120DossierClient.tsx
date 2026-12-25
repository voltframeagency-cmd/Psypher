"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Printer,
  Sun,
  Moon,
  Share2,
  Globe,
  Columns2,
  FileText,
} from "lucide-react";
import {
  SYNTHETIC_NEO120_PERSONAS,
  buildPersonaNeo120Report,
  type SyntheticPersonaId,
} from "@/lib/psychology/modular/neo120-report";
import {
  LOCALE_STRINGS,
  NEO120_LOCALIZATION_STATUS,
  type Neo120Locale,
} from "@/lib/psychology/modular/neo120-locales";
import { WAVE5_UI } from "@/lib/psychology/modular/neo120-wave5-locales";
import FiveDimensionExplorer from "@/components/report/dossier/FiveDimensionExplorer";
import HiddenCostsInteractive from "@/components/report/dossier/HiddenCostsInteractive";
import OperatingManualSection from "@/components/report/dossier/OperatingManualSection";
import { Compass } from "lucide-react";

function selectStockholmShareSculpture(
  domains: Array<{ domainId: string; score: number | null }>,
  locale: Neo120Locale
): { src: string; alt: string } {
  const scored = domains.filter((d): d is { domainId: string; score: number } => d.score !== null);
  if (scored.length > 0) {
    const maxScore = Math.max(...scored.map((d) => d.score));
    const leaders = scored.filter((d) => d.score === maxScore);
    if (leaders.length === 1) {
      if (leaders[0].domainId === "OPENNESS") {
        return {
          src: "/assets/sculptures/ethereal/horizon-figurative-light-alpha.webp",
          alt:
            locale === "es"
              ? "Escultura figurativa de horizonte para perfil orientado a la Apertura"
              : "Figurative Horizon sculpture for an Openness-leading profile",
        };
      }
      if (leaders[0].domainId === "CONSCIENTIOUSNESS") {
        return {
          src: "/assets/sculptures/ethereal/equilibrium-figurative-light-alpha.webp",
          alt:
            locale === "es"
              ? "Escultura figurativa de equilibrio para perfil orientado a la Responsabilidad"
              : "Figurative Equilibrium sculpture for a Conscientiousness-leading profile",
        };
      }
    }
  }
  return {
    src: "/assets/sculptures/ethereal/brand-sculpture-light-alpha.webp",
    alt:
      locale === "es"
        ? "Escultura de marca Psypher con geometría de porcelana plateada y dispersión violeta"
        : "Psypher faceted porcelain-silver brand sculpture with violet wireframe dispersion",
  };
}

export default function Neo120DossierClient() {
  const [personaId, setPersonaId] = useState<SyntheticPersonaId>("warm-connector");
  const [compareRightId, setCompareRightId] = useState<SyntheticPersonaId>("assertive-driver");
  const [viewMode, setViewMode] = useState<"single" | "compare">("single");
  const [theme, setTheme] = useState<"obsidian" | "stockholm">("obsidian");
  const [locale, setLocale] = useState<Neo120Locale>("en");
  const [expandedDomain, setExpandedDomain] = useState<string>("EXTRAVERSION");
  const [showEvidenceId, setShowEvidenceId] = useState<string | null>(null);
  const [showLabControls, setShowLabControls] = useState<boolean>(true);

  const primary = useMemo(
    () => buildPersonaNeo120Report(personaId, locale),
    [personaId, locale]
  );
  const secondary = useMemo(
    () => buildPersonaNeo120Report(compareRightId, locale),
    [compareRightId, locale]
  );

  const ui = LOCALE_STRINGS[locale].ui;
  const w5 = WAVE5_UI[locale];
  const isLight = theme === "stockholm";

  const surface = isLight
    ? "bg-[#F4F2FA] text-[#191724]"
    : "bg-[#08080B] text-[#FAFAF8]";
  const card = isLight
    ? "bg-white text-[#191724] border-[#E8EAF0] shadow-[0_2px_18px_rgba(59,45,122,0.04)] transition-colors duration-150"
    : "bg-[#0F1016] text-[#FAFAF8] border-white/10 transition-colors duration-150";
  const subtleText = isLight ? "text-[#3B2D7A]/75" : "text-zinc-400";
  const chip = isLight
    ? "bg-[#F4F2FA] text-[#3B2D7A] border-[#E8EAF0]"
    : "bg-violet-500/10 text-violet-200 border-violet-400/25";
  const btnBase = isLight
    ? "border-[#E8EAF0] bg-white text-[#3B2D7A] hover:border-[#7A3FE0]"
    : "border-white/15 bg-white/5 text-[#FAFAF8] hover:border-violet-400";

  const personaLabel = (p: (typeof SYNTHETIC_NEO120_PERSONAS)[number]) =>
    locale === "es" ? p.labelEs : p.label;
  const personaTagline = (p: (typeof SYNTHETIC_NEO120_PERSONAS)[number]) =>
    locale === "es" ? p.taglineEs : p.tagline;
  const personaDesc = (p: (typeof SYNTHETIC_NEO120_PERSONAS)[number]) =>
    locale === "es" ? p.descriptionEs : p.description;

  const { persona, report } = primary;

  const renderDotPlot = (
    domainId: string,
    label: string,
    score: number | null,
    highestFacet: { score: number | null } | null,
    lowestFacet: { score: number | null } | null,
    facets: Array<{ facetCode: string; facetLabel: string; score: number | null }>
  ) => (
    <svg
      key={domainId}
      viewBox="0 0 400 32"
      className="w-full h-8 overflow-visible"
      role="img"
      aria-label={`${label} ${score ?? 0}/100`}
    >
      {/* Interpretive raw-scale band guides at 35/100 and 65/100 */}
      <line
        x1="140"
        y1="3"
        x2="140"
        y2="29"
        stroke={isLight ? "#D4D4D8" : "rgba(255,255,255,0.14)"}
        strokeDasharray="2 2"
        strokeWidth="1"
      />
      <line
        x1="260"
        y1="3"
        x2="260"
        y2="29"
        stroke={isLight ? "#D4D4D8" : "rgba(255,255,255,0.14)"}
        strokeDasharray="2 2"
        strokeWidth="1"
      />
      <line
        x1="0"
        y1="16"
        x2="400"
        y2="16"
        stroke={isLight ? "#E4E4E7" : "rgba(255,255,255,0.12)"}
        strokeWidth="3"
        strokeLinecap="round"
      />
      {highestFacet && lowestFacet && (
        <line
          x1={(lowestFacet.score ?? 0) * 4}
          y1="16"
          x2={(highestFacet.score ?? 0) * 4}
          y2="16"
          stroke="#7C3AED"
          strokeOpacity="0.45"
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}
      {facets.map((f) =>
        f.score !== null ? (
          <circle
            key={f.facetCode}
            cx={f.score * 4}
            cy="16"
            r="4.5"
            fill={isLight ? "#FFFFFF" : "#0F1016"}
            stroke="#A78BFA"
            strokeWidth="2"
          >
            <title>{`${f.facetCode} ${f.facetLabel}: ${f.score}/100`}</title>
          </circle>
        ) : null
      )}
      {score !== null && (
        <rect x={score * 4 - 2.5} y="5" width="5" height="22" rx="2" fill="#7C3AED" />
      )}
    </svg>
  );

  return (
    <main
      className={`min-h-screen transition-colors duration-150 ${surface} px-4 sm:px-6 md:px-10 py-10 print:bg-white print:text-black print:py-4`}
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Top Control Bar */}
        <header
          className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b ${
            isLight ? "border-zinc-200" : "border-white/10"
          } pb-6 print:hidden`}
        >
          <div className="space-y-1">
            <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[#7C3AED]">
              {ui.eyebrow}
            </p>
            <p className={`text-xs ${subtleText}`}>{ui.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLabControls((v) => !v)}
              data-testid="toggle-lab-controls-btn"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors duration-150 ${btnBase}`}
            >
              {showLabControls
                ? locale === "es"
                  ? "Vista Cliente"
                  : "Publication View"
                : locale === "es"
                  ? "Controles Lab"
                  : "Lab Controls"}
            </button>
            <button
              type="button"
              onClick={() => setViewMode((v) => (v === "single" ? "compare" : "single"))}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors duration-150 ${btnBase}`}
              data-testid="compare-mode-btn"
            >
              {viewMode === "single" ? (
                <>
                  <Columns2 className="w-3.5 h-3.5" />
                  {ui.compareView}
                </>
              ) : (
                <>
                  <FileText className="w-3.5 h-3.5" />
                  {ui.singleView}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setLocale((l) => (l === "en" ? "es" : "en"))}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors duration-150 ${btnBase}`}
              data-testid="locale-toggle-btn"
            >
              <Globe className="w-3.5 h-3.5" />
              {locale === "en" ? "ES" : "EN"}
            </button>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "obsidian" ? "stockholm" : "obsidian"))}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors duration-150 ${btnBase}`}
              data-testid="theme-toggle-btn"
            >
              {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {isLight ? ui.switchThemeDark : ui.switchThemeLight}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors duration-150 ${btnBase}`}
            >
              <Printer className="w-3.5 h-3.5" />
              {ui.print}
            </button>
            <Link
              href="/report?demo=true"
              className={`px-4 py-2 rounded-full text-white text-xs font-mono uppercase tracking-wider transition-colors ${
                isLight
                  ? "bg-[#7A3FE0] hover:bg-[#3B2D7A]"
                  : "bg-[#6D28D9] hover:bg-[#5B21B6]"
              }`}
            >
              {ui.sample54}
            </Link>
          </div>
        </header>

        {/* Internal Experimental Controls (Collapsible for pure Customer Publication View) */}
        {(showLabControls || viewMode === "compare") && (
          <div data-testid="experimental-lab-bar" className="space-y-4">
        {/* Persona Switcher / Compare-2 Mode */}
        {viewMode === "single" ? (
          <section className="space-y-3 print:hidden">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
              {ui.personaSectionLabel}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {SYNTHETIC_NEO120_PERSONAS.map((p) => {
                const active = p.id === personaId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`persona-btn-${p.id}`}
                    onClick={() => {
                      setPersonaId(p.id);
                      setExpandedDomain("EXTRAVERSION");
                    }}
                    className={`text-left rounded-2xl border p-3.5 transition-colors duration-150 cursor-pointer ${
                      active
                        ? isLight
                          ? "border-[#6D28D9] bg-[#F5F2FC] text-[#0F1020]"
                          : "border-violet-400 bg-violet-500/12 text-[#FAFAF8]"
                        : isLight
                          ? "border-zinc-200 bg-white text-[#0F1020] hover:border-violet-300"
                          : "border-white/10 bg-[#0F1016] text-[#FAFAF8] hover:border-white/25"
                    }`}
                  >
                    <div className="text-xs font-semibold">{personaLabel(p)}</div>
                    <div className={`text-[10px] mt-1 leading-snug ${subtleText}`}>
                      {personaTagline(p)}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="space-y-4" data-testid="compare-mode-panel">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
              {ui.compareSectionLabel}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:hidden">
              <label className="space-y-1.5 text-xs font-mono">
                <span className={subtleText}>{ui.compareLeftLabel}</span>
                <select
                  value={personaId}
                  onChange={(e) => setPersonaId(e.target.value as SyntheticPersonaId)}
                  className={`w-full rounded-xl border px-3 py-2 text-xs ${card}`}
                >
                  {SYNTHETIC_NEO120_PERSONAS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {personaLabel(p)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-mono">
                <span className={subtleText}>{ui.compareRightLabel}</span>
                <select
                  value={compareRightId}
                  onChange={(e) => setCompareRightId(e.target.value as SyntheticPersonaId)}
                  className={`w-full rounded-xl border px-3 py-2 text-xs ${card}`}
                >
                  {SYNTHETIC_NEO120_PERSONAS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {personaLabel(p)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[primary, secondary].map(({ persona: cmpPersona, report: cmpReport }) => (
                <article
                  key={cmpPersona.id}
                  className={`rounded-3xl border p-6 space-y-5 ${card}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full border text-[9px] font-mono ${chip}`}
                      >
                        {cmpReport.reportVersion} · {cmpReport.reproducibilityDigest}
                      </span>
                      <h3 className="font-serif text-2xl font-normal">
                        {personaLabel(cmpPersona)}
                      </h3>
                      <p className="text-[11px] font-mono text-[#7C3AED]">
                        {cmpReport.commissionedCover.editorialTitle}
                      </p>
                      <p className={`text-xs ${subtleText}`}>{personaDesc(cmpPersona)}</p>
                    </div>
                    <Image
                      src={cmpReport.commissionedCover.sculpture.src}
                      alt={
                        locale === "es"
                          ? cmpReport.commissionedCover.sculpture.altEs
                          : cmpReport.commissionedCover.sculpture.altEn
                      }
                      width={160}
                      height={160}
                      unoptimized
                      className="w-20 h-20 rounded-xl object-cover border border-white/10 bg-[#08080B] shrink-0"
                    />
                  </div>
                  <p className="text-xs leading-relaxed">{cmpReport.executiveSummary}</p>
                  <div className="space-y-3">
                    {cmpReport.domainAnalyses.map((d) => (
                      <div key={d.domainId} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold">{d.label}</span>
                          <span className="font-mono font-bold text-[#7C3AED]">
                            {d.score !== null ? `${d.score}/100` : "N/A"}
                          </span>
                        </div>
                        {renderDotPlot(
                          `${cmpPersona.id}-${d.domainId}`,
                          d.label,
                          d.score,
                          d.highestFacet,
                          d.lowestFacet,
                          d.facets
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#7C3AED]">
                      {ui.peakFacetsLabel}
                    </div>
                    <ul className="text-xs space-y-1">
                      {cmpReport.highestFacets.slice(0, 5).map((f) => (
                        <li key={f.facetCode}>
                          <strong>
                            {f.facetCode} {f.facetLabel} ({f.score}/100):
                          </strong>{" "}
                          <span className={subtleText}>{f.strength}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
          </div>
        )}

        {/* Single Full 5-Layer / 9-Chapter Dossier */}
        {viewMode === "single" && (
          <>
            {/* LAYER 01 — Interactive Five-Dimension Sculpture Explorer (Chapter 01) */}
            <FiveDimensionExplorer
              report={report}
              locale={locale}
              theme={theme}
              showSyntheticBadge
              testId="deep-dossier-cover"
              footerSlot={
                <div
                  data-testid="chapter-nav-strip"
                  className={`border-t px-6 sm:px-9 py-4 print:hidden ${
                    isLight ? "border-[#E8EAF0] bg-[#F4F2FA]" : "border-white/[0.06] bg-black/30"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7C3AED]">
                      <Compass className="w-3 h-3" />
                      {w5.chaptersStripLabel}
                    </div>
                    <span className={`text-[10px] font-mono ${subtleText}`}>
                      {personaLabel(persona)} · {report.commissionedCover.editorialTitle}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {report.chapters.map((ch) => (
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
              }
            />

            {/* LAYER 02 — 60-Second Executive Overview (Chapter 02) */}
            <section id="ch-02" className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div className="space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
                    {w5.execEyebrow}
                  </p>
                  <h2 className={`font-serif text-2xl sm:text-3xl font-normal ${isLight ? "text-[#3B2D7A]" : ""}`}>
                    {w5.execHeading}
                  </h2>
                </div>
                <span className={`text-[11px] font-mono ${subtleText}`}>{ui.domainLegend}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`rounded-2xl border p-5 space-y-1.5 ${card}`}>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C3AED]">
                    {w5.dominantSignalLabel}
                  </div>
                  <div className="text-base font-semibold">
                    {report.executiveSnapshot.dominantSignal}
                  </div>
                </div>
                <div className={`rounded-2xl border p-5 space-y-1.5 ${card}`}>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C3AED]">
                    {w5.primaryTensionLabel}
                  </div>
                  <div className="text-sm font-medium leading-snug">
                    {report.executiveSnapshot.primaryTension}
                  </div>
                </div>
                <div className={`rounded-2xl border p-5 space-y-1.5 ${card}`}>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C3AED]">
                    {w5.facetBalanceLabel}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono">
                    <span className="text-emerald-500 font-semibold">
                      {report.executiveSnapshot.highCount} {w5.highShort}
                    </span>
                    <span className={subtleText}>
                      {report.executiveSnapshot.balancedCount} {w5.balancedShort}
                    </span>
                    <span className="text-amber-500 font-semibold">
                      {report.executiveSnapshot.lowCount} {w5.lowShort}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`rounded-2xl border p-5 ${
                  isLight ? "bg-[#F4F2FA] border-[#E8EAF0]" : "bg-black/30 border-white/10"
                }`}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7C3AED] mb-2">
                  {ui.executiveHeading}
                </p>
                <p className="text-sm leading-relaxed max-w-[75ch]">
                  {report.executiveSnapshot.sixtySecondSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {report.domainAnalyses.map((d) => {
                  const isOpen = expandedDomain === d.domainId;
                  return (
                    <article
                      key={d.domainId}
                      data-testid={`domain-card-${d.domainId}`}
                      className={`rounded-2xl border overflow-hidden ${card}`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedDomain(isOpen ? "" : d.domainId)}
                        className="w-full text-left p-5 sm:p-6 flex flex-col gap-4 cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-base sm:text-lg font-semibold">{d.label}</h3>
                            <span
                              className="font-mono text-sm font-bold text-[#7C3AED]"
                              data-testid={`domain-score-${d.domainId}`}
                            >
                              {d.score !== null ? `${d.score}/100` : "N/A"}
                            </span>
                            {d.isDivergentWithinDomain && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider bg-amber-500/15 text-amber-500 border border-amber-500/25">
                                {d.spread} {ui.splitSuffix}
                              </span>
                            )}
                          </div>
                          <span className={subtleText}>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </span>
                        </div>

                        <div className="w-full">
                          {renderDotPlot(
                            d.domainId,
                            d.label,
                            d.score,
                            d.highestFacet,
                            d.lowestFacet,
                            d.facets
                          )}
                        </div>

                        <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                          {d.summary}
                        </p>
                      </button>

                      {isOpen && (
                        <div
                          className={`border-t ${
                            isLight
                              ? "border-[#E8EAF0] bg-[#F4F2FA]"
                              : "border-white/10 bg-black/25"
                          } p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`}
                        >
                          {d.facets.map((f) => (
                            <div
                              key={f.facetCode}
                              className={`rounded-xl border p-4 space-y-2 ${
                                isLight
                                  ? "bg-white text-[#0F1020] border-zinc-200"
                                  : "bg-[#0F1016] text-[#FAFAF8] border-white/10"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold">
                                  <span className="font-mono text-[#7C3AED] mr-1.5">
                                    {f.facetCode}
                                  </span>
                                  {f.facetLabel}
                                </span>
                                <span className="font-mono text-xs font-bold">
                                  {f.score !== null ? `${f.score}/100` : "N/A"}
                                </span>
                              </div>
                              <div
                                className={`w-full h-1.5 rounded-full overflow-hidden ${
                                  isLight ? "bg-zinc-200" : "bg-white/10"
                                }`}
                              >
                                <div
                                  className="h-full rounded-full bg-[#7C3AED]"
                                  style={{ width: `${f.score ?? 0}%` }}
                                />
                              </div>
                              <p className={`text-[11px] leading-relaxed ${subtleText}`}>
                                {f.interpretation}
                              </p>
                              <div className="text-[10px] space-y-0.5 pt-1">
                                <p>
                                  <strong className="text-emerald-500">
                                    {ui.strengthLabel}
                                  </strong>{" "}
                                  {f.strength}
                                </p>
                                <p>
                                  <strong className="text-amber-500">
                                    {ui.blindSpotLabel}
                                  </strong>{" "}
                                  {f.blindSpot}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setShowEvidenceId(
                                    showEvidenceId === f.facetCode ? null : f.facetCode
                                  )
                                }
                                className="text-[10px] font-mono uppercase tracking-wider text-[#7C3AED] hover:underline cursor-pointer print:hidden"
                              >
                                {showEvidenceId === f.facetCode
                                  ? ui.hideEvidence
                                  : ui.showEvidence}
                              </button>
                              {showEvidenceId === f.facetCode && (
                                <div
                                  className={`rounded-lg p-2 text-[9px] font-mono leading-relaxed break-words ${
                                    isLight
                                      ? "bg-zinc-100 text-zinc-700"
                                      : "bg-black/50 text-zinc-300"
                                  }`}
                                >
                                  instrument={f.evidence.instrumentId} · rule={f.evidence.ruleId} · rawMean={f.rawMean} · band={f.band}
                                  <br />
                                  {f.evidence.uncertaintyNote}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>

            {/* LAYER 03 — Internal Contradictions & Interactions (Chapter 03) */}
            <section id="ch-03" className="space-y-5">
              <div className={`rounded-3xl border overflow-hidden ${card}`}>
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
                        src="/assets/sculptures/ethereal/ch03-contradictions-light-alpha.webp"
                        alt={
                          locale === "es"
                            ? "Prisma facetado de porcelana plateada cruzado por una cinta fluida de malla violeta"
                            : "Porcelain-silver faceted prism intersected by a fluid deep-iris wireframe ribbon"
                        }
                        width={560}
                        height={560}
                        unoptimized
                        className="w-full max-w-[260px] aspect-square object-contain"
                        style={{
                          filter: "drop-shadow(0 18px 28px rgba(59,45,122,0.14))",
                        }}
                      />
                    ) : (
                      <Image
                        src={report.visuals.chapterPlates.contradictions.src}
                        alt={
                          locale === "es"
                            ? report.visuals.chapterPlates.contradictions.altEs
                            : report.visuals.chapterPlates.contradictions.altEn
                        }
                        width={960}
                        height={540}
                        unoptimized
                        className="w-full h-full object-cover aspect-[16/9] lg:aspect-auto"
                      />
                    )}
                  </div>
                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-2">
                    <p
                      className={`font-mono text-[10px] uppercase tracking-[0.25em] ${
                        isLight ? "text-[#7A3FE0]" : "text-[#7C3AED]"
                      }`}
                    >
                      {locale === "es" ? "Capa 03 · Capítulo 03" : "Layer 03 · Chapter 03"}
                    </p>
                    <h2
                      className={`font-serif text-2xl sm:text-3xl font-normal ${
                        isLight ? "text-[#3B2D7A]" : ""
                      }`}
                    >
                      {ui.interactionsHeading}
                    </h2>
                    <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                      {locale === "es"
                        ? report.visuals.chapterPlates.contradictions.motifEs
                        : report.visuals.chapterPlates.contradictions.motifEn}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.mixedTraitInteractions.map((inter) => (
                  <article key={inter.id} className={`rounded-2xl border p-6 space-y-3 ${card}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-semibold">{inter.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full border text-[9px] font-mono ${chip}`}>
                        {inter.evidence.map((e) => `${e.facet} ${e.score}/100`).join(" · ")}
                      </span>
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                      {inter.observation}
                    </p>
                    <div className="text-xs space-y-1.5 pt-1">
                      <p>
                        <strong className="text-emerald-500">{ui.strengthLabel}</strong>{" "}
                        {inter.strength}
                      </p>
                      <p>
                        <strong className="text-amber-500">{ui.blindSpotLabel}</strong>{" "}
                        {inter.blindSpot}
                      </p>
                      <p>
                        <strong className="text-[#7C3AED]">{ui.commLabel}</strong>{" "}
                        {inter.communicationNote}
                      </p>
                      <p>
                        <strong className={isLight ? "text-zinc-800" : "text-zinc-200"}>
                          {ui.decisionLabel}
                        </strong>{" "}
                        {inter.decisionReflection}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`rounded-2xl border p-5 space-y-2 ${card}`}>
                  <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#7C3AED]">
                    {ui.commBoxTitle}
                  </h3>
                  <ul className="space-y-1.5 text-xs leading-relaxed">
                    {report.communicationPreferences.map((c) => (
                      <li key={c}>• {c}</li>
                    ))}
                  </ul>
                </div>
                <div className={`rounded-2xl border p-5 space-y-2 ${card}`}>
                  <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#7C3AED]">
                    {ui.decisionBoxTitle}
                  </h3>
                  <ul className="space-y-1.5 text-xs leading-relaxed">
                    {report.decisionReflections.map((c) => (
                      <li key={c}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Layer 05 — Contextual Expression (Work, Relationships, Decisions) */}
              <div className="space-y-3 pt-4" data-testid="contextual-expression-section">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
                  {locale === "es"
                    ? "Capa 05 · Expresión Contextual"
                    : "Layer 05 · Contextual Expression"}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(["work", "relationships", "decisions"] as const).map((ctxKey) => {
                    const ctx = report.contextualExpression[ctxKey];
                    return (
                      <article
                        key={ctx.contextId}
                        className={`rounded-2xl border p-5 space-y-2.5 flex flex-col justify-between ${card}`}
                      >
                        <div className="space-y-2">
                          <div className="font-mono text-[10px] uppercase tracking-widest text-[#7C3AED]">
                            {ctx.label}
                          </div>
                          <h3 className="text-base font-semibold">{ctx.headline}</h3>
                          <p className={`text-xs leading-relaxed ${subtleText}`}>
                            {ctx.patternSuggestion}
                          </p>
                          <div className="text-[11px] space-y-1 pt-1">
                            <p>
                              <strong className="text-emerald-500">
                                {locale === "es" ? "Ventaja:" : "Advantage:"}
                              </strong>{" "}
                              {ctx.whenAdvantageous}
                            </p>
                            <p>
                              <strong className="text-amber-500">
                                {locale === "es" ? "Coste:" : "Cost:"}
                              </strong>{" "}
                              {ctx.whenCostly}
                            </p>
                          </div>
                        </div>
                        <div className={`pt-2 border-t text-[11px] space-y-1 ${isLight ? "border-zinc-200" : "border-white/10"}`}>
                          <p className="italic">{ctx.reflectionQuestion}</p>
                          <p className={`text-[10px] ${subtleText}`}>{ctx.limitation}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* LAYER 04 — Hidden Costs & Blind Spots (Chapters 04–05) */}
            <HiddenCostsInteractive
              report={report}
              locale={locale}
              isLight={isLight}
              cardClass={card}
              subtleText={subtleText}
              chipClass={chip}
            />

            {/* LAYER 05 — Personal Operating Manual (Chapters 06–09) */}
            <OperatingManualSection
              report={report}
              locale={locale}
              isLight={isLight}
              cardClass={card}
              subtleText={subtleText}
              chipClass={chip}
            />

            {/* Methodology, Thresholds & Localization Status Appendix */}
            <section className={`rounded-2xl border p-6 space-y-3 ${card}`}>
              <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7C3AED]">
                {ui.methodologySectionHeading}
              </h2>
              <p className={`text-xs leading-relaxed break-words [overflow-wrap:anywhere] ${subtleText}`}>
                <strong>{ui.thresholdsLabel}</strong> {report.thresholdDisclosure}
              </p>
              <p className={`text-xs leading-relaxed break-words [overflow-wrap:anywhere] ${subtleText}`}>
                <strong>{ui.localizationLabel}</strong> interface={String(NEO120_LOCALIZATION_STATUS.interfaceTranslated[locale])} · reportContent={String(NEO120_LOCALIZATION_STATUS.reportContentTranslated[locale])} · instrument={NEO120_LOCALIZATION_STATUS.instrumentTranslated[locale]} · editorialReview={NEO120_LOCALIZATION_STATUS.nativeEditorialReview[locale]} · psychometricValidation={NEO120_LOCALIZATION_STATUS.psychometricTranslationValidation[locale]}
              </p>
            </section>

            {/* Shareable Commissioned Identity Card (zero private answers exposed) */}
            <section
              data-testid="share-identity-card"
              className={`rounded-3xl border p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${
                isLight
                  ? "bg-gradient-to-br from-white via-[#F4F2FA] to-[#E8EAF0]/70 text-[#191724] border-[#E8EAF0] shadow-[0_6px_28px_rgba(59,45,122,0.08)]"
                  : "bg-gradient-to-br from-[#161224] via-[#0F1016] to-[#08080B] border-violet-500/25"
              }`}
            >
              <div className="flex items-center gap-5">
                <Image
                  src={
                    isLight
                      ? selectStockholmShareSculpture(report.domainAnalyses, locale).src
                      : report.commissionedCover.sculpture.src
                  }
                  alt={
                    isLight
                      ? selectStockholmShareSculpture(report.domainAnalyses, locale).alt
                      : locale === "es"
                        ? report.commissionedCover.sculpture.altEs
                        : report.commissionedCover.sculpture.altEn
                  }
                  width={192}
                  height={192}
                  unoptimized
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl shrink-0 hidden sm:block ${
                    isLight
                      ? "object-contain p-1.5 border border-[#E8EAF0] bg-[#F4F2FA]"
                      : "object-cover border border-white/15 bg-[#08080B]"
                  }`}
                />
                <div className="space-y-1.5">
                  <div
                    className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.28em] ${
                      isLight ? "text-[#7A3FE0]" : "text-violet-300"
                    }`}
                  >
                    <Share2 className="w-3 h-3" /> {ui.shareEyebrow}
                  </div>
                  <h3
                    className={`font-serif text-2xl sm:text-3xl font-normal ${
                      isLight ? "text-[#3B2D7A]" : ""
                    }`}
                  >
                    {personaLabel(persona)}
                  </h3>
                  <p
                    className={`text-xs font-mono ${
                      isLight ? "text-[#3B2D7A]/80" : "text-violet-200"
                    }`}
                  >
                    {report.commissionedCover.editorialTitle} ·{" "}
                    {report.commissionedCover.materialComposition}
                  </p>
                  <p className={`text-xs ${isLight ? "text-[#191724]/75" : "text-zinc-400"}`}>
                    {ui.peakFacetsLabel}{" "}
                    {report.highestFacets
                      .slice(0, 3)
                      .map((f) => `${f.facetCode} ${f.facetLabel} (${f.score}/100)`)
                      .join(" · ")}
                  </p>
                </div>
              </div>
              <div
                className={`text-left sm:text-right font-mono text-[10px] shrink-0 ${
                  isLight ? "text-[#191724]/65" : "text-zinc-400"
                }`}
              >
                <div>{ui.shareFooterLeft}</div>
                <div className={`mt-1 ${isLight ? "text-[#7A3FE0] font-semibold" : "text-violet-300"}`}>
                  {report.commissionedCover.reportId}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
