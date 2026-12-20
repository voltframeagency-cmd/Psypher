import assert from "node:assert/strict";
import { isModularExperimentalEnabled } from "../lib/psychology/modular/flags";
import {
  MODULAR_REGISTRY,
  canReuseResponses,
} from "../lib/psychology/modular/registry";
import {
  clearModuleProgress,
  loadModuleProgress,
  saveModuleProgress,
  scoreIpipNeo120Facets,
  scoreModularResponses,
  type MinimalStorageAdapter,
} from "../lib/psychology/modular/engine";
import {
  IPIP_NEO_120_ITEMS,
  IPIP_NEO_120_METADATA,
} from "../lib/psychology/modular/ipip-neo-120";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

function makeMemoryStorage(): MinimalStorageAdapter {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); },
    removeItem: (k) => { map.delete(k); },
  };
}

console.log("=== Experimental Modular Psychometrics Tests ===");

check("Feature flag is strictly disabled in production", () => {
  assert.equal(
    isModularExperimentalEnabled({
      NODE_ENV: "production",
      NEXT_PUBLIC_PSYPHER_MODULAR_EXPERIMENTAL: "true",
    }),
    false
  );
  assert.equal(
    isModularExperimentalEnabled({
      NODE_ENV: "development",
      NEXT_PUBLIC_PSYPHER_MODULAR_EXPERIMENTAL: "false",
    }),
    false
  );
  assert.equal(
    isModularExperimentalEnabled({
      NODE_ENV: "development",
      NEXT_PUBLIC_PSYPHER_MODULAR_EXPERIMENTAL: "true",
    }),
    true
  );
});

check("IPIP-50 responses cannot be blindly reused inside IPIP-NEO-120", () => {
  assert.equal(canReuseResponses("ipip-50-v1", "ipip-neo-120-v1"), false);
  assert.equal(canReuseResponses("ipip-neo-120-v1", "ipip-50-v1"), false);
  assert.equal(MODULAR_REGISTRY["ipip-50-v1"].licenseStatus, "public_domain");
  assert.equal(MODULAR_REGISTRY["ipip-neo-120-v1"].licenseStatus, "public_domain");
});

check("Full IPIP-50 scoring applies reverse keys accurately and produces deterministic digest", () => {
  const responses: Record<string, number> = {};
  const ext = MODULAR_REGISTRY["ipip-50-v1"].dimensions.find((d) => d.id === "EXTRAVERSION")!;
  ext.plusItems.forEach((k) => (responses[k] = 5));
  ext.minusItems.forEach((k) => (responses[k] = 1)); // reversed -> 5 => 100%

  const s1 = scoreModularResponses("ipip-50-v1", responses);
  const s2 = scoreModularResponses("ipip-50-v1", responses);
  assert.equal(s1.overallStatus, "partial");
  assert.equal(s1.dimensions.find((d) => d.id === "EXTRAVERSION")!.score, 100);
  assert.equal(s1.dimensions.find((d) => d.id === "AGREEABLENESS")!.status, "insufficient_information");
  assert.equal(s1.dimensions.find((d) => d.id === "AGREEABLENESS")!.score, null);
  assert.equal(s1.reproducibilityDigest, s2.reproducibilityDigest);
});

check("Out-of-range and unknown items are rejected without midpoint imputation", () => {
  const snap = scoreModularResponses("ipip-50-v1", {
    ipip50_e_1: 99,
    ipip50_e_2: 0,
    unknown_key: 3,
  });
  assert.deepEqual(snap.invalidItems.sort(), ["ipip50_e_1", "ipip50_e_2", "unknown_key"]);
  assert.equal(snap.overallStatus, "insufficient_information");
  for (const dim of snap.dimensions) {
    assert.equal(dim.score, null);
  }
});

