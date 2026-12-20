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
  scoreModularResponses,
  type MinimalStorageAdapter,
} from "../lib/psychology/modular/engine";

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

console.log(`\nModular psychometrics tests passed: ${passed} assertions.`);
