'use client';

import type { CSSProperties } from 'react';
import { useEffect, useRef } from 'react';

import './GlassCoins.css';

export interface GlassCoinsProps {
  colors?: [string, string];
  backgroundColor?: string;
  count?: number;
  size?: number;
  thickness?: number;
  bevel?: number;
  speed?: number;
  ior?: number;
  dispersion?: number;
  interactive?: boolean;
  parallax?: number;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

type RGB = [number, number, number];

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;

out vec4 outColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uGlassColor;
uniform vec3 uLightColor;
uniform vec3 uBgColor;
uniform float uRadius;
uniform float uHalfThickness;
uniform float uBevel;
uniform float uIor;
uniform float uDispersion;
uniform float uCount;

const int MAX_COINS = 10;
const float PI = 3.14159265;

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

// Rounded/chamfered coin SDF (axis along local Y)
float sdCoin(vec3 p, float r, float h, float bevel) {
  float b = min(bevel, min(r * 0.45, h * 0.95));
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r - b, h - b);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - b;
}

// Transform ray point into coin i's local space
vec3 toCoinSpace(vec3 p, int i, float aspect, out float rimMaskBias) {
  float fi = float(i);
  float count = max(uCount, 1.0);
  // Seamless diagonal stream looping from top-left to bottom-right
  float phase = fract(fi / count + uTime * 0.042);
  float spanX = aspect * 2.1 + 1.25;
  float x = mix(-spanX * 0.52, spanX * 0.52, phase);
  float arc = sin(phase * PI) * 0.14;
  float y = mix(0.88, -0.84, phase) + arc;
  float z = sin(phase * PI * 2.0 + fi * 1.1) * 0.22 - 0.12;

  // Subtle parallax offset
  x += uMouse.x * 0.10 * (1.0 - z * 0.35);
  y += uMouse.y * 0.08 * (1.0 - z * 0.35);

  vec3 q = p - vec3(x, y, z);

  // Smooth rocking & flipping angles matching diagonal stream
  float tiltZ = 0.36 + 0.12 * sin(uTime * 0.55 + fi * 0.8);
  float rockX = 0.55 + 0.92 * sin(uTime * 0.48 + fi * 0.95);
  float spinY = uTime * 0.42 + fi * 1.37;

  q.xy = rot2(-tiltZ) * q.xy;
  q.yz = rot2(-rockX) * q.yz;
  q.xz = rot2(-spinY) * q.xz;

  rimMaskBias = abs(q.y);
  return q;
}

float mapScene(vec3 p, float aspect, out int hitId) {
  float dMin = 100.0;
  hitId = -1;
  for (int i = 0; i < MAX_COINS; i++) {
    if (float(i) >= uCount) break;
    float dummy;
    vec3 q = toCoinSpace(p, i, aspect, dummy);
    float d = sdCoin(q, uRadius, uHalfThickness, uBevel);
    if (d < dMin) {
      dMin = d;
      hitId = i;
    }
  }
  return dMin;
}

float mapCoin(vec3 p, int i, float aspect) {
  float dummy;
  vec3 q = toCoinSpace(p, i, aspect, dummy);
  return sdCoin(q, uRadius, uHalfThickness, uBevel);
}

vec3 calcNormal(vec3 p, int i, float aspect) {
  vec2 e = vec2(0.0018, -0.0018);
  return normalize(
    e.xyy * mapCoin(p + e.xyy, i, aspect) +
    e.yyx * mapCoin(p + e.yyx, i, aspect) +
    e.yxy * mapCoin(p + e.yxy, i, aspect) +
    e.xxx * mapCoin(p + e.xxx, i, aspect)
  );
}

