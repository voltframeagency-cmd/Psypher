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

const MAX_COINS = 10;
const MAX_BUFFER_DIM = 1600;
const CAM_Z = 3.1;
const FOCAL = 1.72;

// Vertex shader projects 1 tight screen-space quad per coin (zero GPU work on empty background pixels!)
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
  // Tight projected half-extent in NDC with safety margin for perspective foreshortening
  float halfH = (${FOCAL.toFixed(2)} * uBoundRadius / max(0.35, dist - uBoundRadius)) * 1.15;
  float halfW = halfH / max(aspect, 0.25);

  vec2 centerNdc = vec2(
    (c.x * ${FOCAL.toFixed(2)} / dist) / max(aspect, 0.25),
    (c.y * ${FOCAL.toFixed(2)} / dist)
  );
  // UV space maps y to [-0.5, 0.5], NDC maps y to [-1, 1] -> multiply by 2.0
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

// Chamfered optical disc SDF in coin-local space (axis = Y)
float sdCoin(vec3 q) {
  float b = min(uBevel, min(uRadius * 0.42, uHalfThickness * 0.92));
  vec2 d = vec2(length(q.xz), abs(q.y)) - vec2(uRadius - b, uHalfThickness - b);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - b;
}

vec3 calcLocalNormal(vec3 q) {
  const float e = 0.0006;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * sdCoin(q + k.xyy * e) +
    k.yyx * sdCoin(q + k.yyx * e) +
    k.yxy * sdCoin(q + k.yxy * e) +
    k.xxx * sdCoin(q + k.xxx * e)
  );
}

