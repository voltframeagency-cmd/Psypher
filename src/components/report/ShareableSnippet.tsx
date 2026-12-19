"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { Download } from "lucide-react";
import html2canvas from "html2canvas";

interface ShareableSnippetProps {
  /** Branded display reference (visual identifier only — never a security token) */
  clearanceCode: string;
  /** Legacy props */
  summary?: string;
  traits?: { label: string; value: number }[];
  /** Prestige Refactor props */
  patternName?: string;
  strengths?: string[];
  paradox?: string;
  signatureSentence?: string;
}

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
    const canvas = await html2canvas(cardRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#07091A",
    });
    const link = document.createElement("a");
    link.download = `psypher-signature-${clearanceCode}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const handleShareX = () => {
    const text = `My Personal Intelligence Dossier signature (${headline}) — mapped by Psypher.\n\nRef: ${clearanceCode}\n\n#Psypher #PsychometricIntelligence`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-sm mx-auto">
      {/* Screenshot-Optimized Signature Card */}
      <div
        ref={cardRef}
        className="aspect-[4/5] bg-[#07091A] text-white p-8 relative overflow-hidden flex flex-col justify-between border border-white/15 rounded-2xl shadow-2xl"
      >
        {/* Nano Banana Editorial Emblem Backdrop */}
        <Image
          src="/assets/prestige/moment-signature-emblem.jpg"
          alt=""
          fill
          sizes="(max-width: 768px) 90vw, 384px"
          className="object-cover opacity-30 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07091A]/70 via-[#07091A]/60 to-[#07091A]/90 pointer-events-none" />

        {/* Margin Metadata Header */}
        <div className="flex justify-between items-start relative z-10">
          <div className="space-y-1">
            <h3 className="text-[10px] font-mono tracking-[0.4em] uppercase font-bold text-white/60">
              Psypher
            </h3>
            <p className="text-[8px] font-mono uppercase text-purple-300 tracking-[0.25em]">
              Personal_Intelligence_Dossier
            </p>
          </div>
          <div className="text-[8px] font-mono border border-white/20 px-2 py-1 text-white/70 tracking-widest">
            REF: {clearanceCode}
          </div>
        </div>

        {/* Core Signature Narrative */}
        <div className="space-y-5 relative z-10 my-auto py-4">
          <div className="h-[1px] w-12 bg-purple-400" />
          <div className="space-y-2">
            <span className="text-[8px] font-mono uppercase tracking-[0.35em] text-purple-300/80">
              Archetype Signature
            </span>
            <h4
              className="text-2xl font-normal tracking-tight text-white leading-tight"
              style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
            >
              {headline}
            </h4>
          </div>

          {bodyQuote && (
            <p
              className="text-base leading-relaxed text-zinc-200 italic"
              style={{ fontFamily: "var(--font-eb-garamond), Georgia, serif" }}
            >
              &ldquo;{bodyQuote}&rdquo;
            </p>
          )}

          {paradox && (
            <div className="pt-2 border-t border-white/10">
              <span className="block text-[8px] font-mono uppercase tracking-[0.3em] text-zinc-400 mb-1">
                Core Paradox
              </span>
              <p className="text-[11px] leading-snug text-zinc-300">
                {paradox}
              </p>
            </div>
          )}

          {strengthList.length > 0 && (
            <div className="space-y-2 pt-2">
              {strengthList.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest text-zinc-200/90"
                >
                  <span>{item}</span>
                  <span className="text-purple-300/70">0{i + 1}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Margin Metadata Footer */}
        <div className="flex justify-between items-end border-t border-white/10 pt-5 relative z-10">
          <div className="space-y-1">
            <span className="text-[8px] font-mono uppercase tracking-[0.25em] text-white/40">
              Psychometric Platform
            </span>
            <p className="text-[9px] font-mono uppercase tracking-widest text-emerald-300/90">
              PROFILE_ISSUED
            </p>
          </div>
          <Image
            src="/logo.svg"
            alt="Psypher"
            width={64}
            height={16}
            className="h-4 w-auto invert opacity-60"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 py-4 bg-white border border-black/10 rounded-xl text-[10px] font-bold uppercase tracking-widest text-zinc-900 hover:bg-black hover:text-white transition-all shadow-sm"
        >
          <Download size={14} />
          Save Card
        </button>
        <button
          onClick={handleShareX}
          className="flex items-center justify-center gap-2 py-4 bg-zinc-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#6D28D9] transition-all shadow-md"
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
