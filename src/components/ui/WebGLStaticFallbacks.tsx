"use client";

import React from "react";

/**
 * Pure CSS/SVG static fallbacks preserving Psypher's obsidian, violet, and
 * Stockholm alabaster art direction when WebGL2 is unavailable, context is lost,
 * or `prefers-reduced-motion: reduce` is active. Zero JS runtime loop cost.
 */

export function CrystalizedBallFallback({ className = "" }: { className?: string }) {
  return (
    <div
      data-webgl-state="fallback"
      data-webgl-component="crystalized-ball"
      aria-hidden="true"
      className={`relative w-full h-full flex items-center justify-center pointer-events-none select-none ${className}`}
    >
      <div
        className="relative w-[72%] h-[72%] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 38% 32%, rgba(196,181,253,0.42) 0%, rgba(124,58,237,0.32) 34%, rgba(65,10,190,0.18) 58%, rgba(15,15,15,0) 76%)",
          boxShadow:
            "inset 0 0 42px rgba(139,92,246,0.35), 0 0 64px rgba(109,40,217,0.22)",
        }}
      >
        <div
          className="absolute inset-[10%] rounded-full border border-violet-300/25"
          style={{
            background:
              "conic-gradient(from 210deg at 50% 50%, rgba(124,58,237,0.24), rgba(15,15,15,0.02) 45%, rgba(196,181,253,0.18) 72%, rgba(124,58,237,0.24))",
          }}
        />
        <div className="absolute inset-[24%] rounded-full border border-violet-200/15" />
        <div
          className="absolute inset-[32%] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 42% 38%, rgba(237,233,254,0.36), rgba(124,58,237,0.28) 50%, transparent 78%)",
          }}
        />
      </div>
    </div>
  );
}

export function LaserFlowFallback({ className = "" }: { className?: string }) {
  return (
    <div
      data-webgl-state="fallback"
      data-webgl-component="laser-flow"
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}
    >
      {/* Subtle top-edge vertical violet beam + atmospheric card halo */}
      <div
        className="absolute top-0 bottom-1/3 right-[20%] w-[2px]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(167,139,250,0) 0%, rgba(139,92,246,0.75) 28%, rgba(196,181,253,0.9) 62%, rgba(65,10,190,0) 100%)",
          boxShadow: "0 0 28px 6px rgba(109,40,217,0.45)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(46% 36% at 72% 28%, rgba(109,40,217,0.24) 0%, rgba(65,10,190,0.09) 48%, rgba(15,15,15,0) 80%)",
        }}
      />
      <div
        className="absolute top-[18%] left-[42%] right-[8%] h-[1px]"
        style={{
          background:
            "linear-gradient(to right, rgba(109,40,217,0) 0%, rgba(139,92,246,0.3) 50%, rgba(196,181,253,0.65) 78%, rgba(109,40,217,0) 100%)",
        }}
      />
    </div>
  );
}

export function GlassCoinsFallback({ className = "" }: { className?: string }) {
  return (
    <div
      data-webgl-state="fallback"
      data-webgl-component="glass-coins"
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden bg-[#FAFAF8] ${className}`}
    >
      <div
        className="absolute -top-24 -left-16 w-[380px] h-[380px] rounded-full opacity-45"
        style={{
          background:
            "radial-gradient(circle, rgba(147,124,196,0.28) 0%, rgba(187,0,206,0.08) 46%, rgba(250,250,248,0) 74%)",
        }}
      />
      <div
        className="absolute top-[22%] right-[-6%] w-[440px] h-[440px] rounded-full opacity-40"
        style={{
          background:
            "radial-gradient(circle, rgba(187,0,206,0.18) 0%, rgba(147,124,196,0.14) 44%, rgba(250,250,248,0) 74%)",
        }}
      />
      <div
        className="absolute bottom-[-18%] left-[24%] w-[460px] h-[460px] rounded-full opacity-35"
        style={{
          background:
            "radial-gradient(circle, rgba(109,40,217,0.16) 0%, rgba(147,124,196,0.08) 48%, rgba(250,250,248,0) 74%)",
        }}
      />
    </div>
  );
}

export function LiquidChromeFallback({ className = "" }: { className?: string }) {
  return (
    <div
      data-webgl-state="fallback"
      data-webgl-component="liquid-chrome"
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}
      style={{
        background:
          "radial-gradient(circle at 25% 25%, rgba(82,39,255,0.28), rgba(18,8,44,0.6) 52%, rgba(8,8,11,0.92) 100%)",
      }}
    />
  );
}

export function GradientAsciiFallback({
  className = "",
  lightMode = false,
}: {
  className?: string;
  lightMode?: boolean;
}) {
  if (lightMode) {
    return (
      <div
        data-webgl-state="fallback"
        data-webgl-component="gradient-ascii"
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none overflow-hidden bg-[#F1EFE9] ${className}`}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 42% at 50% 50%, rgba(196,181,253,0.16) 0%, rgba(124,58,237,0.14) 38%, rgba(241,239,233,0) 84%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(rgba(109,40,217,0.34) 1px, transparent 1px)",
            backgroundSize: "14px 18px",
            maskImage:
              "radial-gradient(ellipse 75% 48% at 50% 50%, black 12%, transparent 88%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 48% at 50% 50%, black 12%, transparent 88%)",
          }}
        />
      </div>
    );
  }

  return (
    <div
      data-webgl-state="fallback"
      data-webgl-component="gradient-ascii"
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden bg-[#0F0F0F] ${className}`}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 36% at 50% 50%, rgba(246,248,255,0.28) 0%, rgba(237,178,237,0.34) 24%, rgba(150,36,227,0.36) 52%, rgba(78,24,150,0.22) 72%, rgba(15,15,15,0) 92%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgba(237,178,237,0.65) 1px, transparent 1px)",
          backgroundSize: "14px 18px",
          maskImage:
            "radial-gradient(ellipse 75% 42% at 50% 50%, black 10%, transparent 88%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 42% at 50% 50%, black 10%, transparent 88%)",
        }}
      />
    </div>
  );
}

export function GradientBlindsFallback({ className = "" }: { className?: string }) {
  return (
    <div
      data-webgl-state="fallback"
      data-webgl-component="gradient-blinds"
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden bg-[#0A0A0A] ${className}`}
    >
      <div
        className="absolute inset-0 opacity-75"
        style={{
          backgroundImage:
            "repeating-linear-gradient(110deg, rgba(65,23,131,0.52) 0px, rgba(49,23,151,0.22) 28px, rgba(10,10,14,0.88) 60px)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 52% 48%, rgba(65,23,131,0.38) 0%, rgba(49,23,151,0.16) 44%, rgba(10,10,10,0.92) 82%)",
        }}
      />
    </div>
  );
}
