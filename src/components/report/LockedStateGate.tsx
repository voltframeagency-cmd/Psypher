"use client";
import React from "react";
import { Lock, ShieldAlert, Cpu } from "lucide-react";
import SpotlightCard from "@/components/ui/SpotlightCard";
import { PRICING_TIERS } from "@/config/pricing";

interface LockedStateGateProps {
  onUnlock: () => void;
  priceLabel?: string;
}

export default function LockedStateGate({
  onUnlock,
  priceLabel = PRICING_TIERS.dossier.priceLabel,
}: LockedStateGateProps) {
  return (
    <div className="w-full py-12 md:py-20 flex items-center justify-center">
      <SpotlightCard
        glowColor="rgba(109, 40, 217, 0.14)"
        className="w-full max-w-2xl bg-zinc-950/60 border border-zinc-800/80 rounded-[2.5rem] p-8 md:p-12 text-center relative overflow-hidden flex flex-col items-center justify-center shadow-2xl"
      >
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-purple-950/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-indigo-950/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative mb-8 flex items-center justify-center">
          <div className="absolute inset-0 bg-purple-500/15 rounded-full blur-xl animate-pulse" />
          <div className="relative p-6 bg-purple-950/30 border border-purple-500/30 rounded-2xl text-purple-300 flex items-center justify-center">
            <Lock size={32} />
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-2 items-center">
          <div className="flex items-center gap-2 px-3 py-1 bg-purple-950/30 border border-purple-500/30 rounded-full text-purple-300 font-mono text-[8px] tracking-[0.25em] uppercase font-black">
            <ShieldAlert size={10} />
            PERSONAL_INTELLIGENCE_DOSSIER // LOCKED_SECTION
          </div>
          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
            ONE-TIME PURCHASE · PRIVATE MAGIC-LINK ACCESS
          </span>
        </div>

        <div className="space-y-4 max-w-md mx-auto mb-10">
          <h3 className="text-3xl font-light tracking-tighter text-white uppercase">
            Unlock Full Dossier Analysis
          </h3>
          <p className="text-sm text-zinc-400 leading-relaxed">
            This segment contains high-resolution behavioral indicators, relational friction matrices, and shadow profile interpretations derived from your assessment.
          </p>
        </div>

        <button
          onClick={onUnlock}
          className="relative group overflow-hidden bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-mono text-xs uppercase tracking-widest font-black py-4 px-12 rounded-full border border-purple-400/30 transition-all duration-300 shadow-[0_0_24px_rgba(109,40,217,0.35)]"
        >
          <span className="relative z-10 flex items-center gap-2">
            <Cpu size={12} />
            Unlock Personal Dossier — {priceLabel}
          </span>
        </button>

        <div className="mt-8 pt-6 border-t border-zinc-900/60 w-full flex items-center justify-center gap-4 text-[8px] font-mono text-zinc-500 uppercase tracking-widest">
          <span>NO SUBSCRIPTIONS</span>
          <span>•</span>
          <span>SERVER-VERIFIED ACCESS</span>
        </div>
      </SpotlightCard>
    </div>
  );
}
