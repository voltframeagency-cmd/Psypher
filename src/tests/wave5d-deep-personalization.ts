import assert from "node:assert/strict";
import { scoreIpipNeo120Facets } from "@/lib/psychology/modular/engine";
import {
  buildIpipNeo120Report,
  buildMatchedFacetResponses,
} from "@/lib/psychology/modular/neo120-report";
import { WITHIN_DOMAIN_PATTERN_COPY } from "@/lib/psychology/modular/deep-interpretation-locales";
import { analyzeDomainFacetSpread } from "@/lib/psychology/modular/deep-interpretation";
import { auditSingleNeo120Report } from "@/lib/psychology/neo120-quality-lab";

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

function jaccard(a: string, b: string): number {
  const tok = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^a-záéíóúüñ0-9\s]/gi, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 3)
    );
  const A = tok(a);
  const B = tok(b);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const union = A.size + B.size - inter;
  return union === 0 ? 0 : inter / union;
}

function buildReport(scores: Record<string, number>, locale: "en" | "es") {
  const answers = buildMatchedFacetResponses(scores);
  const snapshot = scoreIpipNeo120Facets(answers);
  return buildIpipNeo120Report(snapshot, locale);
}

console.log("=== Wave 5D Deep Psychological Personalization & Matched-Pair Suite ===");

const BASE_NEUTRAL: Record<string, number> = {
  N1: 50, N2: 50, N3: 50, N4: 50, N5: 50, N6: 50,
  E1: 50, E2: 50, E3: 50, E4: 50, E5: 50, E6: 50,
  O1: 50, O2: 50, O3: 50, O4: 50, O5: 50, O6: 50,
  A1: 50, A2: 50, A3: 50, A4: 50, A5: 50, A6: 50,
  C1: 50, C2: 50, C3: 50, C4: 50, C5: 50, C6: 50,
};

const MATCHED_PAIRS = [
  {
    name: "Conscientiousness 58/100 (Customer A vs Customer B)",
    domain: "CONSCIENTIOUSNESS",
    expectedPatternA: "c_ambition_without_structure",
    expectedPatternB: "c_structure_without_urgency",
    scoresA: { ...BASE_NEUTRAL, C1: 88, C2: 25, C3: 50, C4: 94, C5: 63, C6: 31 },
    scoresB: { ...BASE_NEUTRAL, C1: 50, C2: 94, C3: 81, C4: 31, C5: 56, C6: 38 },
  },
  {
    name: "Extraversion 79/100 (Warm Connector vs Assertive Driver)",
    domain: "EXTRAVERSION",
    expectedPatternA: "e_warm_connector",
    expectedPatternB: "e_assertive_driver",
    scoresA: { ...BASE_NEUTRAL, E1: 100, E2: 100, E3: 50, E4: 75, E5: 50, E6: 100 },
    scoresB: { ...BASE_NEUTRAL, E1: 50, E2: 50, E3: 100, E4: 100, E5: 75, E6: 100 },
  },
  {
    name: "Agreeableness ~58/100 (Caring Challenger vs Guarded Cooperator)",
    domain: "AGREEABLENESS",
    expectedPatternA: "a_caring_challenger",
    expectedPatternB: "a_guarded_cooperator",
    scoresA: { ...BASE_NEUTRAL, A1: 50, A2: 50, A3: 88, A4: 25, A5: 50, A6: 88 },
    scoresB: { ...BASE_NEUTRAL, A1: 25, A2: 50, A3: 50, A4: 88, A5: 75, A6: 63 },
  },
  {
    name: "Openness ~58/100 (Analytical Theorist vs Imaginative Explorer)",
    domain: "OPENNESS",
    expectedPatternA: "o_analytical_theorist",
    expectedPatternB: "o_aesthetic_imaginative",
    scoresA: { ...BASE_NEUTRAL, O1: 31, O2: 31, O3: 63, O4: 63, O5: 94, O6: 69 },
    scoresB: { ...BASE_NEUTRAL, O1: 94, O2: 88, O3: 50, O4: 50, O5: 31, O6: 38 },
  },
  {
    name: "Neuroticism ~50/100 (Anticipatory Sentinel vs Friction Reactive)",
    domain: "NEUROTICISM",
    expectedPatternA: "n_anticipatory_sentinel",
    expectedPatternB: "n_friction_reactive",
    scoresA: { ...BASE_NEUTRAL, N1: 88, N2: 25, N3: 38, N4: 81, N5: 31, N6: 38 },
    scoresB: { ...BASE_NEUTRAL, N1: 44, N2: 94, N3: 44, N4: 44, N5: 44, N6: 31 },
  },
];

