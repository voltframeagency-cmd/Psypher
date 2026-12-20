"use client";

/**
 * Safe runtime capability detection for decorative WebGL/WebGL2 effects.
 * Never throws in SSR, headless browsers, privacy-hardened profiles, or
 * environments where GPU acceleration / WebGL contexts are disabled.
 */

export interface WebGLProbeResult {
  supported: boolean;
  isWebgl2: boolean;
  reason?: string;
}

export function isReducedMotionPreferred(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function releaseProbeContext(gl: WebGLRenderingContext | WebGL2RenderingContext | null): void {
  if (!gl) return;
  try {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    // Ignore cleanup errors on synthetic or partial contexts.
  }
}

export function probeWebGL2Support(): WebGLProbeResult {
  if (typeof document === "undefined") {
    return { supported: false, isWebgl2: false, reason: "ssr" };
  }
  let canvas: HTMLCanvasElement | null = null;
  let gl: WebGL2RenderingContext | null = null;
  try {
    canvas = document.createElement("canvas");
    if (!canvas || typeof canvas.getContext !== "function") {
      return { supported: false, isWebgl2: false, reason: "no-canvas-getContext" };
    }
    gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      failIfMajorPerformanceCaveat: false,
    }) as WebGL2RenderingContext | null;
    if (!gl) {
      return { supported: false, isWebgl2: false, reason: "webgl2-unavailable" };
    }
    if (typeof gl.isContextLost === "function" && gl.isContextLost()) {
      return { supported: false, isWebgl2: false, reason: "webgl2-context-lost" };
    }
    return { supported: true, isWebgl2: true };
  } catch (err) {
    return {
      supported: false,
      isWebgl2: false,
      reason: err instanceof Error ? err.message : "webgl2-probe-threw",
    };
  } finally {
    releaseProbeContext(gl);
    canvas = null;
  }
}

export function probeWebGL1Or2Support(): WebGLProbeResult {
  const gl2 = probeWebGL2Support();
  if (gl2.supported) return gl2;

  if (typeof document === "undefined") {
    return { supported: false, isWebgl2: false, reason: "ssr" };
  }
  let gl: WebGLRenderingContext | null = null;
  try {
    const canvas = document.createElement("canvas");
    if (!canvas || typeof canvas.getContext !== "function") {
      return { supported: false, isWebgl2: false, reason: "no-canvas-getContext" };
    }
    gl = (canvas.getContext("webgl", {
      alpha: true,
      failIfMajorPerformanceCaveat: false,
    }) ||
      canvas.getContext("experimental-webgl", {
        alpha: true,
        failIfMajorPerformanceCaveat: false,
      })) as WebGLRenderingContext | null;
    if (!gl) {
      return { supported: false, isWebgl2: false, reason: gl2.reason || "webgl-unavailable" };
    }
    if (typeof gl.isContextLost === "function" && gl.isContextLost()) {
      return { supported: false, isWebgl2: false, reason: "webgl-context-lost" };
    }
    return { supported: true, isWebgl2: false };
  } catch (err) {
    return {
      supported: false,
      isWebgl2: false,
      reason: err instanceof Error ? err.message : "webgl-probe-threw",
    };
  } finally {
    releaseProbeContext(gl);
  }
}
