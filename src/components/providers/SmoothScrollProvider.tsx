"use client";

import { ReactNode, useEffect } from "react";

type IdleHandle = number;
type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => IdleHandle;
  cancelIdleCallback?: (id: IdleHandle) => void;
};

/**
 * Desktop-only progressive smooth scrolling provider.
 *
 * Performance hardening (Wave 3C):
 * - Avoids bundling `gsap`, `ScrollTrigger`, `CustomEase`, or `Lenis` on initial route startup.
 * - Skips smooth-scroll hijacking on mobile (< 768px), coarse-pointer touch devices, and
 *   when `prefers-reduced-motion: reduce` is active.
 * - Properly cancels `requestAnimationFrame` on unmount (fixes Wave 3B RAF leak).
 */
export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isDesktop || !isFinePointer || prefersReducedMotion) return;

    let cancelled = false;
    let rafId = 0;
    let destroyLenis: (() => void) | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let idleId: IdleHandle | null = null;

    const startLenis = async () => {
      if (cancelled) return;
      const { default: Lenis } = await import("@studio-freight/lenis");
      if (cancelled) return;

      const lenis = new Lenis({
        duration: 1.1,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
      });

      const onFrame = (time: number) => {
        if (cancelled) return;
        lenis.raf(time);
        rafId = window.requestAnimationFrame(onFrame);
      };
      rafId = window.requestAnimationFrame(onFrame);
      destroyLenis = () => {
        lenis.destroy();
      };
    };

    const win = window as IdleWindow;
    if (typeof win.requestIdleCallback === "function") {
      idleId = win.requestIdleCallback(() => {
        void startLenis();
      }, { timeout: 1200 });
    } else {
      timeoutId = setTimeout(() => {
        void startLenis();
      }, 600);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) clearTimeout(timeoutId);
      if (rafId) window.cancelAnimationFrame(rafId);
      destroyLenis?.();
    };
  }, []);

  return <>{children}</>;
}
