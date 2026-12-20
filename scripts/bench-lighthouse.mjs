import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const BASE = process.env.PSYPHER_BASE_URL || "http://localhost:3000";
const ART_DIR = process.env.PSYPHER_ARTIFACT_DIR || path.join(process.cwd(), "test-results");
fs.mkdirSync(ART_DIR, { recursive: true });

function findChromePath() {
  try {
    const p = chromium.executablePath();
    if (p && fs.existsSync(p)) return p;
  } catch {}
  return undefined;
}

function runLighthouse(mode, chromePath) {
  const outFile = path.join(ART_DIR, `lighthouse-${mode}.json`);
  const chromeFlags = "--headless=new --no-sandbox --disable-gpu";
  const cmdArgs = [
    "--yes",
    "lighthouse",
    BASE,
    "--only-categories=performance",
    "--output=json",
    `--output-path=${outFile}`,
    "--quiet",
    process.platform === "win32" ? `--chrome-flags="${chromeFlags}"` : `--chrome-flags=${chromeFlags}`,
  ];
  if (mode === "desktop") cmdArgs.push("--preset=desktop");

  const env = { ...process.env };
  if (chromePath) env.CHROME_PATH = chromePath;

  const res = spawnSync(
    process.platform === "win32" ? "npx.cmd" : "npx",
    cmdArgs,
    {
      env,
      encoding: "utf8",
      timeout: 120000,
      shell: process.platform === "win32",
    }
  );

  if (res.status !== 0 || !fs.existsSync(outFile)) {
    return {
      mode,
      status: "unavailable",
      exitCode: res.status,
      error: (res.stderr || res.stdout || String(res.error || "Unknown error")).slice(0, 320),
    };
  }

  const data = JSON.parse(fs.readFileSync(outFile, "utf8"));
  const a = data.audits;
  return {
    mode,
    status: "ok",
    performanceScore: Math.round((data.categories.performance.score || 0) * 100),
    fcpMs: Math.round(a["first-contentful-paint"]?.numericValue || 0),
    lcpMs: Math.round(a["largest-contentful-paint"]?.numericValue || 0),
    tbtMs: Math.round(a["total-blocking-time"]?.numericValue || 0),
    cls: Number((a["cumulative-layout-shift"]?.numericValue || 0).toFixed(4)),
    speedIndexMs: Math.round(a["speed-index"]?.numericValue || 0),
    lcpElement: a["largest-contentful-paint-element"]?.details?.items?.[0]?.node?.snippet || null,
  };
}

const chromePath = findChromePath();
const results = {
  collectedAt: new Date().toISOString(),
  methodology: "standardized-lighthouse-cli",
  chromePath: chromePath || "auto",
  desktop: runLighthouse("desktop", chromePath),
  mobile: runLighthouse("mobile", chromePath),
};

fs.writeFileSync(path.join(ART_DIR, "lighthouse-summary.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
