"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface BklitNotchBarProps {
  /** Legacy 0–100 score prop */
  value?: number;
  /** Prestige Refactor props */
  traitName?: string;
  score?: number;
  sd?: number;
  rxx?: number;
  segments?: number;
  activeColor?: string;
  inactiveColor?: string;
  className?: string;
  /** Direct Reference-Based SEM override */
  sem?: number;
}

export default function BklitNotchBar({
  value,
  traitName,
  score,
  sd,
  rxx,
  segments = 10,
  activeColor = "bg-purple-600 shadow-[0_0_10px_rgba(109,40,217,0.3)]",
  inactiveColor = "bg-zinc-950/80 border border-zinc-900",
  className = "",
  sem,
}: BklitNotchBarProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const rawValue = score ?? value ?? 0;
  const clampedValue = Math.max(0, Math.min(100, rawValue));

  const computedSem =
    sem !== undefined
      ? sem
      : sd !== undefined && rxx !== undefined && rxx >= 0 && rxx <= 1
        ? Math.round(sd * Math.sqrt(1 - rxx) * 10) / 10
        : undefined;

  const isPrestigeTrack = traitName !== undefined && sd !== undefined && rxx !== undefined;

  const minBand = computedSem !== undefined ? Math.max(0, Math.round(clampedValue - 1.96 * computedSem)) : clampedValue;
  const maxBand = computedSem !== undefined ? Math.min(100, Math.round(clampedValue + 1.96 * computedSem)) : clampedValue;

  const minSem = computedSem !== undefined ? Math.max(0, clampedValue - computedSem) : clampedValue;
  const maxSem = computedSem !== undefined ? Math.min(100, clampedValue + computedSem) : clampedValue;
  const activeSegments = Math.round((clampedValue / 100) * segments);
  const semLowerSeg = computedSem !== undefined ? Math.round((minSem / 100) * segments) : activeSegments;
  const semUpperSeg = computedSem !== undefined ? Math.round((maxSem / 100) * segments) : activeSegments;

  const tooltip =
    computedSem !== undefined
      ? `Reference-Based Uncertainty Band: [${minBand}% – ${maxBand}%] | SEM: ±${computedSem}`
      : undefined;

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      const activeFills = containerRef.current?.querySelectorAll(".notch-active-fill");
      if (activeFills && activeFills.length > 0) {
        gsap.fromTo(
          activeFills,
          { scaleX: 0, opacity: 0 },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.5,
            stagger: 0.04,
            ease: "power2.out",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 95%",
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [clampedValue, segments]);

  if (isPrestigeTrack) {
    const haloHalfWidth = computedSem !== undefined ? Math.min(40, computedSem * 1.96) : 0;
    const haloLeft = Math.max(0, clampedValue - haloHalfWidth);
    const haloRight = Math.min(100, clampedValue + haloHalfWidth);
    const haloWidth = Math.max(4, haloRight - haloLeft);

    return (
      <div className={cn("w-full space-y-2", className)} title={tooltip}>
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-zinc-400">
          <span>{traitName}</span>
          <span className="text-white tabular-nums">{Math.round(clampedValue)}%</span>
        </div>
        <div
          ref={containerRef}
          className="relative w-full h-3 rounded-full bg-zinc-950 border border-zinc-800/80 overflow-hidden cursor-help"
        >
          {computedSem !== undefined && (
            <div
              className="absolute top-0 bottom-0 pointer-events-none"
              style={{
                left: `${haloLeft}%`,
                width: `${haloWidth}%`,
                background:
                  "radial-gradient(ellipse at center, rgba(124,58,237,0.55) 0%, rgba(109,40,217,0.18) 55%, rgba(109,40,217,0) 100%)",
              }}
            />
          )}
          <div
            className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
            style={{ left: `calc(${clampedValue}% - 1px)` }}
          />
        </div>
        {tooltip && (
          <p className="text-[9px] font-mono text-zinc-500 tracking-wide">
            [Uncertainty: {minBand}% – {maxBand}% | SEM: ±{computedSem}]
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn("flex w-full items-center gap-1.5 h-3 cursor-help", className)}
      title={tooltip}
    >
      {Array.from({ length: segments }).map((_, i) => {
        const isActive = i < activeSegments;
        const isInSemBand = computedSem !== undefined && i >= semLowerSeg && i < semUpperSeg;

        return (
          <div
            key={i}
            className={cn(
              "flex-1 h-full rounded-sm relative overflow-hidden",
              inactiveColor
            )}
          >
            {isActive ? (
              <div
                className={cn(
                  "notch-active-fill absolute inset-0 w-full h-full rounded-sm origin-left",
                  activeColor
                )}
              />
            ) : isInSemBand ? (
              <div
                className={cn(
                  "absolute inset-0 w-full h-full rounded-sm opacity-20",
                  activeColor
                )}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
