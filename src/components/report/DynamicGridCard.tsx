"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
}

export interface DynamicItem {
  title: string;
  desc: string;
}

interface DynamicGridCardProps {
  title: string;
  items: DynamicItem[];
  systemCode: string;
  status: string;
  theme?: "light" | "dark";
  color?: string; // Hex color or Tailwind name
}

export default function DynamicGridCard({
  title,
  items,
  systemCode,
  status,
  theme = "dark",
  color = "#6D28D9",
}: DynamicGridCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isLight = theme === "light";

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const ctx = gsap.context(() => {
      const ease = CustomEase.create("hudEntrance", "0.05, 0.7, 0.1, 1");

      gsap.fromTo(
        element,
        { opacity: 0, y: 15, filter: "blur(4px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.4, // Structural move duration: 400ms
          ease,
        }
      );

      const rows = element.querySelectorAll(".hud-row");
      if (rows.length > 0) {
        gsap.fromTo(
          rows,
          { opacity: 0, x: -8 },
          {
            opacity: 1,
            x: 0,
            duration: 0.3,
            stagger: 0.05, // Stagger offset: 50ms
            ease,
            delay: 0.1,
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex flex-col font-mono text-xs text-left w-full h-full border rounded-none group overflow-hidden transition-colors duration-500",
        isLight
          ? "bg-zinc-50/20 border-zinc-200"
          : "bg-zinc-950/20 border-zinc-900"
      )}
    >
      {/* HUD Dotted Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 group-hover:opacity-60 transition-opacity duration-500 z-0"
        style={{
          backgroundImage: isLight
            ? "radial-gradient(circle at 1px 1px, rgba(9, 9, 11, 0.03) 1px, transparent 0)"
            : "radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.015) 1px, transparent 0)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Top Meta Telemetry Row */}
      <div
        className={cn(
          "relative z-10 flex items-center justify-between px-6 py-3 border-b text-[8px] tracking-wider select-none",
          isLight
            ? "bg-zinc-100/50 border-zinc-200 text-zinc-500"
            : "bg-zinc-950/40 border-zinc-900 text-zinc-500"
        )}
      >
        <span>[{systemCode}]</span>
        <span className={isLight ? "text-zinc-600" : "text-zinc-400"}>
          STATUS // {status}
        </span>
      </div>

      {/* Header Title Row */}
      <div
        className={cn(
          "relative z-10 flex items-center gap-3 px-6 py-4 border-b font-bold tracking-widest uppercase text-[10px]",
          isLight ? "border-zinc-200 text-zinc-900" : "border-zinc-900 text-white"
        )}
      >
        <span
          className="w-1.5 h-1.5 shrink-0 block"
          style={{ backgroundColor: color }}
        />
        <span>{title}</span>
      </div>

      {/* Telemetry Rows */}
      <div
        className={cn(
          "relative z-10 flex-1 divide-y",
          isLight ? "divide-zinc-200" : "divide-zinc-900"
        )}
      >
        {items.map((item, index) => (
          <div
            key={index}
            className={cn(
              "hud-row p-6 flex gap-4 transition-colors duration-300",
              isLight ? "hover:bg-zinc-100/30" : "hover:bg-zinc-900/10"
            )}
          >
            <span
              className={cn(
                "text-[9px] font-bold tracking-wider shrink-0 mt-0.5 select-none",
                isLight ? "text-zinc-400" : "text-zinc-600"
              )}
            >
              {`0${index + 1} //`}
            </span>
            <div className="space-y-1.5 flex-1">
              <h4
                className={cn(
                  "text-[10px] font-black tracking-wider uppercase",
                  isLight ? "text-zinc-900" : "text-white"
                )}
              >
                {item.title}
              </h4>
              <p
                className={cn(
                  "text-[11px] font-sans font-light leading-relaxed",
                  isLight ? "text-zinc-600" : "text-zinc-400"
                )}
              >
                {item.desc}
              </p>
            </div>
            <div
              className={cn(
                "text-[8px] font-bold select-none shrink-0 self-start mt-0.5",
                isLight ? "text-zinc-300" : "text-zinc-800"
              )}
            >
              ➔ OK
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
