"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import {
  MARKETING_PREVIEW_LAYERS,
  type MarketingPreviewLayer,
} from "@/lib/psychology/marketing-sample";

export const MOCKUP_LAYERS: MarketingPreviewLayer[] = MARKETING_PREVIEW_LAYERS;

const RING_COLORS = ["#8B5CF6", "#C4B5FD", "#EC4899", "#22D3EE", "#34D399"];

export function RadarChartSection({ isActive }: { isActive: boolean }) {
  const [hoveredRadarIndex, setHoveredRadarIndex] = useState<number | null>(null);
  const [radarProgress, setRadarProgress] = useState(isActive ? 1 : 0);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const layer = MOCKUP_LAYERS[0];

  const getPentagonPoints = (r: number) =>
    Array.from({ length: 5 })
      .map((_, i) => {
        const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        return `${92 + r * Math.cos(angle)},${92 + r * Math.sin(angle)}`;
      })
      .join(" ");

  const getRadarValuePoints = (progress: number) =>
    layer.traits
      .map((trait, i) => {
        const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const r = 64 * (trait.val / 100) * progress;
        return `${92 + r * Math.cos(angle)},${92 + r * Math.sin(angle)}`;
      })
      .join(" ");

  useEffect(() => {
    tweenRef.current?.kill();
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isActive) {
      if (reduce) {
        tweenRef.current = gsap.to(
          { val: 1 },
          { val: 1, duration: 0, onComplete: () => setRadarProgress(1) }
        );
        return;
      }
      const obj = { val: 0.25 };
      tweenRef.current = gsap.to(obj, {
        val: 1,
        duration: 0.9,
        delay: 0.05,
        ease: "power3.out",
        onUpdate: () => setRadarProgress(obj.val),
      });
    } else {
      tweenRef.current = gsap.to(
        { val: 0 },
        { val: 0, duration: 0, onComplete: () => setRadarProgress(0) }
      );
    }
    return () => {
      tweenRef.current?.kill();
    };
  }, [isActive]);

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width) * 184;
    const normY = ((e.clientY - rect.top) / rect.height) * 184;
    let minD = Infinity;
    let minIdx = -1;
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const r = 64 * (layer.traits[i].val / 100) * radarProgress;
      const dx = normX - (92 + r * Math.cos(angle));
      const dy = normY - (92 + r * Math.sin(angle));
      const d = dx * dx + dy * dy;
      if (d < minD) {
        minD = d;
        minIdx = i;
      }
    }
    setHoveredRadarIndex(minD < 625 ? minIdx : null);
  };

  return (
    <div
      className={cn(
        "absolute inset-0 flex items-center justify-between gap-4 transition-all duration-400 ease-out",
        isActive
          ? "opacity-100 z-10 pointer-events-auto scale-100"
          : "opacity-0 z-0 pointer-events-none scale-[0.98]"
      )}
    >
      <div className="flex-1 flex flex-col gap-1.5 z-20 min-w-0">
        {layer.traits.map((trait, i) => {
          const isHovered = hoveredRadarIndex === i;
          return (
            <div
              key={trait.name}
              data-testid="marketing-preview-trait-row"
              data-trait={trait.name}
              data-score={trait.val}
              className={cn(
                "flex items-center justify-between py-1.5 px-2 rounded-lg border border-transparent transition-colors duration-200 cursor-pointer",
                isHovered ? "bg-white/[0.07] border-white/10" : ""
              )}
              onMouseEnter={() => setHoveredRadarIndex(i)}
              onMouseLeave={() => setHoveredRadarIndex(null)}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#8B5CF6] shrink-0" />
                <span
                  className={cn(
                    "text-[11px] font-semibold tracking-wide truncate transition-colors",
                    isHovered ? "text-white" : "text-zinc-200"
                  )}
                >
                  {trait.name}
                </span>
              </div>
              <span
                className={cn(
                  "text-xs font-mono font-semibold tabular-nums ml-2",
                  isHovered ? "text-[#C4B5FD]" : "text-white"
                )}
              >
                {trait.val}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="w-[184px] h-[184px] shrink-0 flex items-center justify-center relative z-10">
        <svg
          width={184}
          height={184}
          viewBox="0 0 184 184"
          className="overflow-visible select-none"
          onMouseMove={handleSvgMouseMove}
          onMouseLeave={() => setHoveredRadarIndex(null)}
          role="img"
          aria-label="Sample Big Five radar chart matching displayed trait scores"
        >
          <defs>
            <radialGradient id="radar-gradient-sample" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.55} />
            </radialGradient>
          </defs>
          {[25, 50, 75, 100].map((lvl) => (
            <polygon
              key={lvl}
              points={getPentagonPoints(64 * (lvl / 100))}
              fill="none"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth={1}
            />
          ))}
          {Array.from({ length: 5 }).map((_, i) => {
            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            return (
              <line
                key={i}
                x1={92}
                y1={92}
                x2={92 + 64 * Math.cos(angle)}
                y2={92 + 64 * Math.sin(angle)}
                stroke="rgba(255, 255, 255, 0.16)"
                strokeWidth={1}
              />
            );
          })}
          <polygon
            points={getRadarValuePoints(radarProgress)}
            fill="url(#radar-gradient-sample)"
            stroke="#A78BFA"
            strokeWidth={2}
            filter="drop-shadow(0 0 6px rgba(139, 92, 246, 0.45))"
          />
          {layer.traits.map((trait, i) => {
            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            const r = 64 * (trait.val / 100) * radarProgress;
            const isHovered = hoveredRadarIndex === i;
            return (
              <circle
                key={trait.name}
                cx={92 + r * Math.cos(angle)}
                cy={92 + r * Math.sin(angle)}
                r={isHovered ? 5 : 3.2}
                fill="#7C3AED"
                stroke="#FFFFFF"
                strokeWidth={1.25}
              />
            );
          })}
          {layer.traits.map((trait, i) => {
            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            const isHovered = hoveredRadarIndex === i;
            return (
              <text
                key={trait.shortLabel || trait.name}
                x={92 + 78 * Math.cos(angle)}
                y={92 + 78 * Math.sin(angle) + 3.5}
                textAnchor="middle"
                fill={isHovered ? "#C4B5FD" : "#D4D4D8"}
                className="text-[11px] font-bold tracking-wider"
              >
                {trait.shortLabel || trait.name.charAt(0)}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function RingChartSection({ isActive }: { isActive: boolean }) {
  const [hoveredRingIndex, setHoveredRingIndex] = useState<number | null>(null);
  const [ringProgress, setRingProgress] = useState(0);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const layer = MOCKUP_LAYERS[1];

  useEffect(() => {
    tweenRef.current?.kill();
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isActive) {
      if (reduce) {
        tweenRef.current = gsap.to(
          { val: 1 },
          { val: 1, duration: 0, onComplete: () => setRingProgress(1) }
        );
        return;
      }
      const obj = { val: 0.25 };
      tweenRef.current = gsap.to(obj, {
        val: 1,
        duration: 0.9,
        delay: 0.05,
        ease: "power3.out",
        onUpdate: () => setRingProgress(obj.val),
      });
    } else {
      tweenRef.current = gsap.to(
        { val: 0 },
        { val: 0, duration: 0, onComplete: () => setRingProgress(0) }
      );
    }
    return () => {
      tweenRef.current?.kill();
    };
  }, [isActive]);

  const dtAvg = Math.round(
    (layer.traits[0].val + layer.traits[1].val + layer.traits[2].val) / 3
  );

  return (
    <div
      className={cn(
        "absolute inset-0 flex items-center justify-between gap-4 transition-all duration-400 ease-out",
        isActive
          ? "opacity-100 z-10 pointer-events-auto scale-100"
          : "opacity-0 z-0 pointer-events-none scale-[0.98]"
      )}
    >
      <div className="flex-1 flex flex-col gap-1.5 z-20 min-w-0">
        {layer.traits.map((trait, i) => {
          const isHovered = hoveredRingIndex === i;
          return (
            <div
              key={trait.name}
              data-testid="marketing-preview-trait-row"
              data-trait={trait.name}
              data-score={trait.val}
              className={cn(
                "flex items-center justify-between py-1.5 px-2 rounded-lg border border-transparent transition-colors duration-200 cursor-pointer",
                isHovered ? "bg-white/[0.07] border-white/10" : ""
              )}
              onMouseEnter={() => setHoveredRingIndex(i)}
              onMouseLeave={() => setHoveredRingIndex(null)}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: RING_COLORS[i] }}
                />
                <span
                  className={cn(
                    "text-[11px] font-semibold tracking-wide truncate",
                    isHovered ? "text-white" : "text-zinc-200"
                  )}
                >
                  {trait.name}
                </span>
              </div>
              <span
                className="text-xs font-mono font-semibold tabular-nums ml-2"
                style={{ color: isHovered ? RING_COLORS[i] : "#FFFFFF" }}
              >
                {trait.val}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="w-[184px] h-[184px] shrink-0 flex items-center justify-center relative z-10">
        <svg
          width={184}
          height={184}
          viewBox="0 0 184 184"
          className="overflow-visible select-none"
          role="img"
          aria-label="Sample Dark Triad and context rings matching displayed scores"
        >
          {layer.traits.map((trait, i) => {
            const r = 74 - i * 10;
            const c = 2 * Math.PI * r;
            const isHovered = hoveredRingIndex === i;
            const isFaded = hoveredRingIndex !== null && hoveredRingIndex !== i;
            return (
              <g key={trait.name}>
                <circle
                  cx={92}
                  cy={92}
                  r={r}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.09)"
                  strokeWidth={5.5}
                  style={{ opacity: isFaded ? 0.35 : 1 }}
                />
                <circle
                  cx={92}
                  cy={92}
                  r={r}
                  fill="none"
                  stroke={RING_COLORS[i]}
                  strokeWidth={5.5}
                  strokeDasharray={c}
                  strokeDashoffset={c - c * (trait.val / 100) * ringProgress}
                  strokeLinecap="round"
                  transform="rotate(-90 92 92)"
                  style={{
                    opacity: isFaded ? 0.4 : 1,
                    filter: isHovered ? `drop-shadow(0 0 6px ${RING_COLORS[i]})` : "none",
                  }}
                />
              </g>
            );
          })}
          <text
            x={92}
            y={86}
            textAnchor="middle"
            fill="#A1A1AA"
            className="text-[8px] font-bold tracking-widest uppercase"
          >
            {hoveredRingIndex !== null ? "TRAIT" : "DTDD AVG"}
          </text>
          <text
            x={92}
            y={104}
            textAnchor="middle"
            fill="#FFFFFF"
            className="text-[15px] font-bold font-mono"
          >
            {hoveredRingIndex !== null ? `${layer.traits[hoveredRingIndex].val}%` : `${dtAvg}%`}
          </text>
        </svg>
      </div>
    </div>
  );
}

export function ProgressBarSection({ isActive }: { isActive: boolean }) {
  const [barProgress, setBarProgress] = useState(0);
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const layer = MOCKUP_LAYERS[2];

  useEffect(() => {
    tweenRef.current?.kill();
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isActive) {
      if (reduce) {
        tweenRef.current = gsap.to(
          { val: 1 },
          { val: 1, duration: 0, onComplete: () => setBarProgress(1) }
        );
        return;
      }
      const obj = { val: 0.25 };
      tweenRef.current = gsap.to(obj, {
        val: 1,
        duration: 0.9,
        delay: 0.05,
        ease: "power3.out",
        onUpdate: () => setBarProgress(obj.val),
      });
    } else {
      tweenRef.current = gsap.to(
        { val: 0 },
        { val: 0, duration: 0, onComplete: () => setBarProgress(0) }
      );
    }
    return () => {
      tweenRef.current?.kill();
    };
  }, [isActive]);

  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col justify-center gap-3.5 transition-all duration-400 ease-out",
        isActive
          ? "opacity-100 z-10 pointer-events-auto scale-100"
          : "opacity-0 z-0 pointer-events-none scale-[0.98]"
      )}
    >
      {layer.traits.map((trait, i) => {
        const isHovered = hoveredBarIndex === i;
        const isDimmed = hoveredBarIndex !== null && hoveredBarIndex !== i;
        return (
          <div
            key={trait.name}
            className={cn(
              "flex flex-col gap-1.5 cursor-pointer transition-opacity duration-200 py-1 px-2 rounded-lg border border-transparent",
              isHovered ? "bg-white/[0.06] border-white/10" : "",
              isDimmed ? "opacity-45" : "opacity-100"
            )}
            onMouseEnter={() => setHoveredBarIndex(i)}
            onMouseLeave={() => setHoveredBarIndex(null)}
          >
            <div className="flex justify-between items-baseline">
              <span className="text-[11px] font-semibold tracking-wide text-zinc-200">
                {trait.name}
              </span>
              <span className="text-xs font-mono font-semibold tabular-nums text-white">
                {trait.val}%
              </span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#7C3AED] to-[#C4B5FD] rounded-full"
                style={{ width: `${trait.val * barProgress}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