vec3 sampleEnv(vec3 dir) {
  // Bright Scandinavian studio light on warm white with soft violet/magenta bounce cards
  float up = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 base = mix(uBgColor * 0.96, uBgColor * 1.02, up);

  // Soft overhead studio softbox
  float softbox = smoothstep(0.65, 0.98, dot(dir, normalize(vec3(-0.35, 0.85, 0.38))));
  base += vec3(1.0) * softbox * 0.32;

  // Magenta/violet rim light card from top-right
  float cardR = smoothstep(0.45, 0.95, dot(dir, normalize(vec3(0.85, 0.42, 0.30))));
  base = mix(base, mix(uLightColor, vec3(1.0), 0.35), cardR * 0.45);

  // Deep indigo/violet reflection ribbon along horizon for crisp glass edge contrast
  float horizonBand = exp(-pow((dir.y + 0.04) * 7.5, 2.0));
  vec3 deepIndigo = mix(uGlassColor * 0.22, vec3(0.08, 0.02, 0.42), 0.72);
  base = mix(base, deepIndigo, horizonBand * 0.85);

  // Secondary cool lavender fill from bottom-left
  float cardL = smoothstep(0.4, 0.95, dot(dir, normalize(vec3(-0.8, -0.35, 0.48))));
  base = mix(base, uGlassColor * 0.72, cardL * 0.35);

  return base;
}

