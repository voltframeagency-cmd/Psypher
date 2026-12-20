import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { chromium } from "playwright";

const BASE = process.env.PSYPHER_BASE_URL || "http://localhost:3000";
const ART_DIR = process.env.PSYPHER_ARTIFACT_DIR || path.join(process.cwd(), "test-results");
const RUNS = Math.max(1, Number(process.env.PSYPHER_LH_RUNS || 3));
const LH_VERSION = process.env.PSYPHER_LH_VERSION || "12.6.1";
fs.mkdirSync(ART_DIR, { recursive: true });

function findChromePath() {
  try {
    const p = chromium.executablePath();
    if (p && fs.existsSync(p)) return p;
  } catch {}
  return undefined;
}

function findLocalLighthouseBin() {
  const localBin = path.join(
    process.cwd(),
    "node_modules",
    ".bin",
    process.platform === "win32" ? "lighthouse.cmd" : "lighthouse"
  );
  return fs.existsSync(localBin) ? localBin : null;
}

function median(arr) {
  const s = arr.filter((v) => typeof v === "number" && Number.isFinite(v)).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? Number(((s[m - 1] + s[m]) / 2).toFixed(4)) : Number(s[m].toFixed(4));
}

function extractLcpDetails(audits) {
  const lcpAudit = audits["largest-contentful-paint-element"];
  const listItems = lcpAudit?.details?.items || [];
  // Lighthouse 12 returns details.type="list" with [table(node), table(phases)]
  const nodeItem =
    listItems[0]?.items?.[0]?.node ||
    listItems[0]?.node ||
    null;

  const phaseRows = listItems[1]?.items || [];
  const phases = {};
  for (const row of phaseRows) {
    if (row.phase && typeof row.timing === "number") {
      const key = String(row.phase).toLowerCase().replace(/\s+/g, "_");
      phases[key] = Math.round(row.timing);
    }
  }

  const discovery = audits["lcp-discovery-insight"]?.details?.items?.[0]?.items || null;

  return {
    lcpElement: nodeItem
      ? {
          snippet: nodeItem.snippet || null,
          selector: nodeItem.selector || null,
          nodeLabel: nodeItem.nodeLabel || null,
          boundingRect: nodeItem.boundingRect || null,
        }
      : null,
    lcpPhasesMs: Object.keys(phases).length > 0 ? phases : null,
    lcpDiscovery: discovery,
  };
}

function runSingleLighthouse(mode, runIdx, chromePath, localBin) {
  const baseOut = path.join(ART_DIR, `lighthouse-${mode}-run${runIdx}`);
  const jsonFile = `${baseOut}.report.json`;
  const htmlFile = `${baseOut}.report.html`;
  const chromeFlags = "--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage";

  const lhArgs = [
    BASE,
    "--only-categories=performance,accessibility,best-practices,seo",
    "--output=json,html",
    `--output-path=${baseOut}`,
    "--quiet",
    process.platform === "win32" ? `--chrome-flags="${chromeFlags}"` : `--chrome-flags=${chromeFlags}`,
  ];
  if (mode === "desktop") lhArgs.push("--preset=desktop");

  const cmd = localBin || (process.platform === "win32" ? "npx.cmd" : "npx");
  const args = localBin ? lhArgs : ["--yes", `lighthouse@${LH_VERSION}`, ...lhArgs];

  const env = { ...process.env };
  if (chromePath) env.CHROME_PATH = chromePath;

  const res = spawnSync(cmd, args, {
    env,
    encoding: "utf8",
    timeout: 180000,
    shell: process.platform === "win32",
  });

  if (res.status !== 0 || !fs.existsSync(jsonFile)) {
    return {
      run: runIdx,
      status: "failed",
      exitCode: res.status,
      error: (res.stderr || res.stdout || String(res.error || "Unknown error")).slice(0, 600),
    };
  }

  const data = JSON.parse(fs.readFileSync(jsonFile, "utf8"));
  const a = data.audits;
  const c = data.categories;
  const lcpInfo = extractLcpDetails(a);
  return {
    run: runIdx,
    status: "ok",
    jsonFile,
    htmlFile: fs.existsSync(htmlFile) ? htmlFile : null,
    performanceScore: Math.round((c.performance?.score || 0) * 100),
    accessibilityScore: Math.round((c.accessibility?.score || 0) * 100),
    bestPracticesScore: Math.round((c["best-practices"]?.score || 0) * 100),
    seoScore: Math.round((c.seo?.score || 0) * 100),
    fcpMs: Math.round(a["first-contentful-paint"]?.numericValue || 0),
    lcpMs: Math.round(a["largest-contentful-paint"]?.numericValue || 0),
    tbtMs: Math.round(a["total-blocking-time"]?.numericValue || 0),
    cls: Number((a["cumulative-layout-shift"]?.numericValue || 0).toFixed(4)),
    speedIndexMs: Math.round(a["speed-index"]?.numericValue || 0),
    lcpElement: lcpInfo.lcpElement,
    lcpPhasesMs: lcpInfo.lcpPhasesMs,
    lcpDiscovery: lcpInfo.lcpDiscovery,
    lcpUrl: lcpInfo.lcpElement?.nodeLabel || null,
  };
}

