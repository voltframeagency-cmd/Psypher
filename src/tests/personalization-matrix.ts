import assert from "node:assert/strict";
import { PsychologyEngine } from "../lib/psychology/scoring";
import { ReportEngine } from "../lib/psychology/engine";
import { QUICK_SCAN_QUESTIONS } from "../config/questions";

/**
 * 52-Profile Synthetic Personalization, Determinism & Bilingual Consistency Matrix (Agent 05)
 *
 * Covers:
 *  - 32 Big Five high/low pole combinations (2^5)
 *  -  4 Attachment archetypes (Secure, Anxious-Preoccupied, Dismissive-Avoidant, Fearful-Avoidant)
 *  -  4 Dark Triad elevations (Mach, Narc, Psych, High Shadow)
 *  -  6 Response Framing profiles (Power, Cloaking, Complexity, Collaborative, Weighted FCE, None)
 *  -  6 Edge/Validity profiles (Contradictory, Neutral, Extreme Low, Extreme High, Missing DT/AAS, Partial BFI 50%)
 *  = 52 total distinct profiles, verified across BOTH English ("en") and Spanish ("es")
 */

function buildBaseline(value = 3): Record<number, number> {
  const out: Record<number, number> = {};
  for (const q of QUICK_SCAN_QUESTIONS) out[q.id] = value;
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

interface SyntheticProfile {
  name: string;
  answers: Record<number, number>;
  framing?: string[] | Record<string, number>;
  expectedCompletionMax?: number;
}

const flat = buildBaseline(3);
const profiles: SyntheticProfile[] = [];

// 1. All 32 Big Five (O/C/E/A/N) high (5) / low (1) combinations
const bfiFacets = ["Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Neuroticism"] as const;
for (let mask = 0; mask < 32; mask++) {
  let ans = { ...flat };
  const tag = bfiFacets
    .map((f, bit) => {
      const high = Boolean((mask >> bit) & 1);
      ans = setFacet(ans, "BFI", f, high ? 5 : 1);
      return `${f[0]}${high ? "+" : "-"}`;
    })
    .join("");
  profiles.push({
    name: `bfi_${tag}`,
    answers: ans,
    framing: mask % 2 === 0 ? ["1A", "2A"] : ["1B", "5B"],
  });
}

// 2. Four Attachment Archetypes
let attachSecure = { ...flat };
attachSecure = setFacet(attachSecure, "ATTACH", "Closeness", 5);
attachSecure = setFacet(attachSecure, "ATTACH", "Dependency", 5);
attachSecure = setFacet(attachSecure, "ATTACH", "Anxiety", 1);
profiles.push({ name: "attach_secure", answers: attachSecure });

let attachAnxious = { ...flat };
attachAnxious = setFacet(attachAnxious, "ATTACH", "Closeness", 4);
attachAnxious = setFacet(attachAnxious, "ATTACH", "Dependency", 4);
attachAnxious = setFacet(attachAnxious, "ATTACH", "Anxiety", 5);
profiles.push({ name: "attach_anxious_preoccupied", answers: attachAnxious });

let attachDismissive = { ...flat };
attachDismissive = setFacet(attachDismissive, "ATTACH", "Closeness", 1);
attachDismissive = setFacet(attachDismissive, "ATTACH", "Dependency", 1);
attachDismissive = setFacet(attachDismissive, "ATTACH", "Anxiety", 1);
profiles.push({ name: "attach_dismissive_avoidant", answers: attachDismissive });

let attachFearful = { ...flat };
attachFearful = setFacet(attachFearful, "ATTACH", "Closeness", 1);
attachFearful = setFacet(attachFearful, "ATTACH", "Dependency", 1);
attachFearful = setFacet(attachFearful, "ATTACH", "Anxiety", 5);
profiles.push({ name: "attach_fearful_avoidant", answers: attachFearful });

// 3. Four Dark Triad Elevations
profiles.push({ name: "dt_high_mach", answers: setFacet(flat, "DT", "Machiavellianism", 5) });
profiles.push({ name: "dt_high_narc", answers: setFacet(flat, "DT", "Narcissism", 5) });
profiles.push({ name: "dt_high_psych", answers: setFacet(flat, "DT", "Psychopathy", 5) });
let highShadow = { ...flat };
highShadow = setFacet(highShadow, "DT", "Machiavellianism", 5);
highShadow = setFacet(highShadow, "DT", "Narcissism", 5);
highShadow = setFacet(highShadow, "DT", "Psychopathy", 5);
profiles.push({ name: "dt_high_shadow_all", answers: highShadow });

// 4. Six Response Framing Profiles
profiles.push({ name: "framing_power", answers: flat, framing: ["1A", "2A", "3A", "5A"] });
profiles.push({ name: "framing_cloaking", answers: flat, framing: ["1B", "2B", "3C", "4A"] });
profiles.push({ name: "framing_complexity", answers: flat, framing: ["1B", "3C", "4A", "5C"] });
profiles.push({ name: "framing_collaborative", answers: flat, framing: ["1C", "2C", "3B", "5B"] });
profiles.push({ name: "framing_weighted_fce", answers: flat, framing: { opt_1: 60, opt_2: 25, opt_3: 15 } });
profiles.push({ name: "framing_none", answers: flat, framing: undefined });

// 5. Six Edge & Validity Profiles
const contradictory = { ...flat };
QUICK_SCAN_QUESTIONS.forEach((q, idx) => {
  if (q.category === "BFI") contradictory[q.id] = idx % 2 === 0 ? 5 : 1;
});
profiles.push({ name: "edge_contradictory_bfi", answers: contradictory, framing: ["1A", "1C"] });
profiles.push({ name: "edge_uniform_neutral", answers: buildBaseline(3) });
profiles.push({ name: "edge_extreme_low_all", answers: buildBaseline(1) });
profiles.push({ name: "edge_extreme_high_all", answers: buildBaseline(5) });

const missingDtAas: Record<number, number> = {};
for (let i = 1; i <= 30; i++) missingDtAas[i] = 4;
profiles.push({ name: "edge_missing_dt_aas", answers: missingDtAas, expectedCompletionMax: 60 });

const partialBfi: Record<number, number> = {};
for (let i = 1; i <= 15; i++) partialBfi[i] = (i % 5) + 1;
profiles.push({ name: "edge_partial_bfi_50pct", answers: partialBfi, expectedCompletionMax: 35 });

async function run() {
  assert.equal(profiles.length, 52, `Expected 52 profiles, got ${profiles.length}`);
  console.log(`\n=== PSYPHER 52-PROFILE EN/ES PERSONALIZATION MATRIX ===\n`);

  let checks = 0;
  const uniqueSummariesEN = new Set<string>();
  const uniqueSummariesES = new Set<string>();
  const summaryMapEN = new Map<string, string>();
  const synthesisMapEN = new Map<string, string>();

  for (const p of profiles) {
    for (const locale of ["en", "es"] as const) {
      const r1 = PsychologyEngine.generateHybridReport(p.answers, p.framing, locale);
      const r2 = PsychologyEngine.generateHybridReport(p.answers, p.framing, locale);

      const s1 = ReportEngine.generateDeterministicExecutiveSummary(r1, locale);
      const s2 = ReportEngine.generateDeterministicExecutiveSummary(r2, locale);
      assert.equal(s1, s2, `${p.name} [${locale}]: executive summary not deterministic`);

      const h1 = await ReportEngine.assembleHybridReport(r1, locale);
      const h2 = await ReportEngine.assembleHybridReport(r2, locale);
      assert.deepEqual(h1, h2, `${p.name} [${locale}]: dossier not deterministic`);

      // Score bounds & zero NaN
      for (const [k, v] of Object.entries(r1.selfReport.bfi)) {
        assert.ok(Number.isFinite(v) && v >= 1 && v <= 5, `${p.name} [${locale}]: BFI ${k} invalid: ${v}`);
      }
      assert.equal(r1.measurementProvenance?.bfi2s, "measured");
      assert.equal(r1.measurementProvenance?.schwartzProxy, "derived_heuristic");
      assert.equal(r1.measurementProvenance?.pressureContrast, "illustrative_contrast");
      if (p.expectedCompletionMax) {
        assert.ok(
          (r1.completionMetrics?.completionRate ?? 100) <= p.expectedCompletionMax,
          `${p.name}: expected completion <= ${p.expectedCompletionMax}%, got ${r1.completionMetrics?.completionRate}%`
        );
      }

      // No unsupported claims, clinical framing, neural firmware, or typos
      const combined = `${s1}\n${Object.values(h1).join("\n")}`
        .replaceAll("not clinical or diagnostic norms", "")
        .replaceAll("evaluación clínica ni diagnóstica", "");
      assert.equal(/\bclinical\b|\bclínica\b|\bclínico\b/i.test(combined), false, `${p.name} [${locale}]: residual clinical claim`);
      assert.equal(/\blatex\b/i.test(combined), false, `${p.name} [${locale}]: residual LATEX typo`);
      assert.equal(/neural firmware|saved my marriage|12,847/i.test(combined), false, `${p.name} [${locale}]: forbidden claim`);

      if (locale === "en") {
        uniqueSummariesEN.add(s1);
        summaryMapEN.set(p.name, s1);
        synthesisMapEN.set(p.name, h1.strategic_synthesis);
      } else {
        uniqueSummariesES.add(s1);
      }
      checks++;
    }
  }

  // Assert meaningful differentiation across attachment, Dark Triad, and all 5 BFI poles
  assert.notEqual(summaryMapEN.get("attach_secure"), summaryMapEN.get("attach_anxious_preoccupied"));
  assert.notEqual(summaryMapEN.get("attach_dismissive_avoidant"), summaryMapEN.get("attach_fearful_avoidant"));
  assert.notEqual(summaryMapEN.get("dt_high_shadow_all"), summaryMapEN.get("edge_uniform_neutral"));
  assert.notEqual(synthesisMapEN.get("bfi_O+C+E+A+N-"), synthesisMapEN.get("bfi_O-C-E-A-N+"));
  assert.ok(uniqueSummariesEN.size >= 32, `Expected >= 32 unique EN summaries, got ${uniqueSummariesEN.size}`);
  assert.ok(uniqueSummariesES.size >= 32, `Expected >= 32 unique ES summaries, got ${uniqueSummariesES.size}`);
  checks += 6;

  // Verify attachment archetypes classified accurately
  const rSec = PsychologyEngine.generateHybridReport(attachSecure, undefined, "en");
  const rAnx = PsychologyEngine.generateHybridReport(attachAnxious, undefined, "en");
  const rDis = PsychologyEngine.generateHybridReport(attachDismissive, undefined, "en");
  const rFear = PsychologyEngine.generateHybridReport(attachFearful, undefined, "en");
  assert.equal(rSec.selfReport.attachment.Style, "Secure");
  assert.equal(rAnx.selfReport.attachment.Style, "Anxious-Preoccupied");
  assert.equal(rDis.selfReport.attachment.Style, "Dismissive-Avoidant");
  assert.equal(rFear.selfReport.attachment.Style, "Fearful-Avoidant");
  checks += 4;

  console.log(`  ✅ Profiles tested:         ${profiles.length} (EN + ES = ${profiles.length * 2} dossier runs)`);
  console.log(`  ✅ Unique EN summaries:     ${uniqueSummariesEN.size}`);
  console.log(`  ✅ Unique ES summaries:     ${uniqueSummariesES.size}`);
  console.log(`  ✅ All 4 attachment styles classified & verified`);
  console.log(`  ✅ Zero NaN, zero Math.random drift, zero forbidden claims\n`);
  console.log(`RESULTS: ${checks} passed, 0 failed\n`);
}

run().catch((err) => {
  console.error("52-PROFILE MATRIX FAILED:", err);
  process.exit(1);
});
