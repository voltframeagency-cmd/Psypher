"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { Neo120Report } from "@/lib/psychology/modular/neo120-report";
import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import type { BigFiveDomainId } from "@/lib/psychology/modular/sculpture-selector";
import { WAVE5_UI } from "@/lib/psychology/modular/neo120-wave5-locales";
import WebGLErrorBoundary from "@/components/ui/WebGLErrorBoundary";
import { isReducedMotionPreferred } from "@/lib/webgl/capabilities";

const PatternWaves = dynamic(() => import("@/components/ui/PatternWaves"), { ssr: false });
const PixelBlast = dynamic(() => import("@/components/ui/PixelBlast"), { ssr: false });

type HiddenCostTab = "strength" | "overextended" | "watch";

interface HiddenCostsInteractiveProps {
  report: Neo120Report;
  locale: Neo120Locale;
  isLight: boolean;
  cardClass: string;
  subtleText: string;
  chipClass: string;
}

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

function toAlphaSrc(src: string, isLight: boolean): string {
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
    if (src.includes("neuroticism-overextended")) {
      return "/assets/sculptures/overextension/neuroticism-overextended-light-alpha.webp";
    }
  }
  if (src.endsWith("-alpha.webp")) return src;
  return src.replace(/\.webp$/, "-alpha.webp");
}

