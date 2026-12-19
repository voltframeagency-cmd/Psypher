"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

export const MOCKUP_LAYERS = [
  {
    id: "BIG5",
    title: "01. THE UNCOMFORTABLE TRUTH",
    desc: "Your dominant trait is High Conscientiousness combined with High Machiavellianism. Your superpower is ruthless execution. Your fatal flaw is alienating your team when under pressure.",
    traits: [
      { name: "Openness", val: 85 },
      { name: "Conscientiousness", val: 42 },
      { name: "Extraversion", val: 91 },
      { name: "Agreeableness", val: 30 },
      { name: "Neuroticism", val: 65 }
    ]
  },
  {
    id: "DARK",
    title: "02. THE DARK TRIAD",
    desc: "Elevated Machiavellianism vectors detected. You optimize for outcomes over cohesion. Strategic empathy is deployed exclusively as an instrumental mechanism for stakeholder compliance.",
    traits: [
      { name: "Machiavellianism", val: 88 },
      { name: "Narcissism", val: 64 },
      { name: "Psychopathy", val: 21 },
      { name: "Risk Tolerance", val: 95 },
      { name: "Empathy Deficit", val: 45 }
    ]
  },
  {
    id: "COG",
    title: "03. COGNITIVE DYNAMICS",
    desc: "Extreme pattern recognition efficiency observed. You process complex, ambiguous datasets 40% faster than baseline, but experience rapid cognitive fatigue during repetitive, low-leverage tasks.",
    traits: [
      { name: "Pattern Recognition", val: 94 },
      { name: "Lateral Thinking", val: 82 },
      { name: "Processing Speed", val: 78 },
      { name: "Cognitive Load Cap", val: 88 },
      { name: "Systemizing", val: 91 }
    ]
  }
];

