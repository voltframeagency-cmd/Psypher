"use client";

import { useState, useId } from "react";
import { Info } from "lucide-react";
import type { ProvenanceMeta, ProvenanceStatus } from "@/lib/psychology/provenance";

const STATUS_STYLES: Record<
  ProvenanceStatus,
  { dark: string; light: string; dot: string }
> = {
  directly_assessed: {
    dark: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    light: "border-emerald-700/25 bg-emerald-50 text-emerald-800",
    dot: "bg-emerald-500",
  },
  derived_interpretation: {
    dark: "border-violet-400/30 bg-violet-500/10 text-violet-200",
    light: "border-violet-700/25 bg-violet-50 text-violet-800",
    dot: "bg-violet-500",
  },
  illustrative_model: {
    dark: "border-amber-400/30 bg-amber-500/10 text-amber-200",
    light: "border-amber-700/25 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  insufficient_information: {
    dark: "border-zinc-500/40 bg-zinc-800/60 text-zinc-300",
    light: "border-zinc-400/50 bg-zinc-100 text-zinc-700",
    dot: "bg-zinc-400",
  },
};

export default function ProvenanceBadge({
  meta,
  theme = "dark",
  compact = false,
}: {
  meta: ProvenanceMeta;
  theme?: "dark" | "light";
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const palette = STATUS_STYLES[meta.status];
  const isLight = theme === "light";

  return (
    <div className="relative inline-flex flex-col items-start gap-1.5 print:break-inside-avoid">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={(e) => {
          if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) {
            setOpen(false);
          }
        }}
        aria-expanded={open}
        aria-controls={panelId}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-mono font-semibold tracking-wider uppercase transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
          isLight ? palette.light : palette.dark
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${palette.dot}`} aria-hidden="true" />
        <span>{meta.label}</span>
        {!compact && meta.shortLabel ? (
          <span className="opacity-70 normal-case tracking-normal font-sans font-medium">
            · {meta.shortLabel}
          </span>
        ) : null}
        <Info className="w-3 h-3 opacity-70 shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          role="region"
          aria-label={`${meta.label} explanation`}
          className={`z-30 max-w-xs rounded-xl border p-3 text-left text-xs leading-relaxed shadow-xl ${
            isLight
              ? "border-zinc-200 bg-white text-zinc-700"
              : "border-white/10 bg-[#121218] text-zinc-300"
          }`}
        >
          <div
            className={`mb-1 font-mono text-[10px] uppercase tracking-wider font-semibold ${
              isLight ? "text-zinc-900" : "text-white"
            }`}
          >
            {meta.source}
          </div>
          <p>{meta.explanation}</p>
        </div>
      )}
    </div>
  );
}
