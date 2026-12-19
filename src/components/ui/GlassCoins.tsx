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

// Crisp chamfered optical disc SDF (local Y is coin axis)
float sdCoin(vec3 p, float r, float h, float bevel) {
  float b = min(bevel, min(r * 0.42, h * 0.92));
  // Subtle rounded chamfer profile blending flat disc & beveled side wall
  vec2 q = vec2(length(p.xz), abs(p.y));
  vec2 d = q - vec2(r - b, h - b);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - b;
}

// Compute coin i's world center and rotation angles for seamless diagonal stream
void getCoinPose(int i, float aspect, out vec3 center, out vec3 angles) {
  float fi = float(i);
  float count = max(uCount, 1.0);
  // 10 evenly spaced coins flowing seamlessly top-left -> bottom-right with generous breathing room
  float phase = fract(fi / count + uTime * 0.036);
  float spanX = max(aspect * 3.05, 4.25);
  float x = mix(-spanX * 0.54, spanX * 0.54, phase);
  float y = mix(0.86, -0.82, phase) + sin(phase * PI) * 0.06;
  float z = sin(phase * PI * 2.0 + fi * 0.95) * 0.14;

  // Subtle depth-weighted mouse parallax
  x += uMouse.x * 0.08 * (1.0 - z * 0.4);
  y += uMouse.y * 0.06 * (1.0 - z * 0.4);

  center = vec3(x, y, z);

  // Staggered stream rotation: glides naturally from face-on -> 45 deg -> edge-on -> flat tilt
  float yaw = 0.72 * sin(phase * PI * 2.1 + fi * 0.45) + 0.25 * sin(uTime * 0.4 + fi);
  float pitch = 0.65 + 0.68 * sin(phase * PI * 1.9 + 0.8 + fi * 0.65) + 0.15 * cos(uTime * 0.35 + fi * 0.7);
  float roll = 0.34 + 0.24 * cos(phase * PI * 1.6 + fi * 0.5);

  angles = vec3(pitch, yaw, roll);
}

vec3 worldToLocal(vec3 p, vec3 center, vec3 angles) {
  vec3 q = p - center;
  q.xy = rot2(-angles.z) * q.xy;
  q.yz = rot2(-angles.x) * q.yz;
  q.xz = rot2(-angles.y) * q.xz;
  return q;
}

vec3 dirWorldToLocal(vec3 d, vec3 angles) {
  vec3 q = d;
  q.xy = rot2(-angles.z) * q.xy;
  q.yz = rot2(-angles.x) * q.yz;
  q.xz = rot2(-angles.y) * q.xz;
  return q;
}

vec3 dirLocalToWorld(vec3 d, vec3 angles) {
  vec3 q = d;
  q.xz = rot2(angles.y) * q.xz;
  q.yz = rot2(angles.x) * q.yz;
  q.xy = rot2(angles.z) * q.xy;
  return q;
}

vec3 calcLocalNormal(vec3 q) {
  const float e = 0.00055;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * sdCoin(q + k.xyy * e, uRadius, uHalfThickness, uBevel) +
    k.yyx * sdCoin(q + k.yyx * e, uRadius, uHalfThickness, uBevel) +
    k.yxy * sdCoin(q + k.yxy * e, uRadius, uHalfThickness, uBevel) +
    k.xxx * sdCoin(q + k.xxx * e, uRadius, uHalfThickness, uBevel)
  );
}

// Fast bounding-sphere check before evaluating exact coin SDF
float mapScene(vec3 p, float aspect, out int hitId, out vec3 hitCenter, out vec3 hitAngles) {
  float dMin = 100.0;
  float boundR = uRadius * 1.42;
  hitId = -1;
  hitCenter = vec3(0.0);
  hitAngles = vec3(0.0);
  for (int i = 0; i < MAX_COINS; i++) {
    if (float(i) >= uCount) break;
    vec3 c, a;
    getCoinPose(i, aspect, c, a);
    float dBound = length(p - c) - boundR;
    if (dBound > dMin) continue;
    vec3 q = worldToLocal(p, c, a);
    float d = sdCoin(q, uRadius, uHalfThickness, uBevel);
    if (d < dMin) {
      dMin = d;
      hitId = i;
      hitCenter = c;
      hitAngles = a;
    }
  }
  return dMin;
}