function runProfile(mode, chromePath, localBin) {
  const runs = [];
  for (let i = 1; i <= RUNS; i++) {
    console.log(`Running Lighthouse [${mode}] pass ${i}/${RUNS}...`);
    runs.push(runSingleLighthouse(mode, i, chromePath, localBin));
  }
  const okRuns = runs.filter((r) => r.status === "ok");
  if (okRuns.length === 0) {
    return {
      mode,
      status: "failed",
      runsRequested: RUNS,
      runsSucceeded: 0,
      runs,
    };
  }

  // Pick actual median-LCP run for element attribution and canonical report artifact
  const sortedByLcp = [...okRuns].sort((a, b) => a.lcpMs - b.lcpMs);
  const medianPass = sortedByLcp[Math.floor(sortedByLcp.length / 2)];
  const canonicalJson = path.join(ART_DIR, `lighthouse-${mode}.report.json`);
  const canonicalHtml = path.join(ART_DIR, `lighthouse-${mode}.report.html`);
  if (medianPass.jsonFile && fs.existsSync(medianPass.jsonFile)) {
    fs.copyFileSync(medianPass.jsonFile, canonicalJson);
  }
  if (medianPass.htmlFile && fs.existsSync(medianPass.htmlFile)) {
    fs.copyFileSync(medianPass.htmlFile, canonicalHtml);
  }

  return {
    mode,
    status: "ok",
    runsRequested: RUNS,
    runsSucceeded: okRuns.length,
    medianLcpRunNumber: medianPass.run,
    performanceScore: median(okRuns.map((r) => r.performanceScore)),
    accessibilityScore: median(okRuns.map((r) => r.accessibilityScore)),
    bestPracticesScore: median(okRuns.map((r) => r.bestPracticesScore)),
    seoScore: median(okRuns.map((r) => r.seoScore)),
    fcpMs: median(okRuns.map((r) => r.fcpMs)),
    lcpMs: medianPass.lcpMs,
    tbtMs: median(okRuns.map((r) => r.tbtMs)),
    cls: median(okRuns.map((r) => r.cls)),
    speedIndexMs: median(okRuns.map((r) => r.speedIndexMs)),
    lcpElement: medianPass.lcpElement,
    lcpPhasesMs: medianPass.lcpPhasesMs,
    lcpDiscovery: medianPass.lcpDiscovery,
    artifacts: {
      json: path.basename(canonicalJson),
      html: fs.existsSync(canonicalHtml) ? path.basename(canonicalHtml) : null,
    },
    individualRuns: runs.map((r) => ({
      run: r.run,
      status: r.status,
      performanceScore: r.performanceScore,
      accessibilityScore: r.accessibilityScore,
      bestPracticesScore: r.bestPracticesScore,
      seoScore: r.seoScore,
      fcpMs: r.fcpMs,
      lcpMs: r.lcpMs,
      tbtMs: r.tbtMs,
      cls: r.cls,
      speedIndexMs: r.speedIndexMs,
      lcpElement: r.lcpElement,
      lcpPhasesMs: r.lcpPhasesMs,
      error: r.error,
    })),
  };
}

const chromePath = findChromePath();
const localBin = findLocalLighthouseBin();
const desktop = runProfile("desktop", chromePath, localBin);
const mobile = runProfile("mobile", chromePath, localBin);

const results = {
  collectedAt: new Date().toISOString(),
  methodology: "official-lighthouse-cli-median",
  lighthouseSource: localBin ? "local-node-modules" : `pinned-npx@${LH_VERSION}`,
  runsPerProfile: RUNS,
  chromePath: chromePath || "auto",
  desktop,
  mobile,
};

fs.writeFileSync(path.join(ART_DIR, "lighthouse-summary.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));

if (desktop.status !== "ok" || mobile.status !== "ok") {
  console.error("ERROR: One or more Lighthouse profiles failed to execute.");
  process.exit(1);
}