check("Progress save/load/clear round-trip respects module version", () => {
  const storage = makeMemoryStorage();
  saveModuleProgress("ipip-50-v1", { ipip50_e_1: 4, ipip50_e_2: 2 }, storage);
  const loaded = loadModuleProgress("ipip-50-v1", storage);
  assert.ok(loaded);
  assert.equal(loaded.responses.ipip50_e_1, 4);
  assert.equal(loaded.moduleVersion, MODULAR_REGISTRY["ipip-50-v1"].version);
  clearModuleProgress("ipip-50-v1", storage);
  assert.equal(loadModuleProgress("ipip-50-v1", storage), null);
});

check("IPIP-NEO-120 authoritative bank has 120 items, 5 domains × 24, 30 facets × 4, 65+/55- keys", () => {
  assert.equal(IPIP_NEO_120_ITEMS.length, 120);
  assert.equal(IPIP_NEO_120_METADATA.normativePercentilesAvailable, false);
  assert.equal(new Set(IPIP_NEO_120_ITEMS.map((i) => i.id)).size, 120);
  const byDomain = new Map<string, number>();
  const byFacet = new Map<string, number>();
  let plus = 0;
  let minus = 0;
  for (const item of IPIP_NEO_120_ITEMS) {
    byDomain.set(item.domain, (byDomain.get(item.domain) ?? 0) + 1);
    byFacet.set(item.facetCode, (byFacet.get(item.facetCode) ?? 0) + 1);
    if (item.keyed === "+") plus++;
    else minus++;
  }
  assert.equal(byDomain.size, 5);
  for (const c of byDomain.values()) assert.equal(c, 24);
  assert.equal(byFacet.size, 30);
  for (const c of byFacet.values()) assert.equal(c, 4);
  assert.equal(plus, 65);
  assert.equal(minus, 55);
});

check("IPIP-NEO-120 facet scorer handles reverse keys, all-5s/all-1s, and missing data safely", () => {
  const targeted: Record<string, number> = {};
  for (const item of IPIP_NEO_120_ITEMS) {
    if (item.facetCode === "N1") targeted[item.id] = item.keyed === "+" ? 5 : 1; // 100
    else if (item.facetCode === "N2") targeted[item.id] = item.keyed === "+" ? 1 : 5; // 0
    else if (item.facetCode === "C1") {
      // Only 2 of 4 answered -> insufficient_information (null, never 50!)
      if (item.id.endsWith("_1") || item.id.endsWith("_2")) targeted[item.id] = 4;
    }
  }
  const snap = scoreIpipNeo120Facets(targeted);
  assert.equal(snap.scaleType, "raw_linear_percentage_non_normative");
  assert.equal(snap.normativePercentilesAvailable, false);
  const n1 = snap.facets.find((f) => f.facetCode === "N1")!;
  const n2 = snap.facets.find((f) => f.facetCode === "N2")!;
  const c1 = snap.facets.find((f) => f.facetCode === "C1")!;
  assert.equal(n1.score, 100);
  assert.equal(n2.score, 0);
  assert.equal(c1.status, "insufficient_information");
  assert.equal(c1.score, null);
});

check("IPIP-NEO-120 all-high vs all-low responses stay symmetric around reverse keys", () => {
  const maxPos: Record<string, number> = {};
  const minPos: Record<string, number> = {};
  for (const item of IPIP_NEO_120_ITEMS) {
    maxPos[item.id] = item.keyed === "+" ? 5 : 1;
    minPos[item.id] = item.keyed === "+" ? 1 : 5;
  }
  const sMax = scoreIpipNeo120Facets(maxPos);
  const sMin = scoreIpipNeo120Facets(minPos);
  assert.equal(sMax.overallStatus, "complete");
  assert.equal(sMin.overallStatus, "complete");
  for (const d of sMax.domains) assert.equal(d.score, 100);
  for (const d of sMin.domains) assert.equal(d.score, 0);
  assert.notEqual(sMax.reproducibilityDigest, sMin.reproducibilityDigest);
});

console.log(`\nModular psychometrics tests passed: ${passed} assertions.`);
