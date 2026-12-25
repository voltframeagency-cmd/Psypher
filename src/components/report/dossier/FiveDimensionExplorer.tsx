"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ChevronDown, ShieldCheck } from "lucide-react";
import type { Neo120Report } from "@/lib/psychology/modular/neo120-report";
import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import type { BigFiveDomainId } from "@/lib/psychology/modular/sculpture-selector";
import { buildExplorerDimensionNarrative } from "@/lib/psychology/modular/explorer-narratives";
import WebGLErrorBoundary from "@/components/ui/WebGLErrorBoundary";
import { GradientAsciiFallback } from "@/components/ui/WebGLStaticFallbacks";
import {
  BlurText,
  CountUpScore,
  DecryptedText,
} from "@/components/ui/DossierRevealPrimitives";

const GradientASCII = dynamic(() => import("@/components/ui/GradientASCII"), { ssr: false });

const DOMAIN_ORDER: BigFiveDomainId[] = [
  "NEUROTICISM",
  "EXTRAVERSION",
  "OPENNESS",
  "AGREEABLENESS",
  "CONSCIENTIOUSNESS",
];

interface AsciiEnvironmentPreset {
  shape: "horizon" | "pinch" | "rise" | "eclipse";
  colors: string[];
  lightColors: string[];
  characters: string;
  cellSize: number;
  density: number;
  glyphOpacity: number;
  gradientOpacity: number;
  glow: number;
  flow: number;
  speed: number;
  auraRgb: string;
  rimRgba: string;
}

const ASCII_ENVIRONMENTS: Record<BigFiveDomainId, AsciiEnvironmentPreset> = {
  AGREEABLENESS: {
    shape: "pinch",
    colors: ["#7c3aed", "#d8b4fe", "#c084fc", "#3b0764"],
    lightColors: ["#f4f2fa", "#e8eaf0", "#7a3fe0", "#c855b8"],
    characters: " ·~=+xS8#",
    cellSize: 18,
    density: 0.72,
    glyphOpacity: 0.66,
    gradientOpacity: 0.42,
    glow: 0.4,
    flow: 0.85,
    speed: 0.75,
    auraRgb: "139, 92, 246",
    rimRgba: "rgba(167, 139, 250, 0.30)",
  },
  OPENNESS: {
    shape: "eclipse",
    colors: ["#6d28d9", "#93c5fd", "#c4b5fd", "#2e1065"],
    lightColors: ["#f4f2fa", "#e8eaf0", "#7a3fe0", "#3b2d7a"],
    characters: " ·.*+oO0@",
    cellSize: 17,
    density: 0.7,
    glyphOpacity: 0.68,
    gradientOpacity: 0.44,
    glow: 0.46,
    flow: 1.0,
    speed: 0.85,
    auraRgb: "129, 140, 248",
    rimRgba: "rgba(147, 197, 253, 0.36)",
  },
  CONSCIENTIOUSNESS: {
    shape: "horizon",
    colors: ["#4c1d95", "#cbd5e1", "#7c3aed", "#1e1b4b"],
    lightColors: ["#e8eaf0", "#9896b8", "#3b2d7a", "#7a3fe0"],
    characters: " ·-+=[]#",
    cellSize: 18,
    density: 0.68,
    glyphOpacity: 0.64,
    gradientOpacity: 0.38,
    glow: 0.36,
    flow: 0.35,
    speed: 0.45,
    auraRgb: "139, 92, 246",
    rimRgba: "rgba(196, 181, 253, 0.30)",
  },
  EXTRAVERSION: {
    shape: "rise",
    colors: ["#7c3aed", "#f5f3ff", "#a78bfa", "#3b0764"],
    lightColors: ["#f4f2fa", "#e8eaf0", "#c855b8", "#7a3fe0"],
    characters: " ·:;+=xX#",
    cellSize: 17,
    density: 0.76,
    glyphOpacity: 0.68,
    gradientOpacity: 0.44,
    glow: 0.48,
    flow: 1.05,
    speed: 0.95,
    auraRgb: "167, 139, 250",
    rimRgba: "rgba(216, 180, 254, 0.32)",
  },
  NEUROTICISM: {
    shape: "eclipse",
    colors: ["#4c1d95", "#a78bfa", "#312e81", "#17153b"],
    lightColors: ["#f4f2fa", "#e8eaf0", "#3b2d7a", "#7a3fe0"],
    characters: " ·:~-=oO",
    cellSize: 19,
    density: 0.66,
    glyphOpacity: 0.62,
    gradientOpacity: 0.42,
    glow: 0.38,
    flow: 0.75,
    speed: 0.6,
    auraRgb: "124, 58, 237",
    rimRgba: "rgba(167, 139, 250, 0.26)",
  },
};

