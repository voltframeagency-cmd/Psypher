"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Download } from "lucide-react";

type AspectPreset = "1:1" | "4:5" | "9:16";
type CardTheme = "obsidian" | "stockholm";

interface ShareableSnippetProps {
  /** Branded display reference (visual identifier only — never a security token) */
  clearanceCode: string;
  summary?: string;
  traits?: { label: string; value: number }[];
  patternName?: string;
  strengths?: string[];
  paradox?: string;
  signatureSentence?: string;
}

const ASPECT_CLASSES: Record<AspectPreset, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "9:16": "aspect-[9/16]",
};

export default function ShareableSnippet({
  clearanceCode,
  summary = "",
  traits = [],
  patternName,
  strengths,
  paradox,
  signatureSentence,
}: ShareableSnippetProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState<AspectPreset>("4:5");
  const [theme, setTheme] = useState<CardTheme>("obsidian");

  const isLight = theme === "stockholm";
  const headline = patternName || "Personal Intelligence Signature";
  const bodyQuote =
    signatureSentence ||
    (summary.length > 140 ? `${summary.substring(0, 137)}...` : summary);
  const strengthList =
    strengths && strengths.length > 0
      ? strengths.slice(0, 3)
      : traits.slice(0, 3).map((t) => `${t.label} (${t.value}%)`);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    const { default: html2canvas } = await import("html2canvas");
    const canvas = await html2canvas(cardRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: isLight ? "#FAFAF8" : "#08080B",
    });
    const link = document.createElement("a");
    link.download = `psypher-signature-${clearanceCode}-${aspect.replace(":", "x")}-${theme}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const handleShareX = () => {
    const text = `My Personal Intelligence Dossier signature (${headline}) — mapped by Psypher.\n\nRef: ${clearanceCode}\n\n#Psypher #PsychometricIntelligence`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="flex flex-col gap-5 w-full max-w-sm mx-auto">
      {/* Aspect Ratio & Theme Controls */}
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-widest">
        <div className="inline-flex rounded-full border border-white/15 bg-black/20 p-1">
          {(["1:1", "4:5", "9:16"] as AspectPreset[]).map((ratio) => (
            <button
              key={ratio}
              type="button"
              onClick={() => setAspect(ratio)}
              className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                aspect === ratio
                  ? "bg-[#6D28D9] text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>
        <div className="inline-flex rounded-full border border-white/15 bg-black/20 p-1">
          <button
            type="button"
            onClick={() => setTheme("obsidian")}
            className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
              theme === "obsidian"
                ? "bg-white text-[#08080B]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Dark
          </button>
          <button
            type="button"
            onClick={() => setTheme("stockholm")}
            className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
              theme === "stockholm"
                ? "bg-[#FAFAF8] text-[#08080B]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Light
          </button>
        </div>
      </div>

      {/* Privacy-Preserving Signature Card (no credentials, email, or payment IDs) */}
      <div
        ref={cardRef}
        className={`${ASPECT_CLASSES[aspect]} ${
          isLight
            ? "bg-[#FAFAF8] text-[#08080B] border-black/10"
            : "bg-[#08080B] text-[#FAFAF8] border-white/15"
        } p-8 relative overflow-hidden flex flex-col justify-between border rounded-2xl shadow-2xl transition-colors`}
      >
        <Image
          src={
            isLight
              ? "/assets/prestige/concepts/concept-a-stockholm-lab.jpg"
              : "/assets/prestige/concepts/concept-b-obsidian-intelligence.jpg"
          }
          alt=""
          fill
          sizes="(max-width: 768px) 90vw, 384px"
          className={`object-cover pointer-events-none select-none ${
            isLight ? "opacity-25" : "opacity-35"
          }`}
        />
        <div
          className={`absolute inset-0 pointer-events-none ${
            isLight
              ? "bg-gradient-to-b from-[#FAFAF8]/80 via-[#FAFAF8]/70 to-[#FAFAF8]/95"
              : "bg-gradient-to-b from-[#08080B]/70 via-[#08080B]/60 to-[#08080B]/92"
          }`}
        />

        <div className="flex justify-between items-start relative z-10">
          <div className="space-y-1">
            <h3
              className={`text-[10px] font-mono tracking-[0.4em] uppercase font-bold ${
                isLight ? "text-black/60" : "text-white/60"
              }`}
            >
              Psypher
            </h3>
            <p className="text-[8px] font-mono uppercase text-[#6D28D9] tracking-[0.25em]">
              Public_Summary_Card
            </p>
          </div>
          <div
            className={`text-[8px] font-mono border px-2 py-1 tracking-widest ${
              isLight
                ? "border-black/15 text-black/60"
                : "border-white/20 text-white/70"
            }`}
          >
            REF: {clearanceCode}
          </div>
        </div>

        <div className="space-y-4 relative z-10 my-auto py-3">
          <div className="h-[1px] w-12 bg-[#6D28D9]" />
          <div className="space-y-1.5">
            <span className="text-[8px] font-mono uppercase tracking-[0.35em] text-[#6D28D9]">
              Profile Summary
            </span>
            <h4
              className={`text-2xl font-normal tracking-tight leading-tight ${
                isLight ? "text-[#08080B]" : "text-white"
              }`}
              style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
            >
              {headline}
            </h4>
          </div>

          {bodyQuote && (
            <p
              className={`text-sm leading-relaxed italic ${
                isLight ? "text-zinc-700" : "text-zinc-200"
              }`}
              style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
            >
              &ldquo;{bodyQuote}&rdquo;
            </p>
          )}

          {paradox && aspect !== "1:1" && (
            <div
              className={`pt-2 border-t ${
                isLight ? "border-black/10" : "border-white/10"
              }`}
            >
              <span
                className={`block text-[8px] font-mono uppercase tracking-[0.3em] mb-1 ${
                  isLight ? "text-zinc-500" : "text-zinc-400"
                }`}
              >
                Core Tension
              </span>
              <p
                className={`text-[11px] leading-snug ${
                  isLight ? "text-zinc-700" : "text-zinc-300"
                }`}
              >
                {paradox}
              </p>
            </div>
          )}

          {strengthList.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {strengthList.map((item, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between text-[9px] font-mono uppercase tracking-widest ${
                    isLight ? "text-zinc-800" : "text-zinc-200/90"
                  }`}
                >
                  <span>{item}</span>
                  <span className="text-[#6D28D9]">0{i + 1}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className={`flex justify-between items-end border-t pt-4 relative z-10 ${
            isLight ? "border-black/10" : "border-white/10"
          }`}
        >
          <div className="space-y-0.5">
            <span
              className={`text-[8px] font-mono uppercase tracking-[0.25em] ${
                isLight ? "text-black/45" : "text-white/40"
              }`}
            >
              Non-Diagnostic Self-Report
            </span>
            <p className="text-[8px] font-mono uppercase tracking-widest text-[#6D28D9]">
              PRIVATE_DATA_EXCLUDED
            </p>
          </div>
          <Image
            src="/logo.webp"
            alt="Psypher"
            width={64}
            height={16}
            className={`h-4 w-auto opacity-65 ${isLight ? "" : "invert"}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 py-3.5 bg-white border border-black/10 rounded-xl text-[10px] font-bold uppercase tracking-widest text-zinc-900 hover:bg-black hover:text-white transition-all shadow-sm cursor-pointer"
        >
          <Download size={14} />
          Save PNG
        </button>
        <button
          type="button"
          onClick={handleShareX}
          className="flex items-center justify-center gap-2 py-3.5 bg-zinc-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#6D28D9] transition-all shadow-md cursor-pointer"
        >
          <XIcon />
          Share to X
        </button>
      </div>
    </div>
  );
}

const XIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
