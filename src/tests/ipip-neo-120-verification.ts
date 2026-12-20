import assert from "node:assert/strict";
import {
  IPIP_NEO_120_ITEMS,
  IPIP_NEO_120_METADATA,
} from "../lib/psychology/modular/ipip-neo-120";
import { scoreIpipNeo120Facets } from "../lib/psychology/modular/engine";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

console.log("=== Independent IPIP-NEO-120 Known-Answer & 30-Facet Isolation Suite ===");

check("Structural invariants: 120 unique items, 5 domains × 24, 30 facets × 4, 65+ / 55-", () => {
  assert.equal(IPIP_NEO_120_ITEMS.length, 120);
  assert.equal(IPIP_NEO_120_METADATA.itemCount, 120);
  assert.equal(IPIP_NEO_120_METADATA.normativePercentilesAvailable, false);
  assert.equal(new Set(IPIP_NEO_120_ITEMS.map((i) => i.id)).size, 120);
  assert.equal(new Set(IPIP_NEO_120_ITEMS.map((i) => i.itemNumber)).size, 120);

  const plusCount = IPIP_NEO_120_ITEMS.filter((i) => i.keyed === "+").length;
  const minusCount = IPIP_NEO_120_ITEMS.filter((i) => i.keyed === "-").length;
  assert.equal(plusCount, 65);
  assert.equal(minusCount, 55);

  const byDomain = new Map<string, number>();
  const byFacet = new Map<string, number>();
  for (const item of IPIP_NEO_120_ITEMS) {
    byDomain.set(item.domain, (byDomain.get(item.domain) ?? 0) + 1);
    byFacet.set(item.facetCode, (byFacet.get(item.facetCode) ?? 0) + 1);
  }
  assert.equal(byDomain.size, 5);
  assert.equal(byFacet.size, 30);
  for (const count of byDomain.values()) assert.equal(count, 24);
  for (const count of byFacet.values()) assert.equal(count, 4);
});

check("Minimum fixture (all keyed-low) produces 0% / mean 1.00 across all 5 domains & 30 facets", () => {
  const answers: Record<string, number> = {};
  for (const it of IPIP_NEO_120_ITEMS) answers[it.id] = it.keyed === "+" ? 1 : 5;
  const snap = scoreIpipNeo120Facets(answers);
  assert.equal(snap.overallStatus, "complete");
  for (const d of snap.domains) assert.equal(d.score, 0);
  for (const f of snap.facets) {
    assert.equal(f.score, 0);
    assert.equal(f.rawMean, 1);
    assert.equal(f.status, "directly_assessed");
  }
});

check("Maximum fixture (all keyed-high) produces 100% / mean 5.00 across all 5 domains & 30 facets", () => {
  const answers: Record<string, number> = {};
  for (const it of IPIP_NEO_120_ITEMS) answers[it.id] = it.keyed === "+" ? 5 : 1;
  const snap = scoreIpipNeo120Facets(answers);
  assert.equal(snap.overallStatus, "complete");
  for (const d of snap.domains) assert.equal(d.score, 100);
  for (const f of snap.facets) {
    assert.equal(f.score, 100);
    assert.equal(f.rawMean, 5);
  }
});

check("Neutral fixture (all 3s) produces 50% / mean 3.00 across all 5 domains & 30 facets", () => {
  const answers: Record<string, number> = {};
  for (const it of IPIP_NEO_120_ITEMS) answers[it.id] = 3;
  const snap = scoreIpipNeo120Facets(answers);
  assert.equal(snap.overallStatus, "complete");
  for (const d of snap.domains) assert.equal(d.score, 50);
  for (const f of snap.facets) {
    assert.equal(f.score, 50);
    assert.equal(f.rawMean, 3);
  }
});

check("Independent 30-facet isolation: maxing each single facet shifts only itself (100%) and parent domain (58%)", () => {
  const facetCodes = Array.from(new Set(IPIP_NEO_120_ITEMS.map((i) => i.facetCode)));
  assert.equal(facetCodes.length, 30);

  for (const targetFacet of facetCodes) {
    const answers: Record<string, number> = {};
    let targetDomain = "";
    for (const it of IPIP_NEO_120_ITEMS) {
      if (it.facetCode === targetFacet) {
        targetDomain = it.domain;
        answers[it.id] = it.keyed === "+" ? 5 : 1;
      } else {
        answers[it.id] = 3;
      }
    }
    const snap = scoreIpipNeo120Facets(answers);
    for (const f of snap.facets) {
      assert.equal(
        f.score,
        f.facetCode === targetFacet ? 100 : 50,
        `Facet isolation failed for ${targetFacet} -> ${f.facetCode}`
      );
    }
    // Parent domain: (20 * 3 + 4 * 5) / 24 = 80/24 = 3.3333 -> ((3.3333 - 1)/4)*100 = 58.33 -> 58
    for (const d of snap.domains) {
      assert.equal(
        d.score,
        d.id === targetDomain ? 58 : 50,
        `Domain isolation failed for ${targetFacet} -> ${d.id}`
      );
    }
  }
});

check("Missing, invalid, and partial submissions never impute neutral midpoints", () => {
  const e1Items = IPIP_NEO_120_ITEMS.filter((i) => i.facetCode === "E1").slice(0, 3);
  const answers: Record<string, number> = {
    unknown_item: 4,
    neo_n1_1: 0, // invalid low
    neo_n1_2: 6, // invalid high
    neo_n1_3: 5,
    neo_n1_4: 5, // only 2 valid of 4 -> insufficient_information
    [e1Items[0].id]: e1Items[0].keyed === "+" ? 5 : 1,
    [e1Items[1].id]: e1Items[1].keyed === "+" ? 5 : 1,
    [e1Items[2].id]: e1Items[2].keyed === "+" ? 5 : 1, // 3 valid of 4 keyed-high -> directly_assessed (100%)
  };
  const snap = scoreIpipNeo120Facets(answers);
  assert.deepEqual(snap.invalidItems.sort(), ["neo_n1_1", "neo_n1_2", "unknown_item"]);
  assert.equal(snap.overallStatus, "insufficient_information");

  const n1 = snap.facets.find((f) => f.facetCode === "N1")!;
  assert.equal(n1.status, "insufficient_information");
  assert.equal(n1.score, null);
  assert.equal(n1.answeredCount, 2);

  const e1 = snap.facets.find((f) => f.facetCode === "E1")!;
  assert.equal(e1.status, "directly_assessed");
  assert.equal(e1.score, 100);
  assert.equal(e1.answeredCount, 3);
});

check("ORI-reconciled neo_o6_2 uses exact published wording ('right or wrong')", () => {
  const o6_2 = IPIP_NEO_120_ITEMS.find((i) => i.id === "neo_o6_2")!;
  assert.equal(o6_2.prompt, "Believe that there is no absolute right or wrong");
});

console.log(`\nIPIP-NEO-120 independent verification passed: ${passed} assertions.`);