// Clean white studio cyclorama with crisp dark-indigo negative-fill cards & magenta rim lights
// This produces real optical-glass edge contrast identical to studio crystal photography
vec3 sampleStudioEnv(vec3 d) {
  // Pure warm white studio sweep base
  vec3 col = uBgColor;

  // Soft overhead white softbox boost
  float topBox = smoothstep(0.55, 0.92, dot(d, normalize(vec3(-0.22, 0.88, 0.35))));
  col = mix(col, vec3(1.0), topBox * 0.55);

  // Subtle pale lavender ambient bounce across mid-angles
  float lavBand = exp(-pow((d.y - 0.12) * 3.2, 2.0));
  col = mix(col, mix(uBgColor, uGlassColor, 0.24), lavBand * 0.45);

  // Razor-sharp DEEP COBALT / INDIGO negative-fill ribbons (create dark crystal rim lines!)
  float neg1 = exp(-pow((d.y + 0.06) * 20.0, 2.0)) * smoothstep(-0.35, 0.25, abs(d.x));
  float neg2 = exp(-pow((d.x + 0.72) * 14.0, 2.0)) * smoothstep(-0.6, 0.6, d.y);
  float neg3 = exp(-pow((d.y - 0.36) * 24.0, 2.0)) * smoothstep(0.1, 0.7, d.x);
  vec3 deepIndigo = vec3(0.055, 0.0, 0.48);
  vec3 richViolet = mix(uGlassColor * 0.48, vec3(0.24, 0.04, 0.72), 0.65);

  col = mix(col, richViolet, clamp(neg1 * 0.55 + neg2 * 0.45, 0.0, 0.85));
  col = mix(col, deepIndigo, clamp(neg1 * 0.88 + neg3 * 0.62, 0.0, 0.96));

  // Luminous violet-magenta rim light strip (catches chamfered bevels)
  float magCard = exp(-pow((d.x - 0.78) * 9.0, 2.0)) * exp(-pow((d.y - 0.18) * 4.5, 2.0));
  col = mix(col, mix(uLightColor, vec3(0.55, 0.15, 0.98), 0.45), magCard * 0.78);

  return col;
}

// Physical Schlick Fresnel (air n1=1.0, glass n2=uIor)
float schlickFresnel(float cosTheta, float ior) {
  float r0 = (1.0 - ior) / (1.0 + ior);
  r0 = r0 * r0;
  return r0 + (1.0 - r0) * pow(1.0 - clamp(cosTheta, 0.0, 1.0), 5.0);
}

// Single-march physical optical glass shader with analytical chromatic dispersion & TIR bounce
// Runs ~12x faster than 3-channel 2x2 RGSS while preserving crystal-clear faces and crisp dual-band indigo rims
vec3 traceGlassOptical(vec3 qHit, vec3 lRd, vec3 lN, float ior, float disp, vec3 angles, vec3 absorbCoeff) {
  float etaEnter = 1.0 / max(ior, 1.05);
  vec3 rDir = refract(lRd, lN, etaEnter);
  if (dot(rDir, rDir) < 0.0001) {
    return sampleStudioEnv(dirLocalToWorld(reflect(lRd, lN), angles));
  }
  rDir = normalize(rDir);

  // March inside solid glass disc until exiting opposite wall
  vec3 q = qHit - lN * 0.003;
  float opticalDist = 0.0;
  for (int k = 0; k < 18; k++) {
    float dIn = -sdCoin(q, uRadius, uHalfThickness, uBevel);
    if (dIn < 0.0018 && k > 0) break;
    float stepD = clamp(dIn, 0.0045, 0.075);
    q += rDir * stepD;
    opticalDist += stepD;
  }

  vec3 nExit = -calcLocalNormal(q);
  vec3 outRay = refract(rDir, nExit, ior);

  vec3 refractedLight;
  if (dot(outRay, outRay) < 0.0001) {
    // True Total Internal Reflection (TIR) bounce inside the thick chamfered rim!
    vec3 tirDir = normalize(reflect(rDir, nExit));
    vec3 q2 = q + tirDir * 0.004;
    float dBounce = 0.0;
    for (int j = 0; j < 10; j++) {
      float dIn2 = -sdCoin(q2, uRadius, uHalfThickness, uBevel);
      if (dIn2 < 0.002 && j > 0) break;
      float stepD = clamp(dIn2, 0.006, 0.09);
      q2 += tirDir * stepD;
      dBounce += stepD;
    }
    opticalDist += dBounce;
    vec3 nExit2 = -calcLocalNormal(q2);
    vec3 out2 = refract(tirDir, nExit2, ior);
    vec3 baseDir = dot(out2, out2) < 0.0001 ? reflect(tirDir, nExit2) : out2;
    vec3 wBase = dirLocalToWorld(normalize(baseDir), angles);
    vec3 wDisp = dirLocalToWorld(normalize(baseDir + nExit2 * disp * 1.4), angles);
    vec3 wDispB = dirLocalToWorld(normalize(baseDir - nExit2 * disp * 1.4), angles);
    refractedLight = vec3(
      sampleStudioEnv(wDisp).r,
      sampleStudioEnv(wBase).g,
      sampleStudioEnv(wDispB).b
    );
    refractedLight *= mix(vec3(0.40, 0.22, 0.92), vec3(1.0), 0.32);
  } else {
    vec3 nOut = normalize(outRay);
    vec3 wG = dirLocalToWorld(nOut, angles);
    vec3 wR = dirLocalToWorld(normalize(nOut - nExit * disp * 1.6), angles);
    vec3 wB = dirLocalToWorld(normalize(nOut + nExit * disp * 1.6), angles);
    vec3 bgRay = vec3(sampleStudioEnv(wR).r, sampleStudioEnv(wG).g, sampleStudioEnv(wB).b);
    refractedLight = mix(uBgColor, bgRay, smoothstep(0.04, 0.48, 1.0 - abs(dot(nOut, lRd))));
  }

  vec3 transmittance = exp(-absorbCoeff * opticalDist);
  return refractedLight * transmittance;
}

