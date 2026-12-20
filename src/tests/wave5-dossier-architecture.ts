import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  NEO120_REPORT_VERSION,
  SYNTHETIC_NEO120_PERSONAS,
  buildPersonaNeo120Report,
} from "@/lib/psychology/modular/neo120-report";
import { SCULPTURE_CATALOG } from "@/lib/psychology/modular/sculpture-selector";
import { DOMAIN_HIDDEN_COSTS } from "@/lib/psychology/modular/neo120-wave5-locales";
import { buildExplorerDimensionNarrative } from "@/lib/psychology/modular/explorer-narratives";
import { EXPERIMENT_LIBRARY, instantiateExperiment } from "@/lib/psychology/experiments";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

const ROOT = process.cwd();

console.log("=== Wave 5 Dossier Architecture, Skills & Curated Sculpture Pilot Suite ===");

check("All 4 reusable Antigravity skills exist in .agents/skills/ with valid YAML frontmatter", () => {
  const skills = [
    "psychometric-interpretation",
    "premium-report-architecture",
    "scientific-data-visualization",
    "personalized-behavioral-recommendations",
  ];
  for (const s of skills) {
    const file = path.join(ROOT, ".agents", "skills", s, "SKILL.md");
    assert.ok(fs.existsSync(file), `Missing skill file: ${file}`);
    const content = fs.readFileSync(file, "utf8");
    assert.match(content, /^---\r?\nname:\s+\S+/, `${s}/SKILL.md missing valid YAML name`);
    assert.match(content, /\ndescription:\s+/, `${s}/SKILL.md missing YAML description`);
  }
});

