import assert from "node:assert/strict";
import {
  runNeo120MutationTests,
  runNeo120QualityLab,
} from "@/lib/psychology/neo120-quality-lab";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

console.log("=== Wave 4B IPIP-NEO-120 Quality Laboratory V2 (1,000 Profiles + 9 Mutations) ===");

const lab = runNeo120QualityLab();

check("Generated and audited 1,000 deterministic 120-item profiles across all 9 strata", () => {
  assert.equal(lab.totalProfiles, 1000);
  assert.equal(Object.keys(lab.stratumCounts).length, 9);
  assert.equal(lab.enReportsAudited, 1000);
  assert.equal(lab.esReportsAudited, 250);
  assert.ok(lab.numericalTokensAudited > 5000, `Expected >5000 tokens, got ${lab.numericalTokensAudited}`);
});

check("Zero unrecognized numerical tokens across EN + ES reports", () => {
  assert.equal(lab.unrecognizedTokens, 0, `Sample issues: ${lab.sampleIssues.join(" | ")}`);
});

check("Zero balanced-band misclassifications across all 1,000 profiles", () => {
  assert.equal(lab.balancedMisclassifications, 0, `Sample issues: ${lab.sampleIssues.join(" | ")}`);
});

check("Zero missing evidence references and zero unavailable-as-measured leaks", () => {
  assert.equal(lab.missingEvidenceCount, 0);
  assert.equal(lab.unavailableAsMeasuredCount, 0);
});

check("Zero unsupported population comparisons, accusatory/clinical wording, missing Milkman fields, invalid sculptures, and EN leaks in ES", () => {
  assert.equal(lab.populationClaimHits, 0);
  assert.equal(lab.accusatoryOrClinicalHits, 0, `Sample issues: ${lab.sampleIssues.join(" | ")}`);
  assert.equal(lab.invalidSculptureAssetHits, 0, `Sample issues: ${lab.sampleIssues.join(" | ")}`);
  assert.equal(lab.missingMilkmanFieldHits, 0, `Sample issues: ${lab.sampleIssues.join(" | ")}`);
  assert.equal(lab.crossLanguageLeaks, 0);
  assert.equal(lab.invalidReverseOrTransformHits, 0);
});

check("11/11 intentionally injected NEO-120 defects detected (100% mutation catch rate)", () => {
  const outcomes = runNeo120MutationTests();
  assert.equal(outcomes.length, 11);
  for (const o of outcomes) {
    assert.equal(o.detected, true, `Mutation NOT detected: ${o.name}`);
  }
});

console.log(
  `\nNEO-120 Quality Lab V2 passed: ${passed} assertions (${lab.numericalTokensAudited} numerical tokens audited, 11/11 mutations caught).`
);