vec3 shadePixel(vec2 fragCoord, float aspect) {
  vec2 uv = (fragCoord - 0.5 * uResolution.xy) / uResolution.y;
  vec3 ro = vec3(0.0, 0.0, 3.1);
  vec3 rd = normalize(vec3(uv, -1.72));

  float t = 0.0;
  int hitId = -1;
  vec3 hitCenter = vec3(0.0);
  vec3 hitAngles = vec3(0.0);
  bool hit = false;
  float minDist = 100.0;

  for (int i = 0; i < 48; i++) {
    vec3 p = ro + rd * t;
    float d = mapScene(p, aspect, hitId, hitCenter, hitAngles);
    minDist = min(minDist, d);
    if (d < 0.0018) {
      hit = true;
      break;
    }
    t += d;
    if (t > 6.5) break;
  }

  if (!hit || hitId < 0) return uBgColor;

  vec3 hitPos = ro + rd * t;
  vec3 qHit = worldToLocal(hitPos, hitCenter, hitAngles);
  vec3 lRd = normalize(dirWorldToLocal(rd, hitAngles));
  vec3 lN = calcLocalNormal(qHit);
  vec3 wN = normalize(dirLocalToWorld(lN, hitAngles));
  vec3 v = -rd;
  float ndv = clamp(dot(wN, v), 0.0, 1.0);

  vec3 glassTint = clamp(mix(uGlassColor, vec3(0.56, 0.38, 0.90), 0.35), 0.08, 0.98);
  vec3 absorbCoeff = (vec3(1.0) - glassTint) * 4.1;

  // Single-march 2-surface optical refraction + chromatic dispersion
  float disp = uDispersion * 0.045;
  vec3 refracted = traceGlassOptical(qHit, lRd, lN, uIor, disp, hitAngles, absorbCoeff);

  // Physical Fresnel reflection of studio cyclorama
  float fresnel = schlickFresnel(ndv, uIor);
  vec3 reflected = sampleStudioEnv(reflect(rd, wN));
  vec3 col = mix(refracted, reflected, clamp(fresnel * 1.18, 0.04, 0.94));

  // Crisp inner-bevel optical ring separating clear crystal face from thick chamfered wall
  float radial = length(qHit.xz);
  float innerBevelPos = uRadius - uBevel * 1.15;
  float innerRing = exp(-pow((radial - innerBevelPos) / max(uBevel * 0.12, 0.0032), 2.0));
  float outerRim = smoothstep(uRadius - uBevel * 1.55, uRadius - uBevel * 0.12, radial);

  vec3 edgeIndigo = vec3(0.04, 0.0, 0.44);
  col = mix(col, edgeIndigo, innerRing * 0.42 * smoothstep(0.08, 0.55, abs(lN.y)));

  // Razor-sharp dark cobalt total-internal-reflection core stripe running around the glass side wall
  float sideWall = 1.0 - smoothstep(0.18, 0.55, abs(lN.y));
  float tirCoreStripe = exp(-pow(qHit.y / max(uHalfThickness * 0.22, 0.004), 2.0)) * sideWall;
  float tirSubStripe = exp(-pow((abs(qHit.y) - uHalfThickness * 0.52) / max(uHalfThickness * 0.14, 0.003), 2.0)) * sideWall;
  col = mix(col, edgeIndigo, tirCoreStripe * 0.86);
  col = mix(col, mix(uGlassColor * 0.35, edgeIndigo, 0.6), tirSubStripe * 0.55);

  // Vivid magenta/violet optical catch along curved chamfer bevels
  col += uLightColor * outerRim * pow(1.0 - ndv, 2.4) * 0.32;

  // Crisp studio softbox specular glints
  vec3 l1 = normalize(vec3(-0.38, 0.82, 0.56));
  vec3 l2 = normalize(vec3(0.75, 0.32, 0.58));
  float spec1 = pow(max(dot(reflect(-l1, wN), v), 0.0), 110.0);
  float spec2 = pow(max(dot(reflect(-l2, wN), v), 0.0), 56.0);
  col += vec3(1.0) * spec1 * 1.0;
  col += mix(uLightColor, vec3(1.0), 0.68) * spec2 * 0.48;

  // Crisp dark-violet glass edge silhouette separating clear face from #fafaf8
  float sil = pow(1.0 - ndv, 4.4) * outerRim;
  col = mix(col, mix(uGlassColor * 0.42, edgeIndigo, 0.68), sil * 0.78);

  return clamp(col, 0.0, 1.0);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  outColor = vec4(shadePixel(gl_FragCoord.xy, aspect), 1.0);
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
    let simTime = 1.2;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.0);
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

      const rad = Math.max(0.13, s.size * 0.58);
      const halfT = Math.max(0.02, rad * s.thickness * 0.74);
      const bev = Math.max(0.0055, halfT * s.bevel * 1.25);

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
