"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import {
  SYNTHETIC_NEO120_PERSONAS,
  buildPersonaNeo120Report,
  type SyntheticPersonaId,
} from "@/lib/psychology/modular/neo120-report";
import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import FiveDimensionExplorer from "@/components/report/dossier/FiveDimensionExplorer";
import HiddenCostsShaderPreview from "@/components/internal/HiddenCostsShaderPreview";

type ThemeId = "obsidian" | "stockholm";

/**
 * Internal-only review wrapper for the Wave 5C Five-Dimension Sculpture Explorer.
 * Keeps all experimental review controls strictly confined to the top bar,
 * while the rendered explorer component below stays 100% customer-facing.
 */
export default function EditorialConceptsClient() {
  const [personaId, setPersonaId] = useState<SyntheticPersonaId>("warm-connector");
  const [theme, setTheme] = useState<ThemeId>("obsidian");
  const [locale, setLocale] = useState<Neo120Locale>("en");
  const [replayKey, setReplayKey] = useState(0);

  const { report } = useMemo(
    () => buildPersonaNeo120Report(personaId, locale),
    [personaId, locale]
  );

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        theme === "stockholm" ? "bg-[#FAFAF8] text-[#17171B]" : "bg-[#050507] text-[#F5F5F7]"
      }`}
    >
      {/* Internal Review Bar (strictly separate from customer-facing explorer) */}
      <div className="sticky top-0 z-40 bg-[#0A0A0E]/92 backdrop-blur-md border-b border-white/[0.08] text-white px-4 sm:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/report/deep-preview"
              className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 hover:text-white transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Deep Preview
            </Link>
            <span className="text-zinc-700">|</span>
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-violet-300">
              Internal Prototype Review · noindex
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select synthetic persona"
              value={personaId}
              onChange={(e) => setPersonaId(e.target.value as SyntheticPersonaId)}
              className="px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-[11px] font-mono text-white"
            >
              {SYNTHETIC_NEO120_PERSONAS.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#0A0A0E]">
                  {locale === "es" ? p.labelEs : p.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "obsidian" ? "stockholm" : "obsidian"))}
              className="px-3 py-1.5 rounded-full border border-white/15 text-[10px] font-mono uppercase tracking-wider text-zinc-200 hover:border-violet-400 cursor-pointer"
            >
              {theme === "obsidian" ? "Stockholm" : "Obsidian"}
            </button>

            <button
              type="button"
              onClick={() => setLocale((l) => (l === "en" ? "es" : "en"))}
              className="px-3 py-1.5 rounded-full border border-white/15 text-[10px] font-mono uppercase tracking-wider text-zinc-200 hover:border-violet-400 cursor-pointer"
            >
              {locale === "en" ? "ES" : "EN"}
            </button>

            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-white/10 text-[10px] font-mono uppercase tracking-wider text-zinc-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Replay
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-12">
        <FiveDimensionExplorer
          report={report}
          locale={locale}
          theme={theme}
          replayKey={replayKey}
          showSyntheticBadge
        />
        <HiddenCostsShaderPreview report={report} locale={locale} theme={theme} />
      </main>
    </div>
  );
}