for (const pair of MATCHED_PAIRS) {
  check(`Matched pair EN+ES: ${pair.name}`, () => {
    for (const locale of ["en", "es"] as const) {
      const rA = buildReport(pair.scoresA, locale);
      const rB = buildReport(pair.scoresB, locale);

      const dA = rA.domainAnalyses.find((d) => d.domainId === pair.domain)!;
      const dB = rB.domainAnalyses.find((d) => d.domainId === pair.domain)!;
      assert.equal(
        dA.score,
        dB.score,
        `${pair.name} (${locale}): expected identical domain scores, got ${dA.score} vs ${dB.score}`
      );

      const pA = rA.withinDomainPatterns.find((p) => p.domainId === pair.domain)!;
      const pB = rB.withinDomainPatterns.find((p) => p.domainId === pair.domain)!;
      assert.equal(pA.patternId, pair.expectedPatternA);
      assert.equal(pB.patternId, pair.expectedPatternB);
      assert.notEqual(pA.headline, pB.headline);
      assert.notEqual(pA.reflectionQuestion, pB.reflectionQuestion);
      assert.notEqual(pA.whenCostly, pB.whenCostly);
      assert.notEqual(pA.everydayManifestation, pB.everydayManifestation);

      const sim = jaccard(
        `${pA.headline} ${pA.whatPatternSuggests} ${pA.everydayManifestation}`,
        `${pB.headline} ${pB.whatPatternSuggests} ${pB.everydayManifestation}`
      );
      assert.ok(sim < 0.45, `${pair.name} (${locale}): Jaccard similarity too high (${sim.toFixed(3)})`);

      // Quality Lab audit on both profiles
      const audA = auditSingleNeo120Report(rA);
      const audB = auditSingleNeo120Report(rB);
      assert.equal(audA.unrecognizedTokens, 0, JSON.stringify(audA.issues));
      assert.equal(audB.unrecognizedTokens, 0, JSON.stringify(audB.issues));
      assert.equal(audA.accusatoryOrClinicalHits, 0, JSON.stringify(audA.issues));
      assert.equal(audB.accusatoryOrClinicalHits, 0, JSON.stringify(audB.issues));
      assert.equal(audA.populationClaimHits, 0, JSON.stringify(audA.issues));
      assert.equal(audB.populationClaimHits, 0, JSON.stringify(audB.issues));
      assert.equal(audA.crossLanguageLeaks, 0, JSON.stringify(audA.issues));
      assert.equal(audB.crossLanguageLeaks, 0, JSON.stringify(audB.issues));
    }
  });
}

check("Customer A and Customer B receive distinct top Milkman experiments with explicit selectionRationale", () => {
  const rA = buildReport({ ...BASE_NEUTRAL, C1: 88, C2: 25, C3: 50, C4: 94, C5: 63, C6: 31 }, "en");
  const rB = buildReport({ ...BASE_NEUTRAL, C1: 50, C2: 94, C3: 81, C4: 31, C5: 56, C6: 38 }, "en");
  assert.equal(rA.developmentPlaybook[0].id, "exp_lightweight_admin_anchor");
  assert.equal(rB.developmentPlaybook[0].id, "exp_stretch_target_experiment");
  assert.ok(rA.developmentPlaybook[0].selectionRationale?.includes("Ambition Without Structure"));
  assert.ok(rB.developmentPlaybook[0].selectionRationale?.includes("Structure Without Urgency"));
});

check("Equal-score all-50 profile & tied-facet stress tests emit zero false higher/lower claims", () => {
  for (const locale of ["en", "es"] as const) {
    const flat = buildReport(BASE_NEUTRAL, locale);
    for (const p of flat.withinDomainPatterns) {
      assert.equal(p.spreadClass, "flat");
      assert.equal(p.spread, 0);
      const joined = `${p.headline} ${p.whatPatternSuggests} ${p.connectionRationale}`;
      assert.doesNotMatch(
        joined,
        /stands well above|leaning slightly higher|destaca claramente frente a|se inclina ligeramente más alto/i,
        `False contrast emitted on flat ${p.domainId} (${locale}): ${joined}`
      );
    }
    for (const d of flat.domainAnalyses) {
      assert.doesNotMatch(d.summary, /0-point spread from|brecha ajustada de 0/i);
    }
    assert.equal(flat.developmentPlaybook[0].id, "exp_flat_profile_context_log");

    // Tied peaks & troughs check
    const tiedReport = buildReport({ ...BASE_NEUTRAL, C1: 75, C2: 75, C3: 50, C4: 50, C5: 25, C6: 25 }, locale);
    const cDom = tiedReport.domainAnalyses.find((d) => d.domainId === "CONSCIENTIOUSNESS")!;
    const spread = analyzeDomainFacetSpread(cDom.facets);
    assert.deepEqual(spread.highestTied.map((f) => f.facetCode).sort(), ["C1", "C2"]);
    assert.deepEqual(spread.lowestTied.map((f) => f.facetCode).sort(), ["C5", "C6"]);
  }
});

check("Uniform high (88) and uniform low (19) domains route cleanly to uniform patterns", () => {
  const hi = buildReport(
    Object.fromEntries(Object.keys(BASE_NEUTRAL).map((k) => [k, 88])),
    "en"
  );
  const lo = buildReport(
    Object.fromEntries(Object.keys(BASE_NEUTRAL).map((k) => [k, 19])),
    "en"
  );
  assert.ok(hi.withinDomainPatterns.every((p) => p.spreadClass === "flat"));
  assert.ok(lo.withinDomainPatterns.every((p) => p.spreadClass === "flat"));
  assert.equal(hi.withinDomainPatterns.find((p) => p.domainId === "CONSCIENTIOUSNESS")?.patternId, "c_uniform_high");
  assert.equal(lo.withinDomainPatterns.find((p) => p.domainId === "CONSCIENTIOUSNESS")?.patternId, "c_uniform_low");
  assert.equal(lo.withinDomainPatterns.find((p) => p.domainId === "NEUROTICISM")?.patternId, "n_steady_floor");
});

check("Zero duplicate headlines across all 44 distinct within-domain patterns per language", () => {
  for (const locale of ["en", "es"] as const) {
    const entries = Object.entries(WITHIN_DOMAIN_PATTERN_COPY[locale]);
    assert.ok(entries.length >= 44, `Expected >=44 patterns for ${locale}, got ${entries.length}`);
    const seen = new Set<string>();
    for (const [id, copy] of entries) {
      assert.ok(!seen.has(copy.headline), `Duplicate headline in ${locale} for ${id}: ${copy.headline}`);
      seen.add(copy.headline);
    }
  }
});

console.log(`\nWave 5D Deep Personalization suite passed: ${passed} assertions.`);
