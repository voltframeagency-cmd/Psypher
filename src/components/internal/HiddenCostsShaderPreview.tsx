"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { Neo120Report } from "@/lib/psychology/modular/neo120-report";
import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import { WAVE5_UI } from "@/lib/psychology/modular/neo120-wave5-locales";
import WebGLErrorBoundary from "@/components/ui/WebGLErrorBoundary";

const PatternWaves = dynamic(() => import("@/components/ui/PatternWaves"), { ssr: false });
const PixelBlast = dynamic(() => import("@/components/ui/PixelBlast"), { ssr: false });
const Silk = dynamic(() => import("@/components/ui/Silk"), { ssr: false });

export type Layer04ShaderId = "interchangeable" | "pattern-waves" | "pixel-blast" | "silk" | "static";
type CardState = "strength" | "overextended" | "watch";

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

interface HiddenCostsShaderPreviewProps {
  report: Neo120Report;
  locale: Neo120Locale;
  theme: "obsidian" | "stockholm";
}

/**
 * Internal A/B/C shader preview for Layer 04 ("The Cost of Your Strengths") cards.
 * Compares PatternWaves vs PixelBlast vs Silk vs Static behind alpha-isolated
 * strength and overextension sculptures, with a production-budget toggle.
 */
export default function HiddenCostsShaderPreview({
  report,
  locale,
  theme,
}: HiddenCostsShaderPreviewProps) {
  const [shader, setShader] = useState<Layer04ShaderId>("interchangeable");
  const [globalState, setGlobalState] = useState<"strength" | "overextended">("overextended");
  const [cardOverrides, setCardOverrides] = useState<Record<string, CardState>>({});
  const [hoverOnly, setHoverOnly] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const isLight = theme === "stockholm";
  const w5 = WAVE5_UI[locale];

  const surfaceClass = isLight
    ? "bg-[#F6F5F1] text-[#17171B] border-[#E4E1DA]"
    : "bg-[#07070A] text-[#F5F5F7] border-white/[0.08]";
  const cardClass = isLight
    ? "bg-white border-zinc-200 text-[#17171B]"
    : "bg-[#0E0F15] border-white/10 text-[#F5F5F7]";
  const subtleText = isLight ? "text-zinc-600" : "text-zinc-400";
  const stageBg = isLight ? "bg-[#F1EFE9]" : "bg-[#0B0B0C]";

  const renderShaderBackdrop = (isOver: boolean, domainId: string) => {
    const resolved =
      shader === "interchangeable"
        ? domainId === "CONSCIENTIOUSNESS" || domainId === "OPENNESS"
          ? "pixel-blast"
          : "pattern-waves"
        : shader;

    if (resolved === "pattern-waves") {
      return (
        <WebGLErrorBoundary
          name="Layer04PatternWaves"
          fallback={<div className={`absolute inset-0 ${stageBg}`} />}
        >
          <PatternWaves
            preset="silk"
            pattern={domainId === "EXTRAVERSION" ? "dot" : domainId === "NEUROTICISM" ? "line" : "plus"}
            wave={isOver ? "ripple" : "silk"}
            color={isLight ? "#5b21b6" : "#8b5cf6"}
            backgroundColor={isLight ? "#f1efe9" : "#0b0b0c"}
            opacity={isLight ? 0.8 : 0.98}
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

    if (resolved === "pixel-blast") {
      return (
        <WebGLErrorBoundary
          name="Layer04PixelBlast"
          fallback={<div className={`absolute inset-0 ${stageBg}`} />}
        >
          <PixelBlast
            variant="square"
            pixelSize={3}
            color={isLight ? "#6d28d9" : "#9852de"}
            accentColor={isLight ? "#4c1d95" : "#411783"}
            patternScale={2}
            patternDensity={1}
            softness={0.6}
            glow={isLight ? 0.2 : 0.4}
            twinkle={0.25}
            drift={0.2}
            hoverEffect="reveal"
            enableRipples
            edgeFade={0.25}
            transparent
            lightMode={isLight}
            intro={false}
          />
        </WebGLErrorBoundary>
      );
    }

    if (resolved === "silk") {
      return (
        <WebGLErrorBoundary
          name="Layer04Silk"
          fallback={<div className={`absolute inset-0 ${stageBg}`} />}
        >
          <Silk
            color={isLight ? "#c4b5fd" : "#411783"}
            sheenColor={isLight ? "#ffffff" : "#000000"}
            speed={5}
            scale={1}
            rotation={0}
            sheen={isLight ? 0.35 : 0.5}
            depth={isLight ? 0.35 : 0.5}
            glow={isLight ? 0.18 : 0.3}
            noiseIntensity={isLight ? 0.8 : 1.5}
            mouseInteraction
            clickRipple
            lightMode={isLight}
            intro={false}
          />
        </WebGLErrorBoundary>
      );
    }

    return (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isLight
            ? "radial-gradient(circle at 50% 45%, rgba(124,58,237,0.12), rgba(241,239,233,0.96) 76%)"
            : "radial-gradient(circle at 50% 45%, rgba(124,58,237,0.22), rgba(11,11,12,0.96) 78%)",
        }}
      />
    );
  };

  return (
    <section
      id="layer04-ab-preview"
      data-testid="layer04-ab-preview"
      className={`rounded-3xl border p-6 sm:p-8 space-y-6 transition-colors duration-300 ${surfaceClass}`}
    >
      {/* Internal A/B Control Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 border-b border-current/10 pb-5">
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#7C3AED]">
            Layer 04 · A/B Shader Preview (Internal Only)
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {w5.hiddenCostsHeading}
          </h2>
          <p className={`text-xs sm:text-sm max-w-2xl ${subtleText}`}>
            Compare React Bits backgrounds behind alpha-isolated strength &amp; overextension
            sculptures. Toggle Obsidian ↔ Stockholm in the top bar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["interchangeable", "Interchangeable"],
              ["pattern-waves", "PatternWaves"],
              ["pixel-blast", "PixelBlast"],
              ["silk", "Silk"],
              ["static", "Static"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              data-testid={`ab-shader-${id}`}
              onClick={() => setShader(id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                shader === id
                  ? "bg-[#6D28D9] text-white border-[#6D28D9]"
                  : isLight
                    ? "bg-white text-zinc-700 border-zinc-300 hover:border-[#6D28D9]"
                    : "bg-white/5 text-zinc-300 border-white/15 hover:border-violet-400"
              }`}
            >
              {label}
            </button>
          ))}

          <span className="hidden sm:inline text-zinc-600 px-1">|</span>

          <button
            type="button"
            data-testid="ab-global-state-toggle"
            onClick={() => {
              setCardOverrides({});
              setGlobalState((s) => (s === "overextended" ? "strength" : "overextended"));
            }}
            className={`px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider border cursor-pointer ${
              isLight
                ? "bg-white text-zinc-700 border-zinc-300 hover:border-[#6D28D9]"
                : "bg-white/5 text-zinc-200 border-white/15 hover:border-violet-400"
            }`}
          >
            All: {globalState === "overextended" ? "Overextended" : "Strength"}
          </button>

          <button
            type="button"
            data-testid="ab-hover-only-toggle"
            onClick={() => setHoverOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider border cursor-pointer ${
              hoverOnly
                ? "bg-emerald-600/20 text-emerald-400 border-emerald-500/40"
                : isLight
                  ? "bg-white text-zinc-700 border-zinc-300"
                  : "bg-white/5 text-zinc-300 border-white/15"
            }`}
          >
            {hoverOnly ? "1 Canvas (Hover)" : "3 Live (Compare)"}
          </button>
        </div>
      </div>

      {/* 3 Comparison Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {report.hiddenCosts.map((item) => {
          const state: CardState = cardOverrides[item.domainId] ?? globalState;
          const isOver = state === "overextended" || state === "watch";
          const imgSrc = toAlphaSrc(isOver ? item.overextendedAsset : item.strengthAsset, isLight);
          const imgAlt = isOver ? item.overextendedAlt : item.strengthAlt;
          const activeCopy =
            state === "strength"
              ? item.strengthState
              : state === "overextended"
                ? item.overextendedState
                : item.whatToWatchFor;
          const showLiveShader = shader !== "static" && (!hoverOnly || hoveredId === item.domainId);

          return (
            <article
              key={item.domainId}
              data-testid={`ab-card-${item.domainId}`}
              onMouseEnter={() => setHoveredId(item.domainId)}
              onMouseLeave={() => setHoveredId((prev) => (prev === item.domainId ? null : prev))}
              onFocus={() => setHoveredId(item.domainId)}
              className={`rounded-3xl border overflow-hidden flex flex-col ${cardClass}`}
            >
              {/* Alpha Sculpture + Live Shader Stage */}
              <div className={`relative aspect-square overflow-hidden flex items-center justify-center p-6 ${stageBg}`}>
                <div className="absolute inset-0 z-0 pointer-events-none">
                  {showLiveShader ? (
                    renderShaderBackdrop(isOver, item.domainId)
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{
                        background: isLight
                          ? "radial-gradient(circle at 50% 48%, rgba(124,58,237,0.12), rgba(241,239,233,0.96) 76%)"
                          : "radial-gradient(circle at 50% 48%, rgba(124,58,237,0.18), rgba(11,11,12,0.96) 78%)",
                      }}
                    />
                  )}
                </div>

                {/* Soft vignette so top pills & floating sculpture read crisply */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-[1] pointer-events-none"
                  style={{
                    background: isLight
                      ? "radial-gradient(ellipse 72% 72% at 50% 50%, rgba(241,239,233,0.04) 0%, rgba(241,239,233,0.45) 82%, rgba(241,239,233,0.82) 100%)"
                      : "radial-gradient(ellipse 72% 72% at 50% 50%, rgba(11,11,12,0.04) 0%, rgba(11,11,12,0.45) 80%, rgba(11,11,12,0.84) 100%)",
                  }}
                />

                {/* Top Badge Row (clean, never clipped) */}
                <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider border backdrop-blur-sm ${
                      isLight
                        ? "bg-white/80 text-zinc-800 border-zinc-300"
                        : "bg-black/65 text-zinc-100 border-white/15"
                    }`}
                  >
                    {item.domainLabel} · {item.score ?? "—"}/100
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider border backdrop-blur-sm ${
                      state === "strength"
                        ? isLight
                          ? "bg-emerald-100/90 text-emerald-800 border-emerald-400/50"
                          : "bg-emerald-500/20 text-emerald-300 border-emerald-400/35"
                        : isLight
                          ? "bg-amber-100/90 text-amber-800 border-amber-400/50"
                          : "bg-amber-500/20 text-amber-300 border-amber-400/35"
                    }`}
                  >
                    {state === "strength" ? w5.tabStrength : w5.tabOverextended}
                  </span>
                </div>

                {/* Alpha-isolated sculpture floating inside the shader field */}
                <div className="relative z-10 w-[86%] h-[86%] flex items-center justify-center">
                  <Image
                    key={imgSrc}
                    src={imgSrc}
                    alt={imgAlt}
                    width={512}
                    height={512}
                    unoptimized
                    className="w-full h-full object-contain transition-transform duration-500"
                    style={{
                      filter: isLight
                        ? "drop-shadow(0 20px 32px rgba(20,20,24,0.18))"
                        : "drop-shadow(0 22px 38px rgba(0,0,0,0.72))",
                    }}
                  />
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg font-semibold">{item.headline}</h3>
                    <p className={`text-[10px] font-mono ${subtleText}`}>{item.materialLabel}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(["strength", "overextended", "watch"] as const).map((tab) => {
                      const active = state === tab;
                      const label =
                        tab === "strength"
                          ? w5.tabStrength
                          : tab === "overextended"
                            ? w5.tabOverextended
                            : w5.tabWatch;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() =>
                            setCardOverrides((prev) => ({ ...prev, [item.domainId]: tab }))
                          }
                          className={`px-2.5 py-1 rounded-full text-[10px] font-medium border cursor-pointer transition-colors ${
                            active
                              ? "bg-[#6D28D9] text-white border-[#6D28D9]"
                              : isLight
                                ? "bg-zinc-100 text-zinc-700 border-zinc-200 hover:border-[#6D28D9]"
                                : "bg-white/5 text-zinc-300 border-white/10 hover:border-violet-400"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <p className={`text-xs leading-relaxed ${subtleText}`}>{activeCopy}</p>
                </div>

                <div className={`pt-3 border-t ${isLight ? "border-zinc-200" : "border-white/10"}`}>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full border text-[9px] font-mono ${
                      isLight
                        ? "bg-[#F3F0FA] text-[#5B21B6] border-[#DDD6FE]"
                        : "bg-violet-500/10 text-violet-200 border-violet-400/25"
                    }`}
                  >
                    {item.evidence
                      .map((e) => `${e.facet ?? e.domain} ${e.score ?? "N/A"}/100`)
                      .join(" · ")}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
