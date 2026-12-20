"use client";

import React, { useEffect, useState } from "react";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789-";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * One-shot restrained monospace identifier reveal (~500ms).
 * Never loops or glitches continuously; snaps cleanly under reduced-motion.
 */
export function DecryptedText({
  text,
  delayMs = 250,
  durationMs = 520,
  skip = false,
  className = "",
}: {
  text: string;
  delayMs?: number;
  durationMs?: number;
  skip?: boolean;
  className?: string;
}) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    let rafId = 0;
    const startTimer = window.setTimeout(() => {
      if (skip || prefersReducedMotion()) {
        setDisplay(text);
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        if (progress >= 1) {
          setDisplay(text);
          return;
        }
        const lockedCount = Math.floor(progress * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (i < lockedCount || ch === " " || ch === "·" || ch === "-") {
            out += ch;
          } else {
            out += GLYPHS[(i * 7 + Math.floor(now / 42)) % GLYPHS.length];
          }
        }
        setDisplay(out);
        rafId = window.requestAnimationFrame(step);
      };
      rafId = window.requestAnimationFrame(step);
    }, skip ? 0 : delayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [text, delayMs, durationMs, skip]);

  return <span className={className}>{display}</span>;
}

/**
 * One-shot soft editorial headline focus reveal.
 */
export function BlurText({
  text,
  delayMs = 350,
  skip = false,
  className = "",
  style,
}: {
  text: string;
  delayMs?: number;
  skip?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [visibleKey, setVisibleKey] = useState<string | null>(skip ? text : null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setVisibleKey(text);
    }, skip || prefersReducedMotion() ? 0 : delayMs);
    return () => window.clearTimeout(t);
  }, [text, delayMs, skip]);

  const visible = skip || visibleKey === text;

  return (
    <span
      className={`inline-block transition-[opacity,filter,transform] duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible
          ? "opacity-100 blur-0 translate-y-0"
          : "opacity-0 blur-[7px] translate-y-2"
      } ${className}`}
      style={style}
    >
      {text}
    </span>
  );
}

/**
 * One-shot smooth count-up for /100 linear raw scores.
 */
export function CountUpScore({
  value,
  delayMs = 850,
  durationMs = 580,
  skip = false,
  className = "",
}: {
  value: number | null;
  delayMs?: number;
  durationMs?: number;
  skip?: boolean;
  className?: string;
}) {
  const [current, setCurrent] = useState<number>(value ?? 0);

  useEffect(() => {
    if (value === null) return;
    let rafId = 0;
    const startTimer = window.setTimeout(() => {
      if (skip || prefersReducedMotion()) {
        setCurrent(value);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        setCurrent(Math.round(eased * value));
        if (t < 1) rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }, skip ? 0 : delayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, delayMs, durationMs, skip]);

  if (value === null) {
    return <span className={className}>—/100</span>;
  }
  return <span className={className}>{current}/100</span>;
}