// Pure warm-white studio cyclorama with crisp dark-indigo negative-fill cards & magenta rim light
vec3 sampleStudioEnv(vec3 d) {
  vec3 col = uBgColor;

  float topBox = smoothstep(0.55, 0.94, dot(d, normalize(vec3(-0.22, 0.88, 0.35))));
  col = mix(col, vec3(1.0), topBox * 0.65);

  float lavBand = exp(-pow((d.y - 0.14) * 3.0, 2.0));
  col = mix(col, mix(uBgColor, uGlassColor, 0.22), lavBand * 0.40);

  // Crisp studio dark-cobalt negative-fill ribbons (create photorealistic dark glass rim bands)
  float neg1 = exp(-pow((d.y + 0.05) * 22.0, 2.0)) * smoothstep(-0.3, 0.2, abs(d.x));
  float neg2 = exp(-pow((d.x + 0.74) * 15.0, 2.0)) * smoothstep(-0.6, 0.6, d.y);
  float neg3 = exp(-pow((d.y - 0.38) * 24.0, 2.0)) * smoothstep(0.08, 0.72, d.x);
  vec3 deepIndigo = vec3(0.045, 0.0, 0.48);
  vec3 richViolet = mix(uGlassColor * 0.44, vec3(0.22, 0.03, 0.74), 0.68);

  col = mix(col, richViolet, clamp(neg1 * 0.55 + neg2 * 0.48, 0.0, 0.88));
  col = mix(col, deepIndigo, clamp(neg1 * 0.92 + neg3 * 0.65, 0.0, 0.96));

  float magCard = exp(-pow((d.x - 0.76) * 8.5, 2.0)) * exp(-pow((d.y - 0.16) * 4.2, 2.0));
  col = mix(col, mix(uLightColor, vec3(0.56, 0.14, 0.98), 0.42), magCard * 0.82);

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
  for (int i = 0; i < 22; i++) {
    float d = sdCoin(lRo + lRd * t);
    minD = min(minD, d);
    if (d < 0.0014) {
      hit = true;
      break;
    }
    t += d;
    if (t > tExit) break;
  }

  float pxSize = 2.4 / max(uResolution.y, 1.0);
  if (!hit) {
    // 1px soft antialiased fringe outside coin edge, discard everything else immediately
    if (minD > pxSize * 1.4) discard;
    float halo = 1.0 - smoothstep(0.0, pxSize * 1.4, minD);
    outColor = vec4(uGlassColor * 0.65, halo * 0.24);
    return;
  }

  mat3 l2w = transpose(w2l);
  vec3 qHit = lRo + lRd * t;
  vec3 lN = calcLocalNormal(qHit);
  vec3 wN = normalize(l2w * lN);
  vec3 v = -rd;
  float ndv = clamp(dot(wN, v), 0.0, 1.0);

  // Beer-Lambert lavender crystal absorption (clear flat face, deep amethyst bevel wall)
  vec3 glassTint = clamp(mix(uGlassColor, vec3(0.58, 0.40, 0.92), 0.32), 0.10, 0.98);
  vec3 absorbCoeff = (vec3(1.0) - glassTint) * 3.5;

  float etaEnter = 1.0 / max(uIor, 1.05);
  vec3 rDir = refract(lRd, lN, etaEnter);
  vec3 refracted;

  if (dot(rDir, rDir) < 0.0001) {
    refracted = sampleStudioEnv(reflect(rd, wN));
  } else {
    rDir = normalize(rDir);
    vec3 q = qHit - lN * 0.003;
    float opticalDist = 0.0;
    for (int k = 0; k < 14; k++) {
      float dIn = -sdCoin(q);
      if (dIn < 0.002 && k > 0) break;
      float stepD = clamp(dIn, 0.005, 0.09);
      q += rDir * stepD;
      opticalDist += stepD;
    }

    vec3 nExit = -calcLocalNormal(q);
    vec3 outRay = refract(rDir, nExit, uIor);
    float disp = uDispersion * 0.045;

    vec3 light;
    if (dot(outRay, outRay) < 0.0001) {
      // Total Internal Reflection (TIR) bounce inside chamfered rim
      vec3 tirDir = normalize(reflect(rDir, nExit));
      vec3 q2 = q + tirDir * 0.004;
      for (int j = 0; j < 7; j++) {
        float dIn2 = -sdCoin(q2);
        if (dIn2 < 0.0025 && j > 0) break;
        float stepD = clamp(dIn2, 0.007, 0.11);
        q2 += tirDir * stepD;
        opticalDist += stepD;
      }
      vec3 nExit2 = -calcLocalNormal(q2);
      vec3 out2 = refract(tirDir, nExit2, uIor);
      vec3 baseDir = dot(out2, out2) < 0.0001 ? reflect(tirDir, nExit2) : out2;
      vec3 wG = normalize(l2w * baseDir);
      vec3 wR = normalize(l2w * (baseDir + nExit2 * disp * 1.4));
      vec3 wB = normalize(l2w * (baseDir - nExit2 * disp * 1.4));
      light = vec3(sampleStudioEnv(wR).r, sampleStudioEnv(wG).g, sampleStudioEnv(wB).b);
      light *= mix(vec3(0.36, 0.18, 0.90), vec3(1.0), 0.34);
    } else {
      vec3 nOut = normalize(outRay);
      vec3 wG = normalize(l2w * nOut);
      vec3 wR = normalize(l2w * (nOut - nExit * disp * 1.6));
      vec3 wB = normalize(l2w * (nOut + nExit * disp * 1.6));
      vec3 envSample = vec3(sampleStudioEnv(wR).r, sampleStudioEnv(wG).g, sampleStudioEnv(wB).b);
      float bend = smoothstep(0.03, 0.44, 1.0 - abs(dot(nOut, lRd)));
      light = mix(uBgColor, envSample, bend);
    }

    refracted = light * exp(-absorbCoeff * opticalDist);
  }

  float fresnel = schlickFresnel(ndv, uIor);
  vec3 reflected = sampleStudioEnv(reflect(rd, wN));
  vec3 col = mix(refracted, reflected, clamp(fresnel * 1.15, 0.035, 0.93));

  // Crisp inner bevel optical ring + white highlight separating crystal face from chamfer wall
  float radial = length(qHit.xz);
  float innerBevelPos = uRadius - uBevel * 1.16;
  float innerRing = exp(-pow((radial - innerBevelPos) / max(uBevel * 0.11, 0.003), 2.0));
  float outerRim = smoothstep(uRadius - uBevel * 1.55, uRadius - uBevel * 0.12, radial);

  float innerHighlight = exp(-pow((radial - (innerBevelPos - 0.008)) / 0.0045, 2.0)) * smoothstep(0.2, 0.75, abs(lN.y));
  col = mix(col, vec3(1.0), innerHighlight * 0.48);

  vec3 edgeIndigo = vec3(0.04, 0.0, 0.46);
  col = mix(col, edgeIndigo, innerRing * 0.42 * smoothstep(0.08, 0.55, abs(lN.y)));

  // Razor-sharp dark cobalt TIR core stripe around the thick side wall
  float sideWall = 1.0 - smoothstep(0.18, 0.55, abs(lN.y));
  float tirCore = exp(-pow(qHit.y / max(uHalfThickness * 0.20, 0.0035), 2.0)) * sideWall;
  float tirSub = exp(-pow((abs(qHit.y) - uHalfThickness * 0.54) / max(uHalfThickness * 0.12, 0.0028), 2.0)) * sideWall;
  col = mix(col, edgeIndigo, tirCore * 0.90);
  col = mix(col, mix(uGlassColor * 0.34, edgeIndigo, 0.65), tirSub * 0.54);

  // Luminous magenta/violet grazing bevel refraction
  col += uLightColor * outerRim * pow(1.0 - ndv, 2.3) * 0.34;

  // Crisp pure-white studio softbox specular glints
  vec3 l1 = normalize(vec3(-0.38, 0.82, 0.56));
  vec3 l2 = normalize(vec3(0.75, 0.32, 0.58));
  float spec1 = pow(max(dot(reflect(-l1, wN), v), 0.0), 120.0);
  float spec2 = pow(max(dot(reflect(-l2, wN), v), 0.0), 56.0);
  col += vec3(1.0) * spec1 * 1.05;
  col += mix(uLightColor, vec3(1.0), 0.70) * spec2 * 0.48;

  // Crisp dark-violet outer silhouette definition + smooth alpha edge feather
  float sil = pow(1.0 - ndv, 4.2) * outerRim;
  col = mix(col, mix(uGlassColor * 0.40, edgeIndigo, 0.70), sil * 0.78);
  float edgeAA = smoothstep(0.0, 0.09, ndv);

  outColor = vec4(clamp(col, 0.0, 1.0), mix(0.72, 1.0, edgeAA));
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

// Column-major 3x3 world-to-local rotation matrix M = Ry(-yaw) * Rx(-pitch) * Rz(-roll)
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
      powerPreference: 'high-performance',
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

    // Unit quad [-1, 1]^2 (2 triangles, 6 vertices) instanced per coin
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
    let simTime = 1.25;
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
        const y =
          0.86 + (-0.82 - 0.86) * phase + Math.sin(phase * Math.PI) * 0.06 + my * 0.06 * (1 - z * 0.4);

        coinPosArr[i * 3 + 0] = x;
        coinPosArr[i * 3 + 1] = y;
        coinPosArr[i * 3 + 2] = z;

        const yaw = 0.72 * Math.sin(phase * Math.PI * 2.1 + i * 0.45) + 0.25 * Math.sin(simTime * 0.4 + i);
        const pitch =
          0.65 +
          0.68 * Math.sin(phase * Math.PI * 1.9 + 0.8 + i * 0.65) +
          0.15 * Math.cos(simTime * 0.35 + i * 0.7);
        const roll = 0.34 + 0.24 * Math.cos(phase * Math.PI * 1.6 + i * 0.5);

        writeWorldToLocalMat3(coinRotArr, i * 9, pitch, yaw, roll);
        sortScratch[i] = i;
      }

      // Painter's back-to-front order (smallest Z first -> nearest Z last)
      sortScratch.sort((a, b) => coinPosArr[a * 3 + 2] - coinPosArr[b * 3 + 2]);
      for (let i = 0; i < coinCount; i++) drawOrderArr[i] = sortScratch[i];

      const rad = Math.max(0.13, s.size * 0.58);
      const halfT = Math.max(0.02, rad * s.thickness * 0.74);
      const bev = Math.max(0.0055, halfT * s.bevel * 1.25);
      const boundR = Math.hypot(rad, halfT) + 0.015;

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

      // Draw ONLY 10 tight coin quads (~18% of screen pixels instead of 100%!)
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
