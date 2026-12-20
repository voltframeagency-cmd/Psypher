import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  asFiniteNumber,
  formatScorePct,
  getDimensionProvenance,
  hasMeasuredBfi,
} from "../lib/psychology/provenance";
import { ReportEngine } from "../lib/psychology/engine";
import { PsychologyEngine, type HybridReport } from "../lib/psychology/scoring";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

console.log("=== Provenance & Zero-Safe Fallback Regression Tests ===");

check("asFiniteNumber preserves 0 and rejects null/undefined/NaN", () => {
  assert.equal(asFiniteNumber(0), 0);
  assert.equal(formatScorePct(0), "0%");
  assert.equal(asFiniteNumber(null), null);
  assert.equal(asFiniteNumber(undefined), null);
  assert.equal(asFiniteNumber(NaN), null);
  assert.equal(asFiniteNumber(Infinity), null);
  assert.equal(formatScorePct(undefined), "—");
});

check("Legitimate 0 scores survive full report provenance evaluation", () => {
  const zeroReport: HybridReport = {
    selfReport: {
      bfi: { Openness: 0, Conscientiousness: 0, Extraversion: 0, Agreeableness: 0, Neuroticism: 0 },
      darkTriad: { Machiavellianism: 0, Narcissism: 0, Psychopathy: 0 },
      attachment: { Style: "Dismissive-Avoidant", Security: 0 },
      cognitiveWiring: "ISTP",
    },
    linguistic: {
      cognitiveComplexity: 0,
      emotionalTone: 0,
      socialOrientation: 0,
      certaintlyLanguage: 0,
      tentativeLanguage: 100,
      powerLanguage: 0,
      affiliationLanguage: 0,
      analyticalThinking: 0,
      authenticityScore: 0,
      cloakingScore: 0,
      wordCount: 150,
      avgSentenceLength: 10,
      vocabularyRichness: 50,
    },
    congruency: [
      {
        dimension: "Extraversion",
        selfReportScore: 0,
        linguisticScore: 0,
        discrepancy: 0,
        direction: "aligned",
        interpretation: "Aligned",
        evidenceSnippets: [],
      },
    ],
    cognitive: { Type: "ISTP Virtuoso", Functions: {} },
    schwartz: { Power: 0, Achievement: 0 },
    resilience: { Overall: 0 },
    hasTextSample: true,
    overallCongruencyScore: 0,
    completionMetrics: {
      answeredCount: 54,
      expectedCount: 54,
      missingCount: 0,
      completionRate: 100,
      neutralRatio: 0,
      extremeRatio: 100,
    },
    measurementProvenance: {
      bfi2s: "measured",
      darkTriad: "measured",
      attachment: "measured",
      responseFraming: "measured_text_sample",
      cognitiveWiring: "derived_from_bfi",
      schwartzProxy: "derived_heuristic",
      resilienceIndex: "derived_from_bfi",
      pressureContrast: "illustrative_contrast",
    },
  };

  assert.equal(hasMeasuredBfi(zeroReport), true);
  assert.equal(getDimensionProvenance(zeroReport, "bigFive").status, "directly_assessed");
  assert.equal(getDimensionProvenance(zeroReport, "congruency").status, "derived_interpretation");
  assert.equal(getDimensionProvenance(zeroReport, "cognitiveWiring").status, "derived_interpretation");
  assert.equal(getDimensionProvenance(zeroReport, "schwartz").status, "derived_interpretation");
  assert.equal(getDimensionProvenance(zeroReport, "pressureContrast").status, "illustrative_model");
});

check("Missing responses and omitted scenarios classify as insufficient_information", () => {
  const emptyReport: HybridReport = {
    selfReport: {
      bfi: {},
      darkTriad: {},
      attachment: { Style: "", Security: 0 },
      cognitiveWiring: "",
    },
    linguistic: null,
    congruency: null,
    cognitive: null,
    schwartz: null,
    resilience: null,
    hasTextSample: false,
    overallCongruencyScore: null,
    completionMetrics: {
      answeredCount: 3,
      expectedCount: 54,
      missingCount: 51,
      completionRate: 6,
      neutralRatio: 0,
      extremeRatio: 0,
    },
  };

  assert.equal(hasMeasuredBfi(emptyReport), false);
  assert.equal(getDimensionProvenance(emptyReport, "bigFive").status, "insufficient_information");
  assert.equal(getDimensionProvenance(emptyReport, "darkTriad").status, "insufficient_information");
  assert.equal(getDimensionProvenance(emptyReport, "attachment").status, "insufficient_information");
  assert.equal(getDimensionProvenance(emptyReport, "responseFraming").status, "insufficient_information");
  assert.equal(getDimensionProvenance(emptyReport, "congruency").status, "insufficient_information");
  assert.equal(getDimensionProvenance(emptyReport, "cognitiveWiring").status, "insufficient_information");
  assert.equal(getDimensionProvenance(emptyReport, "schwartz").status, "insufficient_information");
  assert.equal(getDimensionProvenance(emptyReport, "vocational").status, "insufficient_information");
});

check("ReportEngine never fabricates INTJ when cognitiveWiring is absent", () => {
  const report = PsychologyEngine.generateHybridReport({ 1: 3, 2: 3, 3: 3 });
  report.selfReport.cognitiveWiring = "";
  const summary = ReportEngine.generateDeterministicExecutiveSummary(report, "en");
  assert.doesNotMatch(summary, /\bINTJ\b/);
  assert.match(summary, /Insufficient data/i);
});

check("Source files contain zero unsafe || 50, || 78, or || 'INTJ' fallbacks", () => {
  const targets = [
    "src/app/report/page.tsx",
    "src/components/report/ArchitectureRadar.tsx",
    "src/components/report/SchwartzCircumplex.tsx",
    "src/lib/psychology/engine.ts",
  ];
  for (const rel of targets) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    assert.doesNotMatch(content, /\|\|\s*50\b/, `Found unsafe '|| 50' in ${rel}`);
    assert.doesNotMatch(content, /\|\|\s*78\b/, `Found unsafe '|| 78' in ${rel}`);
    assert.doesNotMatch(content, /\|\|\s*["']INTJ["']/, `Found unsafe '|| "INTJ"' in ${rel}`);
  }
});

console.log(`\nProvenance & fallback tests passed: ${passed} assertions.`);