export function RadarChartSection({ isActive }: { isActive: boolean }) {
  const [hoveredRadarIndex, setHoveredRadarIndex] = useState<number | null>(null);
  const [radarProgress, setRadarProgress] = useState(0);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const getPentagonPoints = (r: number) => {
    return Array.from({ length: 5 }).map((_, i) => {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const x = 90 + r * Math.cos(angle);
      const y = 90 + r * Math.sin(angle);
      return `${x},${y}`;
    }).join(" ");
  };

  const getRadarValuePoints = (progress: number) => {
    const traits = MOCKUP_LAYERS[0].traits;
    return traits.map((trait, i) => {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const r = 65 * (trait.val / 100) * progress;
      const x = 90 + r * Math.cos(angle);
      const y = 90 + r * Math.sin(angle);
      return `${x},${y}`;
    }).join(" ");
  };

  useEffect(() => {
    if (tweenRef.current) {
      tweenRef.current.kill();
    }

    if (isActive) {
      const obj = { val: 0 };
      tweenRef.current = gsap.to(obj, {
        val: 1,
        duration: 1.3,
        delay: 0.15,
        ease: 'power4.out',
        onUpdate: () => setRadarProgress(obj.val),
      });
    } else {
      tweenRef.current = gsap.to({ val: 0 }, {
        val: 0,
        duration: 0,
        onComplete: () => setRadarProgress(0),
      });
    }

    return () => {
      if (tweenRef.current) {
        tweenRef.current.kill();
      }
    };
  }, [isActive]);

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Normalize to SVG viewBox (0 to 180)
    const normX = (x / rect.width) * 180;
    const normY = (y / rect.height) * 180;
    
    let minD = Infinity;
    let minIdx = -1;
    
    const traits = MOCKUP_LAYERS[0].traits;
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const r = 65 * (traits[i].val / 100) * radarProgress;
      const vx = 90 + r * Math.cos(angle);
      const vy = 90 + r * Math.sin(angle);
      const dx = normX - vx;
      const dy = normY - vy;
      const d = dx * dx + dy * dy;
      if (d < minD) {
        minD = d;
        minIdx = i;
      }
    }
    
    // Check if close enough (within 25px -> d < 625)
    if (minD < 625) {
      setHoveredRadarIndex(minIdx);
    } else {
      setHoveredRadarIndex(null);
    }
  };

  return (
    <div 
      className={cn(
        "absolute inset-0 flex items-center justify-between gap-4 transition-all duration-500 ease-in-out",
        isActive ? "opacity-100 z-10 pointer-events-auto scale-100" : "opacity-0 z-0 pointer-events-none scale-[0.97]"
      )}
    >
      {/* Left Legend */}
      <div className="flex-1 flex flex-col gap-1.5 z-20">
        {MOCKUP_LAYERS[0].traits.map((trait, i) => {
          const isHovered = hoveredRadarIndex === i;
          return (
            <div 
              key={i} 
              className={cn(
                "flex items-center justify-between py-1 px-1.5 rounded-lg border border-transparent transition-all duration-300 cursor-pointer",
                isHovered ? "bg-white/[0.04] border-white/5" : ""
              )}
              onMouseEnter={() => setHoveredRadarIndex(i)}
              onMouseLeave={() => setHoveredRadarIndex(null)}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
                <span className={cn(
                  "text-[9px] font-bold tracking-wider uppercase truncate transition-colors duration-300",
                  isHovered ? "text-white" : "text-gray-400"
                )}>
                  {trait.name}
                </span>
              </div>
              <span className={cn(
                "text-[9.5px] font-mono font-medium transition-colors duration-300",
                isHovered ? "text-[#A78BFA]" : "text-gray-500"
              )}>
                {trait.val}%
              </span>
            </div>
          );
        })}
      </div>
      {/* Right SVG */}
      <div className="w-[180px] h-[180px] flex items-center justify-center relative z-10">
        <svg 
          width={180} 
          height={180} 
          className="overflow-visible select-none"
          onMouseMove={handleSvgMouseMove}
          onMouseLeave={() => setHoveredRadarIndex(null)}
        >
          <defs>
            <radialGradient id="radar-gradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.1} />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.45} />
            </radialGradient>
          </defs>
          {/* Grid concentric levels */}
          {[25, 50, 75, 100].map((lvl) => (
            <polygon
              key={lvl}
              points={getPentagonPoints(65 * (lvl / 100))}
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth={1}
            />
          ))}
          {/* Axis lines */}
          {Array.from({ length: 5 }).map((_, i) => {
            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            const x2 = 90 + 65 * Math.cos(angle);
            const y2 = 90 + 65 * Math.sin(angle);
            return (
              <line
                key={i}
                x1={90}
                y1={90}
                x2={x2}
                y2={y2}
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth={1}
              />
            );
          })}
          {/* Filled Radar Area */}
          <polygon
            points={getRadarValuePoints(radarProgress)}
            fill="url(#radar-gradient)"
            stroke="#7C3AED"
            strokeWidth={1.5}
            filter="drop-shadow(0 0 5px rgba(124, 58, 237, 0.3))"
          />
          {/* Dots */}
          {MOCKUP_LAYERS[0].traits.map((trait, i) => {
            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            const r = 65 * (trait.val / 100) * radarProgress;
            const x = 90 + r * Math.cos(angle);
            const y = 90 + r * Math.sin(angle);
            const isHovered = hoveredRadarIndex === i;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={isHovered ? 4.5 : 2.5}
                fill="#7C3AED"
                stroke="#FFFFFF"
                strokeWidth={1}
                className="transition-[r] duration-200"
              />
            );
          })}
          {/* OCEAN Text Labels */}
          {["O", "C", "E", "A", "N"].map((char, i) => {
            const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            const x = 90 + 78 * Math.cos(angle);
            const y = 90 + 78 * Math.sin(angle);
            const isHovered = hoveredRadarIndex === i;
            return (
              <text
                key={char}
                x={x}
                y={y + 3}
                textAnchor="middle"
                fill={isHovered ? "#7C3AED" : "#6B7280"}
                className="text-[9px] font-bold tracking-wider transition-colors duration-200"
              >
                {char}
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

  useEffect(() => {
    if (tweenRef.current) {
      tweenRef.current.kill();
    }

    if (isActive) {
      const obj = { val: 0 };
      tweenRef.current = gsap.to(obj, {
        val: 1,
        duration: 1.3,
        delay: 0.15,
        ease: 'power4.out',
        onUpdate: () => setRingProgress(obj.val),
      });
    } else {
      tweenRef.current = gsap.to({ val: 0 }, {
        val: 0,
        duration: 0,
        onComplete: () => setRingProgress(0),
      });
    }

    return () => {
      if (tweenRef.current) {
        tweenRef.current.kill();
      }
    };
  }, [isActive]);

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const normX = (x / rect.width) * 180;
    const normY = (y / rect.height) * 180;
    
    const dx = normX - 90;
    const dy = normY - 90;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    // Rings are at radii: 74, 64, 54, 44, 34
    if (dist >= 69 && dist <= 79) setHoveredRingIndex(0);
    else if (dist >= 59 && dist <= 69) setHoveredRingIndex(1);
    else if (dist >= 49 && dist <= 59) setHoveredRingIndex(2);
    else if (dist >= 39 && dist <= 49) setHoveredRingIndex(3);
    else if (dist >= 29 && dist <= 39) setHoveredRingIndex(4);
    else setHoveredRingIndex(null);
  };

  return (
    <div 
      className={cn(
        "absolute inset-0 flex items-center justify-between gap-4 transition-all duration-500 ease-in-out",
        isActive ? "opacity-100 z-10 pointer-events-auto scale-100" : "opacity-0 z-0 pointer-events-none scale-[0.97]"
      )}
    >
      {/* Left Legend */}
      <div className="flex-1 flex flex-col gap-1.5 z-20">
        {MOCKUP_LAYERS[1].traits.map((trait, i) => {
          const isHovered = hoveredRingIndex === i;
          const ringColors = ["#7C3AED", "#A78BFA", "#EC4899", "#06B6D4", "#10B981"];
          return (
            <div 
              key={i} 
              className={cn(
                "flex items-center justify-between py-1 px-1.5 rounded-lg border border-transparent transition-all duration-300 cursor-pointer",
                isHovered ? "bg-white/[0.04] border-white/5" : ""
              )}
              onMouseEnter={() => setHoveredRingIndex(i)}
              onMouseLeave={() => setHoveredRingIndex(null)}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ringColors[i] }} />
                <span className={cn(
                  "text-[9px] font-bold tracking-wider uppercase truncate transition-colors duration-300",
                  isHovered ? "text-white" : "text-gray-400"
                )}>
                  {trait.name}
                </span>
              </div>
              <span className={cn(
                "text-[9.5px] font-mono font-medium transition-colors duration-300"
              )} style={{ color: isHovered ? ringColors[i] : "#6B7280" }}>
                {trait.val}%
              </span>
            </div>
          );
        })}
      </div>
      {/* Right SVG */}
      <div className="w-[180px] h-[180px] flex items-center justify-center relative z-10">
        <svg 
          width={180} 
          height={180} 
          className="overflow-visible select-none"
          onMouseMove={handleSvgMouseMove}
          onMouseLeave={() => setHoveredRingIndex(null)}
        >
          {MOCKUP_LAYERS[1].traits.map((trait, i) => {
            const r = 74 - i * 10;
            const c = 2 * Math.PI * r;
            const ringColors = ["#7C3AED", "#A78BFA", "#EC4899", "#06B6D4", "#10B981"];
            const isHovered = hoveredRingIndex === i;
            const isFaded = hoveredRingIndex !== null && hoveredRingIndex !== i;
            const isPushedOut = hoveredRingIndex !== null && hoveredRingIndex < i;
            
            const strokeDashoffset = c - (c * (trait.val / 100)) * ringProgress;

            return (
              <g key={i}>
                {/* Background Track */}
                <circle
                  cx={90}
                  cy={90}
                  r={r}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.05)"
                  strokeWidth={5}
                  className="transition-[opacity,transform] duration-300"
                  style={{
                    opacity: isFaded ? 0.3 : 1,
                    transform: isHovered ? "scale(1.03)" : isPushedOut ? "scale(1.02)" : "scale(1)",
                    transformOrigin: "90px 90px"
                  }}
                />
                {/* Active Progress Ring */}
                <circle
                  cx={90}
                  cy={90}
                  r={r}
                  fill="none"
                  stroke={ringColors[i]}
                  strokeWidth={5}
                  strokeDasharray={c}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  transform="rotate(-90 90 90)"
                  className="transition-[opacity,transform,filter] duration-300"
                  style={{
                    opacity: isFaded ? 0.4 : 1,
                    transform: `rotate(-90deg) ${isHovered ? "scale(1.03)" : isPushedOut ? "scale(1.02)" : "scale(1)"}`,
                    transformOrigin: "90px 90px",
                    filter: isHovered ? `drop-shadow(0 0 6px ${ringColors[i]})` : "none"
                  }}
                />
              </g>
            );
          })}
          {/* Center Info Text */}
          <text x={90} y={85} textAnchor="middle" fill="#6B7280" className="text-[7px] font-bold tracking-widest uppercase transition-all duration-300">
            {hoveredRingIndex !== null ? MOCKUP_LAYERS[1].traits[hoveredRingIndex].name : "Dark Triad"}
          </text>
          <text x={90} y={102} textAnchor="middle" fill="#FFFFFF" className="text-[14px] font-bold font-mono transition-all duration-300">
            {hoveredRingIndex !== null 
              ? `${MOCKUP_LAYERS[1].traits[hoveredRingIndex].val}%` 
              : `${Math.round(MOCKUP_LAYERS[1].traits.reduce((acc, t) => acc + t.val, 0) / 5)}%`
            }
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

  useEffect(() => {
    if (tweenRef.current) {
      tweenRef.current.kill();
    }

    if (isActive) {
      const obj = { val: 0 };
      tweenRef.current = gsap.to(obj, {
        val: 1,
        duration: 1.3,
        delay: 0.15,
        ease: 'power4.out',
        onUpdate: () => setBarProgress(obj.val),
      });
    } else {
      tweenRef.current = gsap.to({ val: 0 }, {
        val: 0,
        duration: 0,
        onComplete: () => setBarProgress(0),
      });
    }

    return () => {
      if (tweenRef.current) {
        tweenRef.current.kill();
      }
    };
  }, [isActive]);

  return (
    <div 
      className={cn(
        "absolute inset-0 space-y-5 transition-all duration-500 ease-in-out z-10 pointer-events-auto",
        isActive ? "opacity-100 z-10 pointer-events-auto scale-100" : "opacity-0 z-0 pointer-events-none scale-[0.97]"
      )}
    >
      {MOCKUP_LAYERS[2].traits.map((trait, i) => {
        const isHovered = hoveredBarIndex === i;
        const isDimmed = hoveredBarIndex !== null && hoveredBarIndex !== i;
        return (
          <div 
            key={i} 
            className={cn(
              "flex flex-col gap-1.5 overflow-hidden cursor-pointer transition-all duration-300 py-1 px-1.5 rounded-lg border border-transparent",
              isHovered ? "bg-white/[0.04] border-white/5" : "",
              isDimmed ? "opacity-40" : "opacity-100"
            )}
            onMouseEnter={() => setHoveredBarIndex(i)}
            onMouseLeave={() => setHoveredBarIndex(null)}
          >
            <div className="flex justify-between items-end">
              <span className={cn(
                "text-[10px] font-bold tracking-widest uppercase transition-colors duration-300",
                isHovered ? "text-white" : "text-gray-400"
              )}>
                {trait.name}
              </span>
              <span className={cn(
                "text-[10px] font-mono font-medium transition-colors duration-300",
                isHovered ? "text-[#A78BFA]" : "text-gray-500"
              )}>
                {trait.val}%
              </span>
            </div>
            <div className="h-1.5 bg-gray-800/40 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]" 
                style={{ width: `${trait.val * barProgress}%` }}
              ></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

