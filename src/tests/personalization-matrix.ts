import assert from "node:assert/strict";
import { PsychologyEngine } from "../lib/psychology/scoring";
import { ReportEngine } from "../lib/psychology/engine";
import { QUICK_SCAN_QUESTIONS } from "../config/questions";

/**
 * 15-Profile Synthetic Personalization & Determinism Test Matrix (Agent 05)
 * Verifies:
 * 1. Byte-for-byte determinism across repeated runs (zero Math.random() drift)
 * 2. Meaningful output differentiation across contrasting profiles
 * 3. Bounded numeric outputs (zero NaN)
 * 4. Accurate completionMetrics and measurementProvenance
 * 5. Absence of legacy "clinical" / "LATEX" terms in synthesized narrative
 */

function buildBaseline(value = 3): Record<number, number> {
  const out: Record<number, number> = {};
  for (const q of QUICK_SCAN_QUESTIONS) {
    out[q.id] = value;
  }
  return out;
}

function setFacet(
  base: Record<number, number>,
  category: string,
  facet: string,
  targetScore: 1 | 2 | 3 | 4 | 5
): Record<number, number> {
  const out = { ...base };
  for (const q of QUICK_SCAN_QUESTIONS) {
    if (q.category === category && q.facet === facet) {
      out[q.id] = q.reverse ? ((6 - targetScore) as 1 | 2 | 3 | 4 | 5) : targetScore;
    }
  }
  return out;
}

const flat = buildBaseline(3);
const contradictory = (() => {
  const out = buildBaseline(3);
  let toggle = true;
  for (const q of QUICK_SCAN_QUESTIONS) {
    if (q.category === "BFI") {
      out[q.id] = toggle ? 5 : 1;
      toggle = !toggle;
    }
  }
  return out;
})();

const missingOptional = (() => {
  const out: Record<number, number> = {};
  for (let i = 1; i <= 30; i++) out[i] = 4; // BFI only, missing DT/AAS
  return out;
})();

const profiles: Array<{ name: string; answers: Record<number, number>; scenarios?: string[] }> = [
  { name: "highly_extraverted", answers: setFacet(flat, "BFI", "Extraversion", 5), scenarios: ["1A", "5A"] },
  { name: "highly_introverted", answers: setFacet(flat, "BFI", "Extraversion", 1), scenarios: ["1B", "5C"] },
  { name: "highly_conscientious", answers: setFacet(flat, "BFI", "Conscientiousness", 5), scenarios: ["1A", "3A"] },
  { name: "low_conscientiousness", answers: setFacet(flat, "BFI", "Conscientiousness", 1), scenarios: ["1B", "3B"] },
  { name: "high_emotional_sensitivity", answers: setFacet(flat, "BFI", "Neuroticism", 5), scenarios: ["2C", "4B"] },
  { name: "high_emotional_stability", answers: setFacet(flat, "BFI", "Neuroticism", 1), scenarios: ["2A", "4A"] },
  { name: "high_openness", answers: setFacet(flat, "BFI", "Openness", 5), scenarios: ["3C", "5C"] },
  { name: "low_openness", answers: setFacet(flat, "BFI", "Openness", 1), scenarios: ["1A", "2A"] },
  { name: "high_agreeableness", answers: setFacet(flat, "BFI", "Agreeableness", 5), scenarios: ["1C", "5B"] },
  { name: "low_agreeableness", answers: setFacet(flat, "BFI", "Agreeableness", 1), scenarios: ["1A", "4C"] },
  { name: "contradictory_responses", answers: contradictory, scenarios: ["1A", "1C"] },
  { name: "uniformly_neutral", answers: buildBaseline(3) },
  { name: "extreme_high_all", answers: buildBaseline(5), scenarios: ["1A", "2A", "3A"] },
  { name: "missing_optional_dt_aas", answers: missingOptional },
  { name: "flat_similar_across_dims", answers: buildBaseline(4), scenarios: ["2C", "3C"] },
];