const ETHEREAL_MATERIAL_LABELS: Record<BigFiveDomainId, { en: string; es: string }> = {
  OPENNESS: {
    en: "Porcelain Silver · Parabolic Wireframe",
    es: "Porcelana Plateada · Malla Parabólica",
  },
  CONSCIENTIOUSNESS: {
    en: "Porcelain Silver · Calibrated Meridian",
    es: "Porcelana Plateada · Meridiano Calibrado",
  },
  EXTRAVERSION: {
    en: "Porcelain Silver · Radial Wireframe",
    es: "Porcelana Plateada · Malla Radial",
  },
  AGREEABLENESS: {
    en: "Porcelain Silver · Tensile Bridge",
    es: "Porcelana Plateada · Puente de Tensión",
  },
  NEUROTICISM: {
    en: "Frosted Porcelain · Acoustic Veil",
    es: "Porcelana Esmerilada · Velo Acústico",
  },
};

function toAlphaDimensionSrc(src: string, isLight: boolean): string {
  if (isLight) {
    if (src.includes("openness-crystal")) {
      return "/assets/sculptures/ethereal/openness-aperture-light-alpha.webp";
    }
    if (src.includes("conscientiousness-titanium")) {
      return "/assets/sculptures/ethereal/conscientiousness-meridian-light-alpha.webp";
    }
    if (src.includes("extraversion-aluminium")) {
      return "/assets/sculptures/ethereal/extraversion-resonance-light-alpha.webp";
    }
    if (src.includes("agreeableness-ceramic")) {
      return "/assets/sculptures/ethereal/agreeableness-bridge-light-alpha.webp";
    }
    if (src.includes("neuroticism-smoked-glass")) {
      return "/assets/sculptures/ethereal/neuroticism-veil-light-alpha.webp";
    }
  }
  return src.startsWith("/assets/sculptures/dimensions/") && !src.endsWith("-alpha.webp")
    ? src.replace(/\.webp$/, "-alpha.webp")
    : src;
}

const COPY = {
  en: {
    selectorHeading: "Explore your five personality dimensions",
    whyToggle: "Why this appears in your report",
    facetsHeading: "Supporting facets",
    connectHeading: "How these findings connect",
    methodologyToggle: "Methodology details",
    spreadLabel: "internal spread",
    flatLabel: "Uniform across all 6 facets",
    everydayLabel: "Everyday expression",
    advantageLabel: "When advantageous",
    costLabel: "When costly",
    bandLow: "Low",
    bandBalanced: "Balanced",
    bandHigh: "High",
    bandUnavailable: "Insufficient data",
    syntheticBadge: "Synthetic editorial example",
  },
  es: {
    selectorHeading: "Explora tus cinco dimensiones de personalidad",
    whyToggle: "Por qué aparece esto en tu informe",
    facetsHeading: "Facetas de respaldo",
    connectHeading: "Cómo se conectan estos hallazgos",
    methodologyToggle: "Detalles metodológicos",
    spreadLabel: "brecha interna",
    flatLabel: "Uniforme en las 6 facetas",
    everydayLabel: "Expresión cotidiana",
    advantageLabel: "Cuándo favorece",
    costLabel: "Cuándo genera coste",
    bandLow: "Bajo",
    bandBalanced: "Equilibrado",
    bandHigh: "Alto",
    bandUnavailable: "Datos insuficientes",
    syntheticBadge: "Ejemplo editorial sintético",
  },
} as const;

export interface FiveDimensionExplorerProps {
  report: Neo120Report;
  locale: Neo120Locale;
  theme: "obsidian" | "stockholm";
  /** Optional external key bumped by internal review tooling to replay the 1.5s reveal */
  replayKey?: number;
  /** Shows subtle synthetic example notice on public previews */
  showSyntheticBadge?: boolean;
  /** Optional slot directly underneath (e.g., 9-chapter jump strip on /report/deep-preview) */
  footerSlot?: React.ReactNode;
  /** Preserves outer cover test ID when mounted as Layer 01 */
  testId?: string;
}