function renderDomainShader(
  domainId: BigFiveDomainId,
  showOverextended: boolean,
  isLight: boolean,
  stageBg: string
) {
  if (domainId === "CONSCIENTIOUSNESS") {
    return (
      <WebGLErrorBoundary
        name="HiddenCostPixelBlastConsc"
        fallback={<div className={`absolute inset-0 ${stageBg}`} />}
      >
        <PixelBlast
          variant="square"
          pixelSize={3}
          color={isLight ? "#7a3fe0" : "#9852de"}
          accentColor={isLight ? "#c855b8" : "#411783"}
          patternScale={2}
          patternDensity={1}
          softness={0.6}
          glow={isLight ? 0.2 : 0.45}
          twinkle={0.25}
          drift={showOverextended ? 0.28 : 0.14}
          hoverEffect="reveal"
          enableRipples
          edgeFade={0.22}
          transparent
          lightMode={isLight}
          intro={false}
        />
      </WebGLErrorBoundary>
    );
  }

  if (domainId === "OPENNESS") {
    return (
      <WebGLErrorBoundary
        name="HiddenCostPixelBlastOpen"
        fallback={<div className={`absolute inset-0 ${stageBg}`} />}
      >
        <PixelBlast
          variant="diamond"
          pixelSize={3}
          color={isLight ? "#3b2d7a" : "#a78bfa"}
          accentColor={isLight ? "#c855b8" : "#6d28d9"}
          patternScale={2}
          patternDensity={1}
          softness={0.6}
          glow={isLight ? 0.2 : 0.42}
          twinkle={0.35}
          drift={showOverextended ? 0.3 : 0.18}
          hoverEffect="reveal"
          enableRipples
          edgeFade={0.22}
          transparent
          lightMode={isLight}
          intro={false}
        />
      </WebGLErrorBoundary>
    );
  }

  const pattern =
    domainId === "AGREEABLENESS"
      ? "plus"
      : domainId === "EXTRAVERSION"
        ? "dot"
        : "line";
  const wave = showOverextended
    ? "ripple"
    : domainId === "EXTRAVERSION"
      ? "swell"
      : "silk";

  return (
    <WebGLErrorBoundary
      name={`HiddenCostPatternWaves-${domainId}`}
      fallback={<div className={`absolute inset-0 ${stageBg}`} />}
    >
      <PatternWaves
        preset="silk"
        pattern={pattern}
        wave={wave}
        color={isLight ? (domainId === "EXTRAVERSION" ? "#c855b8" : "#7a3fe0") : "#8b5cf6"}
        backgroundColor={isLight ? "#f4f2fa" : "#0b0b0c"}
        opacity={isLight ? (domainId === "EXTRAVERSION" ? 0.62 : 0.78) : 0.98}
        contrast={isLight ? 1.25 : 1.45}
        fade="edges"
        interactive
        cursorSize={50}
        cursorStrength={0.6}
        intro={false}
      />
    </WebGLErrorBoundary>
  );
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
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTabs, setActiveTabs] = useState<Record<string, HiddenCostTab>>({});
  const [activeShaderIdx, setActiveShaderIdx] = useState<number>(0);
  const [inView, setInView] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  // Single-active-canvas GPU budget: mount shader only when Layer 04 enters viewport
  useEffect(() => {
    const t = window.setTimeout(() => {
      setReducedMotion(isReducedMotionPreferred());
    }, 0);
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return () => window.clearTimeout(t);
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
        }
      },
      { rootMargin: "120px" }
    );
    obs.observe(el);
    return () => {
      window.clearTimeout(t);
      obs.disconnect();
    };
  }, []);

  const getTab = (domainId: string): HiddenCostTab => activeTabs[domainId] ?? "strength";

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--spot-x", `${x}px`);
    e.currentTarget.style.setProperty("--spot-y", `${y}px`);
  };

  const stageBg = isLight ? "bg-[#F4F2FA]" : "bg-[#0B0B0C]";

  return (
    <div className="space-y-10">
      {/* Chapter 04 — Nettle Trait Trade-Offs with Paired Alpha Sculptures + Interchangeable Shaders */}
      <section ref={sectionRef} id="ch-04" className="space-y-5">
        <div className="space-y-1.5">
          <p className={`font-mono text-[10px] uppercase tracking-[0.25em] ${isLight ? "text-[#7A3FE0]" : "text-[#7C3AED]"}`}>
            {w5.hiddenCostsEyebrow}
          </p>
          <h2 className={`font-serif text-2xl sm:text-3xl font-normal ${isLight ? "text-[#3B2D7A]" : ""}`}>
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
            const activeSrc = toAlphaSrc(
              showOverextended ? item.overextendedAsset : item.strengthAsset,
              isLight
            );
            const activeAlt = showOverextended ? item.overextendedAlt : item.strengthAlt;
            const isShaderActive = inView && !reducedMotion && activeShaderIdx === idx;

            const activeCopy =
              tab === "strength"
                ? item.strengthState
                : tab === "overextended"
                  ? item.overextendedState
                  : item.whatToWatchFor;

            const tabBtnClass = (selected: boolean) =>
              `px-2.5 py-1.5 rounded-full text-[10px] font-mono transition-colors duration-150 cursor-pointer ${
                selected
                  ? isLight
                    ? "bg-[#7A3FE0] text-white"
                    : "bg-[#6D28D9] text-white"
                  : isLight
                    ? "bg-[#F4F2FA] text-[#3B2D7A] hover:bg-[#E8EAF0]"
                    : "bg-white/5 text-zinc-300 hover:bg-white/10"
              }`;

            const statusBadgeClass = showOverextended
              ? isLight
                ? "bg-amber-100/90 border-amber-400/50 text-amber-800"
                : "bg-amber-500/20 border-amber-400/40 text-amber-200"
              : isLight
                ? "bg-emerald-100/90 border-emerald-400/50 text-emerald-800"
                : "bg-emerald-500/20 border-emerald-400/40 text-emerald-200";

            return (
              <article
                key={item.domainId}
                data-testid={`hidden-cost-card-${idx}`}
                onPointerEnter={() => setActiveShaderIdx(idx)}
                onPointerMove={handleCardPointerMove}
                onFocus={() => setActiveShaderIdx(idx)}
                className={`group relative rounded-3xl border overflow-hidden flex flex-col ${cardClass}`}
              >
                {/* Lightweight CSS SpotlightCard cursor sheen (zero extra WebGL cost) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: isLight
                      ? "radial-gradient(320px circle at var(--spot-x, 50%) var(--spot-y, 25%), rgba(109,40,217,0.08), transparent 65%)"
                      : "radial-gradient(320px circle at var(--spot-x, 50%) var(--spot-y, 25%), rgba(167,139,250,0.12), transparent 65%)",
                  }}
                />

                <div
                  className={`relative aspect-square overflow-hidden border-b flex items-center justify-center p-6 ${stageBg} ${
                    isLight ? "border-[#E8EAF0]" : "border-white/10"
                  }`}
                >
                  {/* Shader backdrop (single live WebGL2 canvas on active card; calm CSS field on idle cards) */}
                  <div className="absolute inset-0 z-0 pointer-events-none">
                    {isShaderActive ? (
                      renderDomainShader(item.domainId, showOverextended, isLight, stageBg)
                    ) : (
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundImage: isLight
                            ? "radial-gradient(rgba(59,45,122,0.18) 1px, transparent 1px), radial-gradient(circle at 50% 48%, rgba(122,63,224,0.09), rgba(244,242,250,0.96) 76%)"
                            : "radial-gradient(rgba(139,92,246,0.22) 1px, transparent 1px), radial-gradient(circle at 50% 48%, rgba(124,58,237,0.16), rgba(11,11,12,0.96) 78%)",
                          backgroundSize: "14px 14px, 100% 100%",
                        }}
                      />
                    )}
                  </div>

                  {/* Softened edge vignette so PatternWaves & PixelBlast stay crisp on Obsidian */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 z-[1] pointer-events-none"
                    style={{
                      background: isLight
                        ? "radial-gradient(ellipse 74% 74% at 50% 50%, rgba(244,242,250,0.03) 0%, rgba(244,242,250,0.34) 80%, rgba(244,242,250,0.72) 100%)"
                        : "radial-gradient(ellipse 74% 74% at 50% 50%, rgba(11,11,12,0.02) 0%, rgba(11,11,12,0.28) 80%, rgba(11,11,12,0.68) 100%)",
                    }}
                  />

                  {/* Alpha-isolated sculpture floating inside the active field */}
                  <div className="relative z-10 w-[86%] h-[86%] flex items-center justify-center">
                    <Image
                      key={activeSrc}
                      src={activeSrc}
                      alt={activeAlt}
                      width={768}
                      height={768}
                      unoptimized
                      data-testid={idx === 0 ? "hidden-cost-primary-img" : undefined}
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                      style={{
                        filter: isLight
                          ? "drop-shadow(0 20px 32px rgba(20,20,24,0.18))"
                          : "drop-shadow(0 22px 38px rgba(0,0,0,0.72))",
                      }}
                    />
                  </div>

                  <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full border text-[9px] font-mono uppercase tracking-wider backdrop-blur-sm ${
                        isLight
                          ? "bg-white/85 border-zinc-300 text-zinc-800"
                          : "bg-black/70 border-white/15 text-white"
                      }`}
                    >
                      {item.domainLabel} · {item.score !== null ? `${item.score}/100` : "N/A"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider backdrop-blur-sm border ${statusBadgeClass}`}
                    >
                      {showOverextended ? w5.tabOverextended : w5.tabStrength}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4 relative z-20">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold leading-snug">{item.headline}</h3>
                      <p className={`text-[10px] font-mono ${subtleText}`}>
                        {isLight && !showOverextended
                          ? ETHEREAL_MATERIAL_LABELS[item.domainId][locale]
                          : item.materialLabel}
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
                        onClick={() => {
                          setActiveShaderIdx(idx);
                          setActiveTabs((prev) => ({ ...prev, [item.domainId]: "strength" }));
                        }}
                        className={tabBtnClass(tab === "strength")}
                      >
                        {w5.tabStrength}
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "overextended"}
                        data-testid={idx === 0 ? "hidden-cost-tab-overextended" : undefined}
                        onClick={() => {
                          setActiveShaderIdx(idx);
                          setActiveTabs((prev) => ({ ...prev, [item.domainId]: "overextended" }));
                        }}
                        className={tabBtnClass(tab === "overextended")}
                      >
                        {w5.tabOverextended}
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "watch"}
                        data-testid={idx === 0 ? "hidden-cost-tab-watch" : undefined}
                        onClick={() => {
                          setActiveShaderIdx(idx);
                          setActiveTabs((prev) => ({ ...prev, [item.domainId]: "watch" }));
                        }}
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

                  <div className={`pt-2 border-t space-y-1.5 print:block ${isLight ? "border-zinc-200" : "border-white/10"}`}>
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
                          .map((e) => `${e.facet ?? e.domain} ${e.score ?? "N/A"}/100`)
                          .join(" · ")}
                      </span>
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
          <h2 className="font-serif text-2xl sm:text-3xl font-normal">
            {w5.finnHeading}
          </h2>
          <p className={`text-xs sm:text-sm max-w-3xl leading-relaxed ${subtleText}`}>
            {w5.finnSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div
            className={`rounded-2xl border p-5 space-y-3 ${
              isLight ? "bg-[#F8F7FC] border-[#E4E1EE]" : "bg-black/30 border-white/10"
            }`}
          >
            <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-500">
              {w5.level1Label}
            </div>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed">
              {report.finnReflections.level1Anchors.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
          </div>

          <div
            className={`rounded-2xl border p-5 space-y-3 ${
              isLight ? "bg-[#F8F7FC] border-[#E4E1EE]" : "bg-black/30 border-white/10"
            }`}
          >
            <div className="font-mono text-[10px] uppercase tracking-widest text-amber-500">
              {w5.level2Label}
            </div>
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
