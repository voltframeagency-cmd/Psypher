import assert from "node:assert/strict";
import { runReportQualityLabAudit } from "../lib/psychology/quality-lab";
import { isInternalToolAuthorized } from "../lib/internal-access";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

console.log("=== Psypher 1,000-Profile Report Quality Laboratory Tests ===");

const audit = runReportQualityLabAudit(20261220);

check("Generates exactly 1,000 deterministic synthetic profiles across 9 strata", () => {
  assert.equal(audit.totalProfiles, 1000);
  assert.equal(Object.keys(audit.stratumCounts).length, 9);
  for (const [stratum, count] of Object.entries(audit.stratumCounts)) {
    assert.ok(count >= 40, `Expected >=40 profiles in stratum ${stratum}, got ${count}`);
  }
});

check("Zero contradictions across all 1,000 reports", () => {
  assert.equal(
    audit.metrics.contradictions.count,
    0,
    `Contradictions found: ${JSON.stringify(audit.metrics.contradictions.examples)}`
  );
});

check("Zero unsupported clinical, diagnostic, or legacy marketing claims", () => {
  assert.equal(
    audit.metrics.unsupportedClaims.count,
    0,
    `Unsupported claims found: ${JSON.stringify(audit.metrics.unsupportedClaims.examples)}`
  );
});

check("100% score-to-narrative numeric consistency across all cited percentages", () => {
  assert.equal(audit.metrics.scoreToNarrativeConsistency.matchRate, 1);
  assert.equal(audit.metrics.scoreToNarrativeConsistency.mismatches.length, 0);
});

check("Missing optional data handling passes across all 120 missing-scenario profiles", () => {
  assert.equal(
    audit.metrics.missingDataHandling.passed,
    audit.metrics.missingDataHandling.profilesChecked,
    JSON.stringify(audit.metrics.missingDataHandling.failures)
  );
});

check("100% deterministic byte-identical reproducibility across 40 repeated pairs", () => {
  assert.equal(
    audit.metrics.deterministicReproducibility.byteIdenticalPairs,
    audit.metrics.deterministicReproducibility.pairsChecked
  );
});

check("Recommendation diversity reflects genuine score-grounded branching (playbook2 fixed)", () => {
  assert.ok(
    audit.metrics.recommendationDiversity.uniquePlaybookItems >= 12,
    `Expected >=12 unique playbook items, got ${audit.metrics.recommendationDiversity.uniquePlaybookItems}`
  );
  assert.ok(
    audit.metrics.recommendationDiversity.uniqueExperiments >= 5,
    `Expected >=5 unique interaction experiments, got ${audit.metrics.recommendationDiversity.uniqueExperiments}`
  );
});

check("EN/ES parity holds across 100 stratified profiles with 0 English header leaks", () => {
  const p = audit.metrics.enEsParity;
  assert.equal(p.exactScoreParity, p.profilesChecked);
  assert.equal(p.interactionCountParity, p.profilesChecked);
  assert.equal(p.sectionCountParity, p.profilesChecked);
  assert.equal(p.englishHeaderLeaksInEs, 0);
});

check("Large score deltas diverge substantially more than small score deltas", () => {
  assert.ok(
    audit.metrics.largeDeltaSensitivity.meanJaccardDistance >
      audit.metrics.smallDeltaSensitivity.meanJaccardDistance,
    `Expected large (${audit.metrics.largeDeltaSensitivity.meanJaccardDistance}) > small (${audit.metrics.smallDeltaSensitivity.meanJaccardDistance})`
  );
  assert.ok(
    audit.metrics.largeDeltaSensitivity.meanJaccardDistance >= 0.25,
    `Expected large-delta mean Jaccard distance >= 0.25, got ${audit.metrics.largeDeltaSensitivity.meanJaccardDistance}`
  );
});

check("Internal comparator access gate is strictly closed in production by default", () => {
  assert.equal(isInternalToolAuthorized({ NODE_ENV: "production" }), false);
  assert.equal(isInternalToolAuthorized({ NODE_ENV: "production", PSYPHER_ENABLE_INTERNAL_TOOLS: "false" }), false);
  assert.equal(isInternalToolAuthorized({ NODE_ENV: "production", PSYPHER_ENABLE_INTERNAL_TOOLS: "true" }), true);
  assert.equal(isInternalToolAuthorized({ NODE_ENV: "development" }), true);
});

console.log(`\nReport quality lab tests passed: ${passed} assertions.`);