async function run() {
  console.log("\n=== PSYPHER 15-PROFILE PERSONALIZATION MATRIX ===\n");
  let passed = 0;
  const summaries = new Map<string, string>();
  const syntheses = new Map<string, string>();

  for (const p of profiles) {
    const r1 = PsychologyEngine.generateHybridReport(p.answers, p.scenarios, "en");
    const r2 = PsychologyEngine.generateHybridReport(p.answers, p.scenarios, "en");

    const s1 = ReportEngine.generateDeterministicExecutiveSummary(r1, "en");
    const s2 = ReportEngine.generateDeterministicExecutiveSummary(r2, "en");
    assert.equal(s1, s2, `${p.name}: executive summary must be deterministic`);

    const h1 = await ReportEngine.assembleHybridReport(r1, "en");
    const h2 = await ReportEngine.assembleHybridReport(r2, "en");
    assert.deepEqual(h1, h2, `${p.name}: assembled dossier must be deterministic`);

    // Check finite scores and bounds
    for (const [k, v] of Object.entries(r1.selfReport.bfi)) {
      assert.ok(Number.isFinite(v) && v >= 1 && v <= 5, `${p.name}: BFI ${k} out of range: ${v}`);
    }
    assert.ok(r1.measurementProvenance?.bfi2s === "measured");
    assert.ok(r1.measurementProvenance?.schwartzProxy === "derived_heuristic");
    assert.ok(r1.measurementProvenance?.pressureContrast === "illustrative_contrast");
    assert.ok(r1.completionMetrics && r1.completionMetrics.answeredCount > 0);

    // No forbidden claims or typos in synthesized copy
    const combined = `${s1}\n${Object.values(h1).join("\n")}`;
    assert.equal(/\bclinical\b/i.test(combined.replaceAll("not clinical or diagnostic norms", "")), false, `${p.name}: residual clinical claim`);
    assert.equal(/\blatex\b/i.test(combined), false, `${p.name}: residual LATEX typo`);

    summaries.set(p.name, s1);
    syntheses.set(p.name, h1.strategic_synthesis);
    passed++;
    console.log(
      `  ✅ ${p.name.padEnd(28)} type=${r1.selfReport.cognitiveWiring} attach=${r1.selfReport.attachment.Style.padEnd(19)} complete=${r1.completionMetrics!.completionRate}%`
    );
  }

  // Verify meaningful differentiation across opposing trait pairs
  const pairs: Array<[string, string]> = [
    ["highly_extraverted", "highly_introverted"],
    ["highly_conscientious", "low_conscientiousness"],
    ["high_emotional_sensitivity", "high_emotional_stability"],
    ["high_openness", "low_openness"],
    ["high_agreeableness", "low_agreeableness"],
  ];

  for (const [a, b] of pairs) {
    assert.notEqual(summaries.get(a), summaries.get(b), `Expected distinct summaries for ${a} vs ${b}`);
    assert.notEqual(syntheses.get(a), syntheses.get(b), `Expected distinct syntheses for ${a} vs ${b}`);
    passed++;
    console.log(`  ✅ differentiation: ${a} ≠ ${b}`);
  }

  // Verify missing optional answers reports accurate completion rate (< 100%)
  const missingReport = PsychologyEngine.generateHybridReport(missingOptional, undefined, "en");
  assert.equal(missingReport.completionMetrics?.completionRate, Math.round((30 / 54) * 100));
  assert.equal(missingReport.measurementProvenance?.responseFraming, "not_provided");
  passed++;
  console.log(`  ✅ missing_optional completionRate accurately reported (${missingReport.completionMetrics?.completionRate}%)`);

  console.log(`\nRESULTS: ${passed} passed, 0 failed\n`);
}

run().catch((err) => {
  console.error("MATRIX FAILED:", err);
  process.exit(1);
});