check("All 15 sculpture WebP assets exist on disk (>1 KB and <=150 KB) with honest origin counts (11+2+2)", () => {
  const entries = Object.values(SCULPTURE_CATALOG);
  assert.equal(entries.length, 15);
  let bespoke = 0;
  let derived = 0;
  let reused = 0;

  for (const entry of entries) {
    const diskPath = path.join(ROOT, "public", entry.src.replace(/^\//, ""));
    assert.ok(fs.existsSync(diskPath), `Missing sculpture WebP on disk: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 1024, `Sculpture too small (${stat.size}B): ${entry.src}`);
    assert.ok(stat.size <= 150 * 1024, `Sculpture exceeds 150KB (${stat.size}B): ${entry.src}`);

    if (entry.assetOrigin === "bespoke_nb3_wave5") bespoke++;
    else if (entry.assetOrigin === "derived_tension_grade_pending_nb3_regen") derived++;
    else if (entry.assetOrigin === "curated_prestige_nb3_reuse_pending_bespoke") reused++;
  }

  assert.equal(bespoke, 11, `Expected 11 bespoke Wave 5 NB3 renders, got ${bespoke}`);
  assert.equal(derived, 2, `Expected 2 derived tension-graded assets, got ${derived}`);
  assert.equal(reused, 2, `Expected 2 curated prestige reuses, got ${reused}`);
});

check("Deterministic sculpture selection assigns distinct sculptures by dominant trait and balanced plate for balanced-generalist", () => {
  assert.equal(NEO120_REPORT_VERSION, "neo120-exp-3.0.0");

  const warm = buildPersonaNeo120Report("warm-connector", "en").report;
  const driver = buildPersonaNeo120Report("assertive-driver", "en").report;
  const visionary = buildPersonaNeo120Report("divergent-visionary", "en").report;
  const balanced = buildPersonaNeo120Report("balanced-generalist", "en").report;

  assert.equal(balanced.visuals.dominantDomainId, "BALANCED");
  assert.equal(balanced.commissionedCover.sculpture.id, "ch-architecture");
  assert.notEqual(
    visionary.commissionedCover.sculpture.id,
    driver.commissionedCover.sculpture.id
  );
  assert.equal(visionary.commissionedCover.sculpture.id, "dim-openness");
  assert.equal(warm.commissionedCover.sculpture.id, "dim-agreeableness");
  assert.equal(driver.commissionedCover.sculpture.id, "dim-conscientiousness");
});

check("All 5 Big Five domains have distinct 3-band Nettle Hidden Costs in EN and ES", () => {
  const domains = ["OPENNESS", "CONSCIENTIOUSNESS", "EXTRAVERSION", "AGREEABLENESS", "NEUROTICISM"] as const;
  for (const locale of ["en", "es"] as const) {
    for (const d of domains) {
      const entry = DOMAIN_HIDDEN_COSTS[locale][d];
      assert.notEqual(entry.high.overextendedState, entry.low.overextendedState);
      assert.notEqual(entry.balanced.strengthState, entry.high.strengthState);
      assert.notEqual(entry.balanced.overextendedState, entry.high.overextendedState);
      assert.ok(entry.balanced.whatToWatchFor.length > 20);
    }
  }
});

check("All 7 personas emit 9 ordered chapters, Layer 04 Hidden Costs, Finn Level 1->2 reflections, and honest modular disclosures in EN & ES", () => {
  for (const p of SYNTHETIC_NEO120_PERSONAS) {
    for (const locale of ["en", "es"] as const) {
      const { report } = buildPersonaNeo120Report(p.id, locale);
      assert.equal(report.chapters.length, 9);
      assert.deepEqual(
        report.chapters.map((c) => c.number),
        ["01", "02", "03", "04", "05", "06", "07", "08", "09"]
      );
      assert.equal(report.hiddenCosts.length, 3);
      assert.ok(report.finnReflections.level1Anchors.length >= 1);
      assert.equal(report.finnReflections.level2Hypotheses.length, 3);
      assert.ok(report.modularChapters.relationships.moduleDisclosure.length > 20);
      assert.ok(report.modularChapters.motivations.moduleDisclosure.length > 20);
      assert.equal(
        report.executiveSnapshot.highCount +
          report.executiveSnapshot.balancedCount +
          report.executiveSnapshot.lowCount,
        30
      );
    }
  }
});

check("All 24 Milkman experiment templates expose obstacleMatched, triggerCue, and freshStartAnchor in EN & ES", () => {
  assert.equal(EXPERIMENT_LIBRARY.length, 24);
  for (const tpl of EXPERIMENT_LIBRARY) {
    for (const locale of ["en", "es"] as const) {
      const exp = instantiateExperiment(tpl.id, [], locale);
      assert.ok(exp.obstacleMatched && exp.obstacleMatched.trim().length > 3, `Missing obstacleMatched on ${tpl.id} (${locale})`);
      assert.ok(exp.triggerCue && exp.triggerCue.trim().length > 15, `Missing triggerCue on ${tpl.id} (${locale})`);
      assert.ok(exp.freshStartAnchor && exp.freshStartAnchor.trim().length > 10, `Missing freshStartAnchor on ${tpl.id} (${locale})`);
    }
  }
});

check("Wave 5B: Customer-facing dossier uses /100 scores and hides internal NB3 production notes", () => {
  const hiddenSrc = fs.readFileSync(
    path.join(ROOT, "src/components/report/dossier/HiddenCostsInteractive.tsx"),
    "utf8"
  );
  const manualSrc = fs.readFileSync(
    path.join(ROOT, "src/components/report/dossier/OperatingManualSection.tsx"),
    "utf8"
  );
  assert.doesNotMatch(hiddenSrc, /derivedAssetNote|pending bespoke NB3|Tension-graded visual/i);
  assert.doesNotMatch(manualSrc, /reusedAssetNote|NB3 prestige plate|pending bespoke NB3/i);

  const sample = buildPersonaNeo120Report("warm-connector", "en").report;
  assert.match(sample.commissionedCover.openingObservation, /\d+\/100/);
  assert.doesNotMatch(sample.commissionedCover.openingObservation, /\d+%/);
  assert.match(sample.executiveSnapshot.dominantSignal, /\d+\/100/);
});

check("Wave 5C: All 5 -alpha.webp dimension cutouts exist with genuine WebP alpha transparency", () => {
  const alphaNames = [
    "agreeableness-ceramic-alpha.webp",
    "conscientiousness-titanium-alpha.webp",
    "extraversion-aluminium-alpha.webp",
    "neuroticism-smoked-glass-alpha.webp",
    "openness-crystal-alpha.webp",
  ];
  for (const name of alphaNames) {
    const file = path.join(ROOT, "public/assets/sculptures/dimensions", name);
    assert.ok(fs.existsSync(file), `Missing alpha cutout: ${file}`);
    const buf = fs.readFileSync(file);
    assert.ok(buf.length > 1024 && buf.length <= 150 * 1024, `Out-of-range size (${buf.length}B): ${name}`);
    assert.equal(buf.subarray(0, 4).toString("ascii"), "RIFF", `${name} is not a RIFF container`);
    assert.equal(buf.subarray(8, 12).toString("ascii"), "WEBP", `${name} is not WEBP`);
    const hasAlphaChunk = buf.includes(Buffer.from("ALPH", "ascii"));
    const hasVp8xAlpha =
      buf.subarray(12, 16).toString("ascii") === "VP8X" && (buf[20] & 0x10) === 0x10;
    assert.ok(hasAlphaChunk || hasVp8xAlpha, `${name} missing WebP alpha transparency metadata`);
  }
});

check("Wave 5C: Customer-facing FiveDimensionExplorer excludes debug controls & supports all 7 personas × 5 dims × EN/ES", () => {
  const explorerSrc = fs.readFileSync(
    path.join(ROOT, "src/components/report/dossier/FiveDimensionExplorer.tsx"),
    "utf8"
  );
  assert.doesNotMatch(explorerSrc, /Switch:\s*Sentinel|5-Dimension Explorer Prototype|ASCII\s*\/\s*Blinds|Replay Reveal/i);
  assert.match(explorerSrc, /Explore your five personality dimensions/);
  assert.match(explorerSrc, /Explora tus cinco dimensiones de personalidad/);
  assert.match(explorerSrc, /ArrowRight/);
  assert.doesNotMatch(explorerSrc, /overextendedAsset/);

  for (const p of SYNTHETIC_NEO120_PERSONAS) {
    for (const locale of ["en", "es"] as const) {
      const { report } = buildPersonaNeo120Report(p.id, locale);
      for (const dom of report.domainAnalyses) {
        const n = buildExplorerDimensionNarrative(dom, locale);
        assert.equal(n.facets.length, 6);
        const joined = `${n.eyebrow} ${n.headline} ${n.interpretation} ${n.reflectionQuestion} ${n.connectionRationale}`;
        assert.doesNotMatch(joined, /\d+%/, `Disallowed % in ${p.id}/${dom.domainId}/${locale}`);
        if (locale === "es") {
          assert.doesNotMatch(
            joined,
            /Your responses|Think about the last|Whether strong warmth|Raw linear 0–100/i,
            `English leak in ES explorer narrative: ${p.id}/${dom.domainId}`
          );
        }
      }
    }
  }

  // Moderate Conscientiousness check (question-led framing rather than over-certainty)
  const warmC = buildPersonaNeo120Report("warm-connector", "en").report.domainAnalyses.find(
    (d) => d.domainId === "CONSCIENTIOUSNESS"
  )!;
  const nWarmC = buildExplorerDimensionNarrative(warmC, "en");
  assert.equal(nWarmC.band, "balanced");
  assert.match(nWarmC.headline, /\?$/);
});

console.log(`\nWave 5 Dossier Architecture suite passed: ${passed} assertions.`);
