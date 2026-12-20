'use client';

import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import { probeWebGL2Support } from '@/lib/webgl/capabilities';
import { GlassCoinsFallback } from '@/components/ui/WebGLStaticFallbacks';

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

const MAX_COINS = 10;
const MAX_BUFFER_DIM = 1600;
const CAM_Z = 3.1;
const FOCAL = 1.72;

// Vertex shader projects 1 tight screen-space quad per coin (zero GPU work on empty background pixels)
const VERTEX = `#version 300 es
in vec2 aQuad;
uniform vec2 uResolution;
uniform vec3 uCoinPos[${MAX_COINS}];
uniform float uBoundRadius;
uniform int uDrawOrder[${MAX_COINS}];

flat out int vCoinId;

void main() {
  int id = uDrawOrder[gl_InstanceID];
  vCoinId = id;
  vec3 c = uCoinPos[id];
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float dist = max(0.4, ${CAM_Z.toFixed(2)} - c.z);
  float halfH = (${FOCAL.toFixed(2)} * uBoundRadius / max(0.35, dist - uBoundRadius)) * 1.18;
  float halfW = halfH / max(aspect, 0.25);

  vec2 centerNdc = vec2(
    (c.x * ${FOCAL.toFixed(2)} / dist) / max(aspect, 0.25),
    (c.y * ${FOCAL.toFixed(2)} / dist)
  );
  vec2 posNdc = centerNdc * 2.0 + aQuad * vec2(halfW, halfH) * 2.0;
  gl_Position = vec4(posNdc, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;

flat in int vCoinId;
out vec4 outColor;

uniform vec2 uResolution;
uniform vec3 uGlassColor;
uniform vec3 uLightColor;
uniform vec3 uBgColor;
uniform float uRadius;
uniform float uHalfThickness;
uniform float uBevel;
uniform float uIor;
uniform float uDispersion;
uniform float uBoundRadius;
uniform vec3 uCoinPos[${MAX_COINS}];
uniform mat3 uCoinRot[${MAX_COINS}];

// Chamfered optical medallion SDF in coin-local space (axis = Y)
float sdCoin(vec3 q) {
  float b = min(uBevel, min(uRadius * 0.42, uHalfThickness * 0.90));
  vec2 d = vec2(length(q.xz), abs(q.y)) - vec2(uRadius - b, uHalfThickness - b);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - b;
}

vec3 calcLocalNormal(vec3 q) {
  const float e = 0.00055;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * sdCoin(q + k.xyy * e) +
    k.yyx * sdCoin(q + k.yyx * e) +
    k.yxy * sdCoin(q + k.yxy * e) +
    k.xxx * sdCoin(q + k.xxx * e)
  );
}

// Studio cyclorama: airy #fafaf8 sweep + pure-white softboxes + directional sapphire negative-fill cards
// Produces angle-dependent glossy quartz arcs (bright lit arcs vs razor-sharp deep cobalt reflections)
vec3 sampleStudioEnv(vec3 d) {
  vec3 col = mix(uBgColor, vec3(1.0), 0.35);

  // Broad pure-white overhead softbox strip
  float softboxTop = smoothstep(0.45, 0.88, dot(d, normalize(vec3(-0.25, 0.88, 0.38))));
  col = mix(col, vec3(1.0), softboxTop * 0.88);

  // Secondary side fill card (pure airy white-lavender)
  float softboxSide = smoothstep(0.55, 0.95, dot(d, normalize(vec3(0.65, 0.55, 0.42))));
  col = mix(col, vec3(1.0, 0.985, 1.0), softboxSide * 0.72);

  // Soft translucent lavender ambient sweep
  float lavSweep = exp(-pow((d.y - 0.08) * 3.4, 2.0));
  col = mix(col, mix(uBgColor, uGlassColor, 0.28), lavSweep * 0.52);

  // Sharp directional studio negative-fill cards (deep sapphire/indigo ribbons that refract through bevels)
  float rib1 = exp(-pow((d.y + 0.06 - d.x * 0.12) * 24.0, 2.0)) * smoothstep(-0.15, 0.42, abs(d.x));
  float rib2 = exp(-pow((d.x + 0.68) * 18.0, 2.0)) * smoothstep(-0.45, 0.55, d.y);
  float rib3 = exp(-pow((d.y - 0.34 + d.x * 0.18) * 28.0, 2.0)) * smoothstep(0.05, 0.68, d.x);

  vec3 deepSapphire = vec3(0.035, 0.0, 0.46);
  vec3 royalViolet = mix(uGlassColor * 0.48, vec3(0.24, 0.03, 0.78), 0.72);
  col = mix(col, royalViolet, clamp(rib1 * 0.62 + rib2 * 0.52, 0.0, 0.90));
  col = mix(col, deepSapphire, clamp(rib1 * 0.95 + rib3 * 0.70, 0.0, 0.98));

  // Luminous violet-magenta rim light accent strip
  float magStrip = exp(-pow((d.x - 0.78) * 10.0, 2.0)) * exp(-pow((d.y - 0.14) * 4.5, 2.0));
  col = mix(col, mix(uLightColor, vec3(0.58, 0.16, 0.98), 0.38), magStrip * 0.85);

  return col;
}

float schlickFresnel(float cosTheta, float ior) {
  float r0 = (1.0 - ior) / (1.0 + ior);
  r0 = r0 * r0;
  return r0 + (1.0 - r0) * pow(1.0 - clamp(cosTheta, 0.0, 1.0), 5.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
  vec3 ro = vec3(0.0, 0.0, ${CAM_Z.toFixed(2)});
  vec3 rd = normalize(vec3(uv, -${FOCAL.toFixed(2)}));

  vec3 center = uCoinPos[vCoinId];
  vec3 oc = ro - center;
  float b = dot(oc, rd);
  float c = dot(oc, oc) - uBoundRadius * uBoundRadius;
  float h = b * b - c;
  if (h < 0.0) discard;

  float sq = sqrt(h);
  float tEnter = max(0.0, -b - sq);
  float tExit = -b + sq;
  if (tExit <= 0.0) discard;

  mat3 w2l = uCoinRot[vCoinId];
  vec3 lRo = w2l * oc;
  vec3 lRd = w2l * rd;

  float t = tEnter;
  float minD = 10.0;
  bool hit = false;
  for (int i = 0; i < 20; i++) {
    float d = sdCoin(lRo + lRd * t);
    minD = min(minD, d);
    if (d < 0.0014) {
      hit = true;
      break;
    }
    t += d;
    if (t > tExit) break;
  }

  float pxSize = 2.2 / max(uResolution.y, 1.0);
  if (!hit) {
    if (minD > pxSize * 1.25) discard;
    float halo = 1.0 - smoothstep(0.0, pxSize * 1.25, minD);
    outColor = vec4(mix(uGlassColor, vec3(0.28, 0.14, 0.72), 0.35), halo * 0.22);
    return;
  }

  mat3 l2w = transpose(w2l);
  vec3 qHit = lRo + lRd * t;
  vec3 lN = calcLocalNormal(qHit);
  vec3 wN = normalize(l2w * lN);
  vec3 v = -rd;
  float ndv = clamp(dot(wN, v), 0.0, 1.0);

  // Subtle physical absorption: flat crystal face stays ~95% airy warm white,
  // while long tangential paths through the thick bevel wall deepen to luminous lavender-indigo
  vec3 glassTint = clamp(mix(uGlassColor, vec3(0.68, 0.56, 0.94), 0.45), 0.18, 0.98);
  vec3 absorbCoeff = (vec3(1.0) - glassTint) * 3.8;

  float etaEnter = 1.0 / max(uIor, 1.05);
  vec3 rDir = refract(lRd, lN, etaEnter);
  vec3 refracted;
  float tirStrength = 0.0;

  if (dot(rDir, rDir) < 0.0001) {
    refracted = sampleStudioEnv(reflect(rd, wN));
  } else {
    rDir = normalize(rDir);
    vec3 q = qHit - lN * 0.003;
    float opticalDist = 0.0;
    for (int k = 0; k < 12; k++) {
      float dIn = -sdCoin(q);
      if (dIn < 0.0022 && k > 0) break;
      float stepD = clamp(dIn, 0.006, 0.095);
      q += rDir * stepD;
      opticalDist += stepD;
    }

    vec3 nExit = -calcLocalNormal(q);
    vec3 outRay = refract(rDir, nExit, uIor);
    float disp = uDispersion * 0.052;

    vec3 light;
    if (dot(outRay, outRay) < 0.0001) {
      // True Total Internal Reflection (TIR) inside the chamfered rim wall
      tirStrength = 1.0;
      vec3 tirDir = normalize(reflect(rDir, nExit));
      vec3 q2 = q + tirDir * 0.005;
      for (int j = 0; j < 5; j++) {
        float dIn2 = -sdCoin(q2);
        if (dIn2 < 0.0028 && j > 0) break;
        float stepD = clamp(dIn2, 0.008, 0.12);
        q2 += tirDir * stepD;
        opticalDist += stepD;
      }
      vec3 nExit2 = -calcLocalNormal(q2);
      vec3 out2 = refract(tirDir, nExit2, uIor);
      vec3 baseDir = dot(out2, out2) < 0.0001 ? reflect(tirDir, nExit2) : out2;
      vec3 wG = normalize(l2w * baseDir);
      vec3 wR = normalize(l2w * (baseDir + nExit2 * disp * 1.45));
      vec3 wB = normalize(l2w * (baseDir - nExit2 * disp * 1.45));
      light = vec3(sampleStudioEnv(wR).r, sampleStudioEnv(wG).g, sampleStudioEnv(wB).b);
      // Natural cobalt/amethyst darkening only where TIR actually bends across the rim
      float exitAngle = smoothstep(0.15, 0.85, 1.0 - abs(dot(tirDir, nExit2)));
      light *= mix(vec3(0.72, 0.58, 0.98), vec3(0.16, 0.04, 0.68), exitAngle);
    } else {
      vec3 nOut = normalize(outRay);
      vec3 wG = normalize(l2w * nOut);
      vec3 wR = normalize(l2w * (nOut - nExit * disp * 1.7));
      vec3 wB = normalize(l2w * (nOut + nExit * disp * 1.7));
      vec3 envSample = vec3(sampleStudioEnv(wR).r, sampleStudioEnv(wG).g, sampleStudioEnv(wB).b);
      // Axial rays stay crystal-clear warm white (#fafaf8); refracted rim rays catch studio color
      float bend = smoothstep(0.025, 0.42, 1.0 - abs(dot(nOut, lRd)));
      light = mix(uBgColor, envSample, bend);
    }

    // Back-face optical crescent visible through the clear front face
    float faceFlat = smoothstep(0.65, 0.96, abs(lN.y));
    float exitRadial = length(q.xz) / max(uRadius, 0.001);
    float backRimHint = smoothstep(0.76, 0.98, exitRadial) * faceFlat;
    light = mix(light, mix(uGlassColor, vec3(0.24, 0.08, 0.72), 0.35), backRimHint * 0.28);

    refracted = light * exp(-absorbCoeff * opticalDist);
  }

  // Physical Fresnel reflection blending studio cyclorama onto crystal surface
  float fresnel = schlickFresnel(ndv, uIor);
  vec3 reflected = sampleStudioEnv(reflect(rd, wN));
  vec3 col = mix(refracted, reflected, clamp(fresnel * 1.25, 0.03, 0.96));

  // Angle-dependent bevel & shoulder definition (NO uniform plastic outline!)
  float radial = length(qHit.xz);
  float isRim = smoothstep(uRadius - uBevel * 1.65, uRadius - uBevel * 0.15, radial);
  float isSide = 1.0 - smoothstep(0.22, 0.65, abs(lN.y));

  // Crisp inner bevel seam where flat crystal face drops into chamfered rim
  float innerSeamPos = uRadius - uBevel * 1.18;
  float seamMask = exp(-pow((radial - innerSeamPos) / max(uBevel * 0.12, 0.003), 2.0)) * smoothstep(0.15, 0.65, abs(lN.y));
  float seamLight = smoothstep(-0.35, 0.55, dot(wN, normalize(vec3(-0.3, 0.85, 0.45))));
  vec3 deepIndigo = vec3(0.05, 0.0, 0.48);
  col = mix(col, mix(deepIndigo, uGlassColor, seamLight * 0.55), seamMask * 0.38);

  // Sharp pure-white shoulder highlight right inside the lit bevel arc
  float innerGlint = exp(-pow((radial - (innerSeamPos - 0.007)) / 0.004, 2.0)) * smoothstep(0.25, 0.8, abs(lN.y)) * seamLight;
  col = mix(col, vec3(1.0), innerGlint * 0.62);

  // Directional dark-cobalt TIR arc along the side wall (breaks optically across light vs dark angles)
  float sideLitBias = dot(wN, normalize(vec3(0.2, 0.72, 0.65)));
  float darkArc = smoothstep(0.35, -0.35, sideLitBias) * isSide * (0.45 + 0.55 * tirStrength);
  float razorCore = exp(-pow(qHit.y / max(uHalfThickness * 0.24, 0.004), 2.0)) * darkArc;
  col = mix(col, deepIndigo, razorCore * 0.85);

  // Subtle magenta chromatic dispersion catch on grazing bevel edges
  float magAngle = smoothstep(0.15, 0.85, dot(wN, normalize(vec3(0.82, 0.25, 0.5))));
  col += uLightColor * isRim * pow(1.0 - ndv, 2.5) * (0.12 + 0.34 * magAngle);

  // Glossy wet-quartz studio softbox specular crescents
  vec3 l1 = normalize(vec3(-0.42, 0.84, 0.52));
  vec3 l2 = normalize(vec3(0.76, 0.38, 0.54));
  float spec1 = pow(max(dot(reflect(-l1, wN), v), 0.0), 140.0);
  float spec2 = pow(max(dot(reflect(-l2, wN), v), 0.0), 64.0);
  float broadSheen = pow(max(dot(reflect(-l1, wN), v), 0.0), 18.0) * isRim;
  col += vec3(1.0) * (spec1 * 1.15 + broadSheen * 0.24);
  col += mix(uLightColor, vec3(1.0), 0.72) * spec2 * 0.52;

  // Gentle anti-aliased edge transition (strongest only on dark-card side arcs)
  float edgeContrast = mix(0.28, 0.72, darkArc);
  col = mix(col, mix(uGlassColor * 0.62, deepIndigo, 0.55), pow(1.0 - ndv, 4.8) * isRim * edgeContrast);
  float edgeAA = smoothstep(0.0, 0.08, ndv);

  outColor = vec4(clamp(col, 0.0, 1.0), mix(0.70, 1.0, edgeAA));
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

function writeWorldToLocalMat3(
  out: Float32Array,
  offset: number,
  pitch: number,
  yaw: number,
  roll: number
): void {
  const cy = Math.cos(-yaw);
  const sy = Math.sin(-yaw);
  const cx = Math.cos(-pitch);
  const sx = Math.sin(-pitch);
  const cz = Math.cos(-roll);
  const sz = Math.sin(-roll);

  out[offset + 0] = cy * cz + sy * sx * sz;
  out[offset + 1] = cx * sz;
  out[offset + 2] = -sy * cz + cy * sx * sz;

  out[offset + 3] = -cy * sz + sy * sx * cz;
  out[offset + 4] = cx * cz;
  out[offset + 5] = sy * sz + cy * sx * cz;

  out[offset + 6] = sy * cx;
  out[offset + 7] = -sx;
  out[offset + 8] = cy * cx;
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
  const [webglState, setWebglState] = useState<'initializing' | 'active' | 'fallback'>('initializing');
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
    let effectDisposed = false;
    const setSafeState = (next: 'initializing' | 'active' | 'fallback'): void => {
      if (effectDisposed) return;
      queueMicrotask(() => {
        if (!effectDisposed) setWebglState(next);
      });
    };

    if (!container || !canvas) return undefined;

    const probe = probeWebGL2Support();
    if (!probe.supported) {
      console.warn(`[GlassCoins] WebGL2 unavailable (${probe.reason}); using static fallback.`);
      setSafeState('fallback');
      return undefined;
    }

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      console.warn('[GlassCoins] WebGL2 context threw:', err);
      setSafeState('fallback');
      return undefined;
    }
    if (!gl) {
      setSafeState('fallback');
      return undefined;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      setSafeState('fallback');
      return undefined;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setSafeState('fallback');
      return undefined;
    }

    const vao = gl.createVertexArray();
    const buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const locQuad = gl.getAttribLocation(program, 'aQuad');
    gl.enableVertexAttribArray(locQuad);
    gl.vertexAttribPointer(locQuad, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const u = {
      resolution: gl.getUniformLocation(program, 'uResolution'),
      glassColor: gl.getUniformLocation(program, 'uGlassColor'),
      lightColor: gl.getUniformLocation(program, 'uLightColor'),
      bgColor: gl.getUniformLocation(program, 'uBgColor'),
      radius: gl.getUniformLocation(program, 'uRadius'),
      halfThickness: gl.getUniformLocation(program, 'uHalfThickness'),
      bevel: gl.getUniformLocation(program, 'uBevel'),
      ior: gl.getUniformLocation(program, 'uIor'),
      dispersion: gl.getUniformLocation(program, 'uDispersion'),
      boundRadius: gl.getUniformLocation(program, 'uBoundRadius'),
      coinPos: gl.getUniformLocation(program, 'uCoinPos'),
      coinRot: gl.getUniformLocation(program, 'uCoinRot'),
      drawOrder: gl.getUniformLocation(program, 'uDrawOrder'),
    };

    const coinPosArr = new Float32Array(MAX_COINS * 3);
    const coinRotArr = new Float32Array(MAX_COINS * 9);
    const drawOrderArr = new Int32Array(MAX_COINS);
    const sortScratch: number[] = [];

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let alive = true;
    let visible = true;
    let raf = 0;
    let last = 0;
    let simTime = 1.65;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const rawDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const longest = Math.max(w, h) * rawDpr;
      const dpr = longest > MAX_BUFFER_DIM ? (rawDpr * MAX_BUFFER_DIM) / longest : rawDpr;
      const targetW = Math.max(1, Math.round(w * dpr));
      const targetH = Math.max(1, Math.round(h * dpr));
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

      const coinCount = Math.min(MAX_COINS, Math.max(1, Math.round(s.count)));
      const aspect = canvas.width / Math.max(canvas.height, 1);
      const spanX = Math.max(aspect * 3.05, 4.25);
      const mx = pointer.x * s.parallax;
      const my = pointer.y * s.parallax;

      sortScratch.length = coinCount;
      for (let i = 0; i < coinCount; i++) {
        const rawPhase = i / coinCount + simTime * 0.036;
        const phase = rawPhase - Math.floor(rawPhase);
        const z = Math.sin(phase * Math.PI * 2 + i * 0.95) * 0.14;
        const x = -spanX * 0.54 + spanX * 1.08 * phase + mx * 0.08 * (1 - z * 0.4);
        // Slightly lower diagonal sweep clears the top-left Psypher logo cleanly
        const y =
          0.68 + (-0.78 - 0.68) * phase + Math.sin(phase * Math.PI) * 0.07 + my * 0.06 * (1 - z * 0.4);

        coinPosArr[i * 3 + 0] = x;
        coinPosArr[i * 3 + 1] = y;
        coinPosArr[i * 3 + 2] = z;

        // Keep medallions gracefully tilted (30–75 deg) showing both crystal face & thick bevel wall
        const yaw = 0.62 * Math.sin(phase * Math.PI * 1.9 + i * 0.5) + 0.22 * Math.sin(simTime * 0.38 + i);
        const pitch =
          0.78 +
          0.44 * Math.sin(phase * Math.PI * 1.8 + 0.7 + i * 0.62) +
          0.12 * Math.cos(simTime * 0.34 + i * 0.7);
        const roll = 0.34 + 0.22 * Math.cos(phase * Math.PI * 1.5 + i * 0.5);

        writeWorldToLocalMat3(coinRotArr, i * 9, pitch, yaw, roll);
        sortScratch[i] = i;
      }

      sortScratch.sort((a, b) => coinPosArr[a * 3 + 2] - coinPosArr[b * 3 + 2]);
      for (let i = 0; i < coinCount; i++) drawOrderArr[i] = sortScratch[i];

      // Chunkier sculptural optical medallion proportions matching React Bits preview
      const rad = Math.max(0.14, s.size * 0.62);
      const halfT = Math.max(0.025, rad * s.thickness * 0.92);
      const bev = Math.max(0.0065, halfT * s.bevel * 1.45);
      const boundR = Math.hypot(rad, halfT) + 0.02;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(bRgb[0], bRgb[1], bRgb[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.uniform2f(u.resolution, canvas.width, canvas.height);
      gl.uniform3f(u.glassColor, gRgb[0], gRgb[1], gRgb[2]);
      gl.uniform3f(u.lightColor, lRgb[0], lRgb[1], lRgb[2]);
      gl.uniform3f(u.bgColor, bRgb[0], bRgb[1], bRgb[2]);
      gl.uniform1f(u.radius, rad);
      gl.uniform1f(u.halfThickness, halfT);
      gl.uniform1f(u.bevel, bev);
      gl.uniform1f(u.ior, s.ior);
      gl.uniform1f(u.dispersion, s.dispersion);
      gl.uniform1f(u.boundRadius, boundR);
      gl.uniform3fv(u.coinPos, coinPosArr);
      gl.uniformMatrix3fv(u.coinRot, false, coinRotArr);
      gl.uniform1iv(u.drawOrder, drawOrderArr);

      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, coinCount);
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

    const onContextLost = (e: Event) => {
      e.preventDefault();
      alive = false;
      cancelAnimationFrame(raf);
      raf = 0;
      setSafeState('fallback');
    };

    canvas.addEventListener('webglcontextlost', onContextLost);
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

    try {
      resize();
      wake();
      setSafeState('active');
    } catch (err) {
      console.warn('[GlassCoins] Initial render threw:', err);
      alive = false;
      cancelAnimationFrame(raf);
      setSafeState('fallback');
    }

    return () => {
      effectDisposed = true;
      alive = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      resizeObs.disconnect();
      interObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      try {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore cleanup errors.
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-webgl-component="glass-coins"
      data-webgl-state={webglState}
      className={`glass-coins-container${className ? ` ${className}` : ''}`}
      style={style}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="glass-coins-canvas"
        style={webglState === 'fallback' ? { display: 'none' } : undefined}
      />
      {webglState === 'fallback' ? <GlassCoinsFallback /> : null}
    </div>
  );
}

export default GlassCoins;