vec3 renderGlassCoin(vec3 ro, vec3 rd, vec3 hitPos, int id, float aspect) {
  vec3 n = calcNormal(hitPos, id, aspect);
  vec3 v = -rd;
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  float fresnel = 0.06 + 0.94 * pow(1.0 - ndv, 3.6);

  // Check if hit is on the chamfered side wall vs flat face
  float localY;
  vec3 q = toCoinSpace(hitPos, id, aspect, localY);
  float radial = length(q.xz);
  float sideFactor = smoothstep(uRadius - uBevel * 1.45, uRadius - uBevel * 0.15, radial);
  float edgeBand = smoothstep(0.0, 0.28, sideFactor);

  // Chromatic dispersion across refracted rays
  float etaBase = 1.0 / max(uIor, 1.05);
  float spread = uDispersion * 0.045;
  vec3 refrR = refract(rd, n, etaBase - spread);
  vec3 refrG = refract(rd, n, etaBase);
  vec3 refrB = refract(rd, n, etaBase + spread);

  // March short internal chord to measure optical thickness (Beer-Lambert tint)
  float exitDist = 0.04;
  vec3 pIn = hitPos + refrG * 0.008;
  for (int k = 0; k < 10; k++) {
    float dIn = -mapCoin(pIn, id, aspect);
    if (dIn < 0.002) break;
    float stepD = clamp(dIn, 0.006, 0.09);
    pIn += refrG * stepD;
    exitDist += stepD;
  }

  vec3 envR = sampleEnv(refrR);
  vec3 envG = sampleEnv(refrG);
  vec3 envB = sampleEnv(refrB);
  vec3 refrCol = vec3(envR.r, envG.g, envB.b);

  // Second exit normal tinting for crisp internal reflection band inside the glass rim
  vec3 nOut = calcNormal(pIn, id, aspect);
  float tir = smoothstep(0.35, 0.85, 1.0 - abs(dot(refrG, nOut)));

  // Soft Beer-Lambert absorption using user's Glass Color (#937cc4)
  vec3 absorb = mix(vec3(1.0), uGlassColor, 0.58 + 0.42 * edgeBand);
  vec3 transmittance = exp(-(vec3(1.0) - absorb) * (1.2 + exitDist * 8.5));
  vec3 interior = mix(uBgColor, refrCol, 0.55) * transmittance;

  // Crisp flat-face translucency (frosted pale lavender face, saturated violet-indigo rim)
  float faceTint = 0.10 + 0.10 * (1.0 - ndv);
  vec3 faceCol = mix(uBgColor, uGlassColor, faceTint);
  vec3 deepRim = mix(uGlassColor * 0.28, vec3(0.06, 0.01, 0.55), 0.78);
  vec3 sideCol = mix(uGlassColor * 0.90, deepRim, clamp(tir * 0.95 + (1.0 - ndv) * 0.45, 0.0, 1.0));

  vec3 glassBody = mix(faceCol, sideCol, edgeBand * 0.94);
  glassBody = mix(glassBody, interior, 0.46);

  // Magenta/violet refraction highlight along the bevel chamfer
  float bevelMask = smoothstep(uRadius - uBevel * 1.9, uRadius - uBevel * 0.5, radial) *
                    (1.0 - smoothstep(uRadius - 0.008, uRadius + 0.02, radial));
  float spec1 = pow(max(dot(reflect(-normalize(vec3(-0.45, 0.78, 0.55)), n), v), 0.0), 48.0);
  float spec2 = pow(max(dot(reflect(-normalize(vec3(0.7, 0.35, 0.5)), n), v), 0.0), 28.0);
  vec3 reflEnv = sampleEnv(reflect(rd, n));

  vec3 col = mix(glassBody, reflEnv, fresnel * 0.64);
  col += uLightColor * bevelMask * (0.26 + 0.46 * fresnel);
  col += mix(uLightColor, vec3(1.0), 0.65) * spec1 * 0.78;
  col += uLightColor * spec2 * 0.32;

  // Crisp dark internal total-internal-reflection band on the chamfered rim
  float groove = exp(-pow(localY / max(uHalfThickness * 0.20, 0.006), 2.0)) * edgeBand;
  col = mix(col, vec3(0.05, 0.0, 0.48), groove * 0.82);

  // Inner frosted face ring separating flat crystal face from bevel wall
  float innerRing = exp(-pow((radial - (uRadius - uBevel * 1.45)) / 0.012, 2.0)) * (1.0 - edgeBand * 0.5);
  col = mix(col, mix(uGlassColor, vec3(1.0), 0.55), innerRing * 0.42);

  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  vec3 ro = vec3(0.0, 0.0, 3.25);
  vec3 rd = normalize(vec3(uv, -1.65));

  float t = 0.0;
  int hitId = -1;
  bool hit = false;

  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * t;
    float d = mapScene(p, aspect, hitId);
    if (d < 0.0022) {
      hit = true;
      break;
    }
    t += d;
    if (t > 7.5) break;
  }

  vec3 color = uBgColor;
  if (hit && hitId >= 0) {
    vec3 hitPos = ro + rd * t;
    vec3 coinCol = renderGlassCoin(ro, rd, hitPos, hitId, aspect);
    // Depth fade slightly into background for serene editorial layering
    float fog = smoothstep(3.6, 5.4, t);
    color = mix(coinCol, uBgColor, fog * 0.35);
  }

  outColor = vec4(color, 1.0);
}`;

function parseHexToRgb(hex: string, fallback: RGB): RGB {
  if (typeof document === 'undefined') return fallback;
  const cleaned = hex.trim().replace('#', '');
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16) / 255;
    const g = parseInt(cleaned[1] + cleaned[1], 16) / 255;
    const b = parseInt(cleaned[2] + cleaned[2], 16) / 255;
    if (!Number.isNaN(r + g + b)) return [r, g, b];
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16) / 255;
    const g = parseInt(cleaned.slice(2, 4), 16) / 255;
    const b = parseInt(cleaned.slice(4, 6), 16) / 255;
    if (!Number.isNaN(r + g + b)) return [r, g, b];
  }
  return fallback;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function GlassCoins({
  colors = ['#937cc4', '#bb00ce'],
  backgroundColor = '#fafaf8',
  count = 10,
  size = 0.36,
  thickness = 0.22,
  bevel = 0.3,
  speed = 1,
  ior = 1.45,
  dispersion = 0.5,
  interactive = true,
  parallax = 0.5,
  paused = false,
  className = '',
  style,
}: GlassCoinsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settingsRef = useRef({
    colors,
    backgroundColor,
    count,
    size,
    thickness,
    bevel,
    speed,
    ior,
    dispersion,
    interactive,
    parallax,
    paused,
  });

  useEffect(() => {
    settingsRef.current = {
      colors,
      backgroundColor,
      count,
      size,
      thickness,
      bevel,
      speed,
      ior,
      dispersion,
      interactive,
      parallax,
      paused,
    };
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'default',
    });
    if (!container || !canvas || !gl) return undefined;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return undefined;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return undefined;
    }

    const vao = gl.createVertexArray();
    const buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const locPos = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const u = {
      resolution: gl.getUniformLocation(program, 'uResolution'),
      time: gl.getUniformLocation(program, 'uTime'),
      mouse: gl.getUniformLocation(program, 'uMouse'),
      glassColor: gl.getUniformLocation(program, 'uGlassColor'),
      lightColor: gl.getUniformLocation(program, 'uLightColor'),
      bgColor: gl.getUniformLocation(program, 'uBgColor'),
      radius: gl.getUniformLocation(program, 'uRadius'),
      halfThickness: gl.getUniformLocation(program, 'uHalfThickness'),
      bevel: gl.getUniformLocation(program, 'uBevel'),
      ior: gl.getUniformLocation(program, 'uIor'),
      dispersion: gl.getUniformLocation(program, 'uDispersion'),
      count: gl.getUniformLocation(program, 'uCount'),
    };

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let alive = true;
    let visible = true;
    let raf = 0;
    let last = 0;
    let simTime = 1.6; // Start mid-stream with balanced coin composition
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      // Balanced raymarch resolution cap keeps 60fps smooth on high-DPI displays
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      render();
    };

    const render = () => {
      const s = settingsRef.current;
      const gRgb = parseHexToRgb(s.colors[0], [0.576, 0.486, 0.769]);
      const lRgb = parseHexToRgb(s.colors[1], [0.733, 0.0, 0.808]);
      const bRgb = parseHexToRgb(s.backgroundColor, [0.98, 0.98, 0.973]);

      const rad = Math.max(0.14, s.size * 0.78);
      const halfT = Math.max(0.02, rad * s.thickness * 0.62);
      const bev = Math.max(0.005, halfT * s.bevel * 1.15);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.uniform2f(u.resolution, canvas.width, canvas.height);
      gl.uniform1f(u.time, simTime);
      gl.uniform2f(u.mouse, pointer.x * s.parallax, pointer.y * s.parallax);
      gl.uniform3f(u.glassColor, gRgb[0], gRgb[1], gRgb[2]);
      gl.uniform3f(u.lightColor, lRgb[0], lRgb[1], lRgb[2]);
      gl.uniform3f(u.bgColor, bRgb[0], bRgb[1], bRgb[2]);
      gl.uniform1f(u.radius, rad);
      gl.uniform1f(u.halfThickness, halfT);
      gl.uniform1f(u.bevel, bev);
      gl.uniform1f(u.ior, s.ior);
      gl.uniform1f(u.dispersion, s.dispersion);
      gl.uniform1f(u.count, Math.min(10, Math.max(1, s.count)));

      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !visible || document.hidden) return;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;

      if (!s.paused && !reduce) simTime += dt * s.speed;
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4);

      render();
      if (!s.paused && !reduce) raf = requestAnimationFrame(tick);
      else last = 0;
    };

    const wake = () => {
      if (!raf && alive && visible && !document.hidden) raf = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!settingsRef.current.interactive || reduce) return;
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointer.ty = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      wake();
    };

    const resizeObs = new ResizeObserver(resize);
    resizeObs.observe(container);
    const interObs = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    interObs.observe(container);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    resize();
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObs.disconnect();
      interObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`glass-coins-container${className ? ` ${className}` : ''}`}
      style={style}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="glass-coins-canvas" />
    </div>
  );
}

export default GlassCoins;
