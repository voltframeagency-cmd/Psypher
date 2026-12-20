"use client";

import React, { useEffect, useRef, useState } from "react";

interface LazyMountProps {
  children: React.ReactNode;
  rootMargin?: string;
  className?: string;
  skipWhenReducedMotion?: boolean;
  fallback?: React.ReactNode;
  testId?: string;
}

/**
 * Viewport-proximity mount gate for heavy below-the-fold WebGL2/canvas
 * showpieces. Keeps GLSL compilation, WebGL2 context creation, and dynamic
 * shader chunks (e.g. `ogl`) completely off the initial main thread.
 */
export default function LazyMount({
  children,
  rootMargin = "650px 0px",
  className = "",
  skipWhenReducedMotion = false,
  fallback = null,
  testId,
}: LazyMountProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    if (shouldMount) return;
    if (
      skipWhenReducedMotion &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          setShouldMount(true);
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, shouldMount, skipWhenReducedMotion]);

  return (
    <div
      ref={hostRef}
      data-testid={testId}
      data-lazy-mounted={shouldMount ? "true" : "false"}
      data-webgl-state={shouldMount ? "mounted" : "deferred"}
      className={className}
    >
      {shouldMount ? children : fallback}
    </div>
  );
}