export default function FiveDimensionExplorer({
  report,
  locale,
  theme,
  replayKey = 0,
  showSyntheticBadge = false,
  footerSlot,
  testId,
}: FiveDimensionExplorerProps) {
  const isLight = theme === "stockholm";
  const ui = COPY[locale];

  const defaultDomain: BigFiveDomainId =
    report.visuals.dominantDomainId === "BALANCED"
      ? "AGREEABLENESS"
      : report.visuals.dominantDomainId;

  const [selectedDomain, setSelectedDomain] = useState<BigFiveDomainId>(defaultDomain);
  const [transitioning, setTransitioning] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [showMethodology, setShowMethodology] = useState(false);
  const [skipReveal, setSkipReveal] = useState(false);
  const [revealedPhase, setRevealedPhase] = useState(false);
  const [hasSwitchedDomain, setHasSwitchedDomain] = useState(false);

  const transitionTimerRef = useRef<number | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevDigestRef = useRef(report.reproducibilityDigest);

  // Sync default domain when switching persona profile
  useEffect(() => {
    if (prevDigestRef.current === report.reproducibilityDigest) return;
    prevDigestRef.current = report.reproducibilityDigest;
    const t = window.setTimeout(() => {
      setSelectedDomain(defaultDomain);
      setShowWhy(false);
      setShowMethodology(false);
    }, 0);
    return () => window.clearTimeout(t);
  }, [report.reproducibilityDigest, defaultDomain]);

  // One-time choreographed 1.5s reveal (returns smoothly if already seen or reduced-motion)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadySeen =
      replayKey === 0 && window.sessionStorage.getItem("psypher_explorer_revealed") === "1";
    const t = window.setTimeout(() => {
      if (reduced || alreadySeen) {
        setSkipReveal(true);
        setRevealedPhase(true);
        return;
      }
      setSkipReveal(false);
      setRevealedPhase(false);
      window.sessionStorage.setItem("psypher_explorer_revealed", "1");
      window.setTimeout(() => setRevealedPhase(true), 60);
    }, 0);
    return () => window.clearTimeout(t);
  }, [replayKey]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const handleSelectDomain = (domId: BigFiveDomainId, focusTab = false) => {
    if (domId === selectedDomain && !focusTab) return;
    if (focusTab) {
      const idx = DOMAIN_ORDER.indexOf(domId);
      tabRefs.current[idx]?.focus();
    }
    if (domId === selectedDomain) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }

    if (reduced) {
      setSelectedDomain(domId);
      return;
    }

    // Crisp 180–220ms narrative crossfade while sculpture/ASCII retain 520ms motion
    setTransitioning(true);
    setHasSwitchedDomain(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setSelectedDomain(domId);
      transitionTimerRef.current = window.setTimeout(() => {
        setTransitioning(false);
        transitionTimerRef.current = null;
      }, 40);
    }, 140);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % DOMAIN_ORDER.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + DOMAIN_ORDER.length) % DOMAIN_ORDER.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = DOMAIN_ORDER.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      handleSelectDomain(DOMAIN_ORDER[nextIdx], true);
    }
  };

  const activeDomainData = useMemo(
    () =>
      report.domainAnalyses.find((d) => d.domainId === selectedDomain) ??
      report.domainAnalyses[0],
    [report, selectedDomain]
  );

  const narrative = useMemo(
    () => buildExplorerDimensionNarrative(activeDomainData, locale),
    [activeDomainData, locale]
  );

  const activeEnv = ASCII_ENVIRONMENTS[selectedDomain];
  // Strictly locked to plinthless/alpha strengthAsset — NEVER opaque overextension boxes
  const activePairedVisual = report.visuals.hiddenCostVisuals[selectedDomain];
  const activeSculptureSrc = toAlphaDimensionSrc(activePairedVisual.strengthAsset, isLight);
  const activeSculptureAlt =
    locale === "es" ? activePairedVisual.strengthAltEs : activePairedVisual.strengthAltEn;

  const bandLabel = (band: string) => {
    if (band === "high") return ui.bandHigh;
    if (band === "low") return ui.bandLow;
    if (band === "balanced") return ui.bandBalanced;
    return ui.bandUnavailable;
  };

  const surfaceClass = isLight
    ? "bg-[#F4F2FA] text-[#191724] border-[#E8EAF0]"
    : "bg-[#07070A] text-[#F5F5F7] border-white/[0.08]";
  const mutedText = isLight ? "text-[#3B2D7A]/80" : "text-zinc-300";
  const subtleText = isLight ? "text-[#191724]/70" : "text-zinc-400";
  const dividerClass = isLight ? "border-[#E8EAF0]" : "border-white/[0.06]";

  const leadEyebrow = `${narrative.eyebrow.toUpperCase()} · ${report.commissionedCover.reportId}`;

  return (
    <section
      id="ch-01"
      data-testid={testId}
      className={`rounded-3xl border overflow-hidden transition-colors duration-300 ${surfaceClass}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        {/* Left Editorial Narrative Column */}
        <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-10 sm:py-12 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#7C3AED]">
              <DecryptedText
                key={`${report.reproducibilityDigest}-${replayKey}`}
                text={leadEyebrow}
                delayMs={240}
                durationMs={500}
                skip={skipReveal || hasSwitchedDomain}
              />
            </div>
            {showSyntheticBadge && (
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${isLight
                  ? "border-zinc-300 text-zinc-600 bg-white/60"
                  : "border-white/12 text-zinc-400 bg-white/[0.03]"
                  }`}
              >
                <ShieldCheck className="w-3 h-3 text-[#7C3AED]" />
                {ui.syntheticBadge}
              </span>
            )}
          </div>

          <div
            className={`space-y-5 transition-opacity duration-200 ease-out ${transitioning ? "opacity-0" : "opacity-100"
              }`}
          >
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.05]">
              <BlurText
                key={`${selectedDomain}-${locale}-${report.reproducibilityDigest}-${replayKey}`}
                text={narrative.headline}
                delayMs={skipReveal || hasSwitchedDomain ? 0 : 300}
                skip={skipReveal || hasSwitchedDomain}
              />
            </h1>

            <p className={`text-base sm:text-[17px] leading-[1.68] max-w-[54ch] ${mutedText}`}>
              {narrative.interpretation}
            </p>

            {/* Monograph italic EB Garamond reflection question */}
            <blockquote
              className={`italic text-[1.28rem] sm:text-[1.42rem] leading-[1.48] max-w-[46ch] border-l border-[#7C3AED]/75 pl-5 ${isLight ? "text-zinc-800" : "text-[#ECE4D6]"
                }`}
              style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
            >
              {narrative.reflectionQuestion}
            </blockquote>
          </div>

          {/* Premium Analytical Evidence Drawer */}
          <div className="pt-1">
            <button
              type="button"
              data-testid="why-drawer-toggle"
              aria-expanded={showWhy}
              onClick={() => setShowWhy((s) => !s)}
              className={`inline-flex items-center gap-2 text-xs font-medium tracking-wide cursor-pointer transition-colors ${isLight
                ? "text-zinc-800 hover:text-[#6D28D9]"
                : "text-zinc-200 hover:text-white"
                }`}
            >
              <span className="border-b border-current pb-0.5">{ui.whyToggle}</span>
              <span
                className={`transition-transform duration-300 ${showWhy ? "rotate-180" : "rotate-0"
                  }`}
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </span>
            </button>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${showWhy ? "grid-rows-[1fr] opacity-100 mt-4" : "grid-rows-[0fr] opacity-0 mt-0"
                }`}
            >
              <div className="overflow-hidden">
                <div
                  data-testid="why-drawer-body"
                  className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${isLight
                    ? "bg-white border-zinc-200 text-zinc-900"
                    : "bg-white/[0.03] border-white/10 text-zinc-100"
                    }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.18em]">
                    <span className="text-[#7C3AED]">{ui.facetsHeading}</span>
                    <span className={subtleText}>
                      {narrative.domainLabel} · {narrative.score ?? "—"}/100 ·{" "}
                      {bandLabel(narrative.band)}
                      {narrative.spreadClass === "flat"
                        ? ` · ${ui.flatLabel}`
                        : narrative.spread !== null
                          ? ` · ${narrative.spread} ${ui.spreadLabel}`
                          : ""}
                    </span>
                  </div>

                  {/* Six Underlying Facets with compact 0-100 bars and 35/65 guides */}
                  <ul className="space-y-2.5" data-testid="evidence-facet-list">
                    {narrative.facets.map((f) => (
                      <li
                        key={f.facetCode}
                        data-testid={`evidence-facet-row-${f.facetCode}`}
                        className="grid grid-cols-12 items-center gap-2 text-xs"
                      >
                        <span className="col-span-5 sm:col-span-5 leading-tight">
                          <span className="font-mono text-[10px] text-[#7C3AED] mr-1.5">
                            {f.facetCode}
                          </span>
                          <span className="font-medium">{f.facetLabel}</span>
                        </span>
                        <div className="col-span-4 sm:col-span-5 relative h-2 rounded-full overflow-hidden bg-zinc-500/20">
                          <span
                            aria-hidden="true"
                            className="absolute top-0 bottom-0 left-[35%] w-px bg-current opacity-20"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-0 bottom-0 left-[65%] w-px bg-current opacity-20"
                          />
                          <div
                            className="h-full rounded-full bg-[#7C3AED] transition-all duration-[350ms]"
                            style={{ width: `${f.score ?? 0}%` }}
                          />
                        </div>
                        <span className="col-span-3 sm:col-span-2 text-right font-mono tabular-nums text-[11px]">
                          {f.score !== null ? `${f.score}/100` : "N/A"}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Wave 5D Contextual Expression & Trade-offs */}
                  {narrative.band !== "insufficient_information" && (
                    <div
                      className={`pt-3 border-t grid grid-cols-1 gap-2 text-xs leading-relaxed ${dividerClass}`}
                      data-testid="evidence-contextual-tradeoffs"
                    >
                      <p className={mutedText}>
                        <strong className={isLight ? "text-zinc-900" : "text-zinc-100"}>
                          {ui.everydayLabel}:
                        </strong>{" "}
                        {narrative.everydayManifestation}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <p className={mutedText}>
                          <strong className="text-emerald-500">{ui.advantageLabel}:</strong>{" "}
                          {narrative.whenAdvantageous}
                        </p>
                        <p className={mutedText}>
                          <strong className="text-amber-500">{ui.costLabel}:</strong>{" "}
                          {narrative.whenCostly}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className={`pt-3 border-t space-y-1.5 ${dividerClass}`}>
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#7C3AED]">
                      {ui.connectHeading}
                    </div>
                    <p className={`text-xs leading-relaxed ${mutedText}`}>
                      {narrative.connectionRationale}
                    </p>
                    <p className={`text-[11px] leading-relaxed ${subtleText}`}>
                      {narrative.measurementLimitation}
                    </p>
                  </div>

                  {/* Nested Expandable Methodology Details */}
                  <div className={`pt-2 border-t ${dividerClass}`}>
                    <button
                      type="button"
                      data-testid="methodology-details-toggle"
                      aria-expanded={showMethodology}
                      onClick={() => setShowMethodology((m) => !m)}
                      className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider cursor-pointer ${isLight
                        ? "text-zinc-600 hover:text-[#6D28D9]"
                        : "text-zinc-400 hover:text-violet-300"
                        }`}
                    >
                      <span>{ui.methodologyToggle}</span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform duration-200 ${showMethodology ? "rotate-180" : "rotate-0"
                          }`}
                      />
                    </button>
                    {showMethodology && (
                      <p
                        data-testid="methodology-details-body"
                        className={`mt-2 text-[10px] font-mono leading-relaxed break-words [overflow-wrap:anywhere] ${subtleText}`}
                      >
                        instrument={report.instrumentId} · version={report.reportVersion} · id={report.commissionedCover.reportId}
                        <br />
                        {report.thresholdDisclosure}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Accessible Zero-Truncation Five-Dimension Selector */}
          <div className={`pt-5 border-t space-y-3 ${dividerClass}`}>
            <h2
              id="explorer-tablist-heading"
              className={`text-xs font-medium tracking-wide ${mutedText}`}
            >
              {ui.selectorHeading}
            </h2>
            <div
              role="tablist"
              aria-labelledby="explorer-tablist-heading"
              className="grid grid-cols-2 sm:grid-cols-3 gap-2"
            >
              {DOMAIN_ORDER.map((domId, idx) => {
                const domData = report.domainAnalyses.find((d) => d.domainId === domId);
                const selected = domId === selectedDomain;
                const scoreVal = domData?.score ?? null;
                const label = domData?.label ?? domId;
                // Show crisp core domain title without truncating Spanish names
                const shortLabel =
                  domId === "OPENNESS"
                    ? locale === "es"
                      ? "Apertura"
                      : "Openness"
                    : label;

                return (
                  <button
                    key={domId}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    tabIndex={selected ? 0 : -1}
                    aria-selected={selected}
                    data-testid={`explorer-dim-${domId}`}
                    onClick={() => handleSelectDomain(domId)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`group relative text-left rounded-xl px-3.5 py-2.5 min-h-[56px] border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${selected
                      ? isLight
                        ? "bg-white border-[#6D28D9] shadow-sm"
                        : "bg-white/[0.07] border-[#A78BFA]/70 shadow-[0_0_20px_rgba(124,58,237,0.18)]"
                      : isLight
                        ? "bg-white/50 border-zinc-200 hover:bg-white hover:border-zinc-400"
                        : "bg-white/[0.02] border-white/[0.08] hover:bg-white/[0.05] hover:border-white/20"
                      }`}
                  >
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 left-3 right-3 h-[2px] rounded-full bg-[#7C3AED]"
                      />
                    )}
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span
                        data-testid={`explorer-dim-label-${domId}`}
                        className={`text-[11px] font-medium leading-tight ${selected
                          ? isLight
                            ? "text-[#4C1D95]"
                            : "text-violet-200"
                          : isLight
                            ? "text-zinc-700"
                            : "text-zinc-300"
                          }`}
                      >
                        {shortLabel}
                      </span>
                      <span className="text-xs font-mono tabular-nums font-semibold">
                        <CountUpScore
                          value={scoreVal}
                          delayMs={skipReveal ? 0 : 750 + idx * 65}
                          skip={skipReveal}
                        />
                      </span>
                    </div>
                    <div
                      className={`h-[2px] w-full rounded-full overflow-hidden mt-2 ${isLight ? "bg-zinc-200" : "bg-white/10"
                        }`}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${selected ? "bg-[#7C3AED]" : isLight ? "bg-zinc-400" : "bg-[#7C3AED]/60"
                          }`}
                        style={{
                          width: revealedPhase ? `${scoreVal ?? 0}%` : "0%",
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Floating Sculpture & Adaptive Atmosphere Stage */}
        <div
          className={`lg:col-span-6 relative overflow-hidden flex items-center justify-center p-8 sm:p-12 border-t lg:border-t-0 lg:border-l ${dividerClass} min-h-[420px] sm:min-h-[520px] ${isLight ? "bg-[#F4F2FA]" : "bg-[#060609]"
            }`}
        >
          {/* Adaptive Generative Environment (Single live WebGL2 canvas, smoothly switching Obsidian ↔ Stockholm) */}
          <div
            className={`absolute inset-0 z-0 pointer-events-none transition-all duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${revealedPhase
              ? transitioning
                ? "opacity-45 scale-[0.97]"
                : "opacity-100 scale-100"
              : "opacity-0 scale-95"
              }`}
          >
            <WebGLErrorBoundary
              name="ExplorerGradientASCII"
              fallback={<GradientAsciiFallback lightMode={isLight} />}
            >
              <GradientASCII
                key={selectedDomain}
                lightMode={isLight}
                colors={isLight ? activeEnv.lightColors : activeEnv.colors}
                shape={activeEnv.shape}
                characters={activeEnv.characters}
                cellSize={activeEnv.cellSize}
                density={activeEnv.density}
                glyphOpacity={
                  isLight
                    ? Number((activeEnv.glyphOpacity * 0.85).toFixed(2))
                    : activeEnv.glyphOpacity
                }
                gradientOpacity={
                  isLight
                    ? Number((activeEnv.gradientOpacity * 0.65).toFixed(2))
                    : activeEnv.gradientOpacity
                }
                glow={
                  isLight
                    ? Number((activeEnv.glow * 0.45).toFixed(2))
                    : activeEnv.glow
                }
                flow={activeEnv.flow}
                speed={activeEnv.speed}
                intro={false}
              />
            </WebGLErrorBoundary>
          </div>

          {/* Theme-aware radial edge vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[1] pointer-events-none"
            style={{
              background: isLight
                ? "radial-gradient(ellipse 68% 68% at 50% 48%, rgba(244,242,250,0.08) 0%, rgba(244,242,250,0.58) 72%, rgba(244,242,250,0.95) 100%)"
                : "radial-gradient(ellipse 68% 68% at 50% 48%, rgba(6,6,9,0.22) 0%, rgba(6,6,9,0.68) 72%, rgba(6,6,9,0.92) 100%)",
            }}
          />

          {/* Subtle radiating optical caustics for Openness crystal prism */}
          {selectedDomain === "OPENNESS" && (
            <div
              aria-hidden="true"
              className={`absolute z-[2] pointer-events-none w-[520px] h-[520px] rounded-full blur-[22px] transition-opacity duration-500 ${transitioning
                ? "opacity-20"
                : isLight
                  ? "opacity-35"
                  : "opacity-55"
                }`}
              style={{
                background:
                  "conic-gradient(from 18deg, transparent 0deg, rgba(147,197,253,0.18) 28deg, transparent 62deg, rgba(167,139,250,0.20) 115deg, transparent 152deg, rgba(196,181,253,0.15) 210deg, transparent 250deg, rgba(129,140,248,0.18) 310deg, transparent 360deg)",
              }}
            />
          )}

          {/* Concentrated breathing violet aura behind sculpture */}
          <div
            aria-hidden="true"
            className="absolute z-[2] pointer-events-none w-[440px] h-[440px] rounded-full blur-[90px] psypher-aura-breathe"
            style={{
              background: isLight
                ? `radial-gradient(circle, rgba(${activeEnv.auraRgb}, 0.14) 0%, rgba(${activeEnv.auraRgb}, 0.03) 58%, transparent 78%)`
                : `radial-gradient(circle, rgba(${activeEnv.auraRgb}, 0.28) 0%, rgba(${activeEnv.auraRgb}, 0.06) 58%, transparent 78%)`,
            }}
          />

          {/* Floating Alpha-Isolated Sculpture (ALWAYS strengthAsset, +15% larger, 8s vertical float) */}
          <div
            className={`relative z-10 flex flex-col items-center justify-center w-full transition-all duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${revealedPhase
              ? transitioning
                ? "opacity-0 scale-[0.95] blur-[4px]"
                : "opacity-100 scale-100 blur-0"
              : "opacity-0 scale-[0.95] blur-[6px]"
              }`}
          >
            <div className="w-full max-w-[460px] sm:max-w-[510px] aspect-square flex items-center justify-center psypher-float">
              <Image
                key={activeSculptureSrc}
                src={activeSculptureSrc}
                alt={activeSculptureAlt}
                data-testid="dossier-cover-sculpture"
                width={768}
                height={768}
                unoptimized
                priority
                className="w-full h-full object-contain"
                style={{
                  filter: isLight
                    ? "drop-shadow(0 28px 46px rgba(20,20,24,0.18))"
                    : `drop-shadow(0 0 26px ${activeEnv.rimRgba}) drop-shadow(0 30px 50px rgba(0,0,0,0.72))`,
                }}
              />
            </div>

            {/* Ground shadow synced inversely with floating height */}
            <div
              aria-hidden="true"
              className={`w-[210px] h-[20px] -mt-6 rounded-full blur-[18px] psypher-shadow-breathe pointer-events-none ${isLight ? "bg-zinc-900/30" : "bg-black"
                }`}
            />
          </div>

          {/* Quiet specimen caption (zero technical environment names) */}
          <div
            className={`absolute bottom-4 left-5 right-5 z-20 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.18em] ${isLight ? "text-zinc-500" : "text-zinc-400/85"
              }`}
          >
            <span>
              {isLight
                ? ETHEREAL_MATERIAL_LABELS[selectedDomain][locale]
                : locale === "es"
                  ? activePairedVisual.materialEs
                  : activePairedVisual.materialEn}
            </span>
            <span>
              {narrative.domainLabel} · {narrative.score ?? "—"}/100
            </span>
          </div>
        </div>
      </div>

      {footerSlot}
    </section>
  );
}
