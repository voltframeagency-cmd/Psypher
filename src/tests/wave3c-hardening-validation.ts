import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

const pageSrc =
  fs.readFileSync(path.join(process.cwd(), "src/app/page.tsx"), "utf8") +
  "\n" +
  fs.readFileSync(
    path.join(process.cwd(), "src/components/landing/LandingInteractiveClient.tsx"),
    "utf8"
  );
const smoothSrc = fs.readFileSync(
  path.join(process.cwd(), "src/components/providers/SmoothScrollProvider.tsx"),
  "utf8"
);
const reportApiSrc = fs.readFileSync(
  path.join(process.cwd(), "src/lib/api/report-handler.ts"),
  "utf8"
);
const reportPageSrc = fs.readFileSync(
  path.join(process.cwd(), "src/app/report/page.tsx"),
  "utf8"
);

console.log("=== Wave 3C Performance & Hardening Regression Tests ===");

check("All 3 below-the-fold WebGL2 showpieces are wrapped in LazyMount", () => {
  const lazyMounts = (pageSrc.match(/<LazyMount/g) || []).length;
  assert.ok(lazyMounts >= 3, `Expected >= 3 LazyMount wrappers, found ${lazyMounts}`);
  assert.match(pageSrc, /<LazyMount[\s\S]*?<CrystalizedBall/);
  assert.match(pageSrc, /<LazyMount[\s\S]*?<LaserFlow/);
  assert.match(pageSrc, /<LazyMount[\s\S]*?<GlassCoins/);
});

check("Hero video is poster-first with zero SSR src attribute and checks saveData/motion/desktop", () => {
  const videoTagMatch = pageSrc.match(/<video[\s\S]*?\/>/);
  assert.ok(videoTagMatch, "Hero <video> tag missing");
  assert.doesNotMatch(videoTagMatch[0], /\bsrc=/, "SSR <video> must not expose src to preload scanner");
  assert.match(pageSrc, /hero-bg-poster\.jpg/);
  assert.match(pageSrc, /saveData/);
  assert.match(pageSrc, /prefers-reduced-motion/);
  assert.match(pageSrc, /min-width:\s*768px/);
});

check("Neural reveal uses pure CSS sticky track (no GSAP pin: true)", () => {
  assert.doesNotMatch(pageSrc, /\bpin:\s*true\b/, "GSAP pin: true causes pin-spacer CLS");
  assert.match(pageSrc, /sticky top-0/);
  assert.match(pageSrc, /neuralTrackRef/);
});

check("SmoothScrollProvider removes CustomEase, cancels RAF, and defers Lenis off mobile", () => {
  assert.doesNotMatch(smoothSrc, /from\s+["']gsap\/CustomEase["']/);
  assert.doesNotMatch(smoothSrc, /from\s+["']gsap\/ScrollTrigger["']/);
  assert.doesNotMatch(smoothSrc, /from\s+["']gsap["']/);
  assert.match(smoothSrc, /cancelAnimationFrame/);
  assert.match(smoothSrc, /await import\("@studio-freight\/lenis"\)/);
  assert.match(smoothSrc, /prefers-reduced-motion/);
  assert.match(smoothSrc, /min-width:\s*768px/);
});

check("Expired report returns HTTP 410 REPORT_EXPIRED and report page surfaces it", () => {
  assert.match(reportApiSrc, /REPORT_EXPIRED/);
  assert.match(reportApiSrc, /status:\s*410/);
  assert.match(reportPageSrc, /cookieRes\.status === 410/);
  assert.match(reportPageSrc, /Report Access Expired/);
});

console.log(`\nWave 3C hardening tests passed: ${passed} assertions.`);
