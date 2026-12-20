import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.env.PSYPHER_BASE_URL || "http://localhost:3000";
const OUT_DIR = path.join(process.cwd(), "test-results", "dossiers-wave4b");

const PERSONAS = [
  "warm-connector",
  "assertive-driver",
  "analytical-sentinel",
  "balanced-generalist",
  "divergent-visionary",
  "quiet-commander",
  "vigilant-perfectionist",
];

fs.mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const manifest = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/report/deep-preview`, { waitUntil: "load" });
    await page.locator('[data-testid="deep-dossier-cover"]').waitFor({ state: "visible", timeout: 15000 });

    for (const id of PERSONAS) {
      const pDir = path.join(OUT_DIR, id);
      fs.mkdirSync(pDir, { recursive: true });

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.locator(`[data-testid="persona-btn-${id}"]`).click();
      await page.waitForTimeout(220);

      const desktopPath = path.join(pDir, "desktop-1440.png");
      const fullPath = path.join(pDir, "full-page.png");
      const pdfPath = path.join(pDir, "report.pdf");
      const mobilePath = path.join(pDir, "mobile-390.png");
      const narrativePath = path.join(pDir, "narrative-en.txt");

      await page.screenshot({ path: desktopPath, fullPage: false });
      await page.screenshot({ path: fullPath, fullPage: true });
      await page.pdf({ path: pdfPath, format: "A4", printBackground: true });

      const enNarrative = await page.evaluate(() => document.querySelector("main")?.innerText || "");
      fs.writeFileSync(narrativePath, enNarrative, "utf8");

      // Also capture ES narrative snippet
      await page.locator('[data-testid="locale-toggle-btn"]').click();
      await page.waitForTimeout(150);
      const esNarrative = await page.evaluate(() => document.querySelector("main")?.innerText || "");
      fs.writeFileSync(path.join(pDir, "narrative-es.txt"), esNarrative, "utf8");
      await page.locator('[data-testid="locale-toggle-btn"]').click();
      await page.waitForTimeout(120);

      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(200);
      await page.screenshot({ path: mobilePath, fullPage: false });

      manifest.push({
        id,
        desktopPng: path.relative(OUT_DIR, desktopPath),
        mobilePng: path.relative(OUT_DIR, mobilePath),
        fullPagePng: path.relative(OUT_DIR, fullPath),
        pdf: path.relative(OUT_DIR, pdfPath),
        enChars: enNarrative.length,
        esChars: esNarrative.length,
      });
      console.log(`  EXPORTED: ${id} (desktop + mobile + full-page + PDF + EN/ES text)`);
    }

    // Generate simple comparison index HTML
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"/><title>Psypher Wave 4B — 7 Synthetic Dossier Gallery</title><style>body{font-family:system-ui,sans-serif;background:#0b0b10;color:#f5f0eb;padding:32px;max-width:1200px;margin:auto}h1{font-size:28px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;margin-top:24px}.card{background:#12121a;border:1px solid #2a2a38;border-radius:16px;padding:16px}img{width:100%;border-radius:8px;margin-top:8px}a{color:#a78bfa;margin-right:12px;font-size:12px}</style></head><body><h1>Psypher Wave 4B — 7 Synthetic Editorial Dossiers</h1><p>Generated locally from <code>/report/deep-preview</code> (synthetic fixtures only, NOT validated personality categories).</p><div class="grid">${manifest
      .map(
        (m) =>
          `<div class="card"><h3>${m.id}</h3><img src="${m.desktopPng.replace(/\\/g, "/")}" alt="${m.id}"/><div><a href="${m.fullPagePng.replace(/\\/g, "/")}">Full page</a><a href="${m.mobilePng.replace(/\\/g, "/")}">Mobile</a><a href="${m.pdf.replace(/\\/g, "/")}">PDF</a><a href="${m.id}/narrative-en.txt">EN</a><a href="${m.id}/narrative-es.txt">ES</a></div></div>`
      )
      .join("")}</div></body></html>`;
    fs.writeFileSync(path.join(OUT_DIR, "index.html"), html, "utf8");
    fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
    console.log(`\nExported ${manifest.length} synthetic dossiers -> ${OUT_DIR}`);
  } finally {
    await browser.close();
  }
})();
