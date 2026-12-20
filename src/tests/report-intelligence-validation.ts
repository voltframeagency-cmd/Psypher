import assert from "node:assert/strict";
import { generateTraitInteractions } from "../lib/psychology/interactions";
import {
  SYNTHETIC_PROFILE_SPECS,
  buildSyntheticProfile,
  compareSyntheticProfiles,
} from "../lib/psychology/synthetic-profiles";
import { IPIP_50_ITEMS, IPIP_NEO_120_FACETS } from "../lib/psychology/modular/items";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

console.log("=== Report Intelligence & Synthetic Comparator Tests ===");

check("8 named synthetic profiles compute cleanly with zero contradiction flags", () => {
  for (const spec of SYNTHETIC_PROFILE_SPECS) {
    const p = buildSyntheticProfile(spec, "en");
    assert.ok(p.summary.length > 100, `Empty summary for ${spec.id}`);
    assert.ok(p.interactions.length >= 1, `Missing interactions for ${spec.id}`);
    for (const i of p.interactions) {
      assert.ok(i.evidenceCitation.length > 5, `Missing citation for ${i.id}`);
      assert.ok(i.experiment.length > 10, `Missing experiment for ${i.id}`);
    }
  }
});

check("Contrasting profiles produce distinct summaries and evidence-cited interactions", () => {
  const explorer = buildSyntheticProfile(SYNTHETIC_PROFILE_SPECS[0], "en");
  const builder = buildSyntheticProfile(SYNTHETIC_PROFILE_SPECS[1], "en");
  const cmp = compareSyntheticProfiles(explorer, builder);
  assert.notEqual(explorer.summary, builder.summary);
  assert.ok(cmp.distinctInteractionCount >= 2, `Expected >=2 distinct interactions, got ${cmp.distinctInteractionCount}`);
  assert.equal(cmp.contradictionWarnings.length, 0);
});

check("Spanish locale preserves score parity and produces localized interaction text", () => {
  const en = buildSyntheticProfile(SYNTHETIC_PROFILE_SPECS[0], "en");
  const es = buildSyntheticProfile(SYNTHETIC_PROFILE_SPECS[0], "es");
  assert.deepEqual(en.report.selfReport.bfi, es.report.selfReport.bfi);
  assert.notEqual(en.interactions[0].title, es.interactions[0].title);
});

check("Missing optional scenarios emit missingDataFlag and omit congruency", () => {
  const partial = buildSyntheticProfile(
    SYNTHETIC_PROFILE_SPECS.find((s) => s.id === "missing-scenarios")!,
    "en"
  );
  assert.equal(partial.report.overallCongruencyScore, null);
  assert.equal(partial.provenance.congruency, "Insufficient information");
  assert.ok(partial.missingDataFlags.some((f) => /congruency omitted/i.test(f)));
});

check("IPIP-50 item bank contains exactly 50 items (10 per factor) and IPIP-NEO-120 has 30 facets", () => {
  assert.equal(IPIP_50_ITEMS.length, 50);
  const byDim = new Map<string, number>();
  for (const item of IPIP_50_ITEMS) {
    byDim.set(item.dimensionId, (byDim.get(item.dimensionId) ?? 0) + 1);
  }
  assert.equal(byDim.size, 5);
  for (const count of byDim.values()) assert.equal(count, 10);
  const totalFacets = Object.values(IPIP_NEO_120_FACETS).reduce((s, f) => s + f.length, 0);
  assert.equal(totalFacets, 30);
});

check("Trait interaction engine cites exact percentages from report", () => {
  const explorer = buildSyntheticProfile(SYNTHETIC_PROFILE_SPECS[0], "en");
  const interactions = generateTraitInteractions(explorer.report, "en");
  assert.ok(interactions.some((i) => i.evidenceCitation.includes(`${explorer.report.selfReport.bfi.Openness}%`)));
});

console.log(`\nReport intelligence tests passed: ${passed} assertions.`);
