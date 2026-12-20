import assert from "node:assert/strict";
import {
  IPIP_NEO_120_ITEMS,
  IPIP_NEO_120_METADATA,
} from "@/lib/psychology/modular/ipip-neo-120";
import type { IpipNeo120FacetSnapshot } from "@/lib/psychology/modular/engine";
import {
  SYNTHETIC_NEO120_PERSONAS,
  buildIpipNeo120Report,
  buildPersonaNeo120Report,
  neo120BandOf,
} from "@/lib/psychology/modular/neo120-report";
import {
  FACET_COPY_EN,
  FACET_COPY_ES,
  NEO120_LOCALIZATION_STATUS,
  NEO120_THRESHOLD_CONVENTIONS,
} from "@/lib/psychology/modular/neo120-locales";

const IPIP_NEO_120_FACET_DEFS = Array.from(
  new Map(
    IPIP_NEO_120_ITEMS.map((item) => [
      item.facetCode,
      { code: item.facetCode, label: item.facetLabel, domain: item.domain },
    ])
  ).values()
);

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${label}`);
}

const POPULATION_RELATIVE_RE =
  /\b(earlier than peers|more than most|higher than average|relative to peers|than others|better than|worse than|superior to)\b/i;

const ENGLISH_LEAK_RE =
  /\b(Your highest domain|Across 30 facets|Insufficient information|Unavailable until|Peak facets:|Strength:|Blind spot:|Warmth-first entry|Directive pacing|Deliberate pre-check|Risk-alert lens|Raw linear 0–100 scale transformation)\b/i;

function makeUniformSnapshot(score: number | null): IpipNeo120FacetSnapshot {
  const domains = ["NEUROTICISM", "EXTRAVERSION", "OPENNESS", "AGREEABLENESS", "CONSCIENTIOUSNESS"].map(
    (id) => ({
      id,
      label: id,
      status: score === null ? ("insufficient_information" as const) : ("directly_assessed" as const),
      score,
      answeredCount: score === null ? 0 : 24,
      expectedCount: 24,
      completionRatio: score === null ? 0 : 1,
    })
  );
  const facets = IPIP_NEO_120_FACET_DEFS.map((def) => ({
    facetCode: def.code,
    facetLabel: def.label,
    domain: def.domain,
    status: score === null ? ("insufficient_information" as const) : ("directly_assessed" as const),
    score,
    rawMean: score === null ? null : Number((1 + (score / 100) * 4).toFixed(2)),
    answeredCount: score === null ? 0 : 4,
    expectedCount: 4,
  }));
  return {
    instrumentId: IPIP_NEO_120_METADATA.instrumentId,
    version: IPIP_NEO_120_METADATA.version,
    scoringKeyVersion: IPIP_NEO_120_METADATA.scoringKeyVersion,
    scaleType: "raw_linear_percentage_non_normative",
    normativePercentilesAvailable: false,
    scaleDisclaimer: IPIP_NEO_120_METADATA.scaleDisclaimer,
    domains,
    facets,
    invalidItems: [],
    overallStatus: score === null ? "insufficient_information" : "complete",
    reproducibilityDigest: `TEST-${score ?? "NULL"}`,
  };
}

console.log("=== Wave 4B NEO-120 Balanced Precision & Complete EN/ES Localization Suite ===");

check("Threshold conventions and localization status are explicitly separated and documented", () => {
  assert.equal(NEO120_THRESHOLD_CONVENTIONS.lowMaxInclusive, 35);
  assert.equal(NEO120_THRESHOLD_CONVENTIONS.balancedMinInclusive, 36);
  assert.equal(NEO120_THRESHOLD_CONVENTIONS.balancedMaxInclusive, 64);
  assert.equal(NEO120_THRESHOLD_CONVENTIONS.highMinInclusive, 65);
  assert.equal(NEO120_THRESHOLD_CONVENTIONS.basis, "interpretive_raw_scale_convention");
  assert.equal(NEO120_LOCALIZATION_STATUS.instrumentTranslated.es, "experimental_unvalidated");
  assert.equal(NEO120_LOCALIZATION_STATUS.nativeEditorialReview.es, "pending");
});

check("All 30 facets have distinct Low, Balanced, and High strengths & blind spots in EN and ES", () => {
  assert.equal(IPIP_NEO_120_FACET_DEFS.length, 30);
  for (const def of IPIP_NEO_120_FACET_DEFS) {
    for (const [localeName, dict] of [
      ["en", FACET_COPY_EN],
      ["es", FACET_COPY_ES],
    ] as const) {
      const c = dict[def.code];
      assert.ok(c, `Missing ${localeName} copy for facet ${def.code}`);
      assert.ok(c.label.trim().length > 0, `Empty ${localeName} label for ${def.code}`);
      assert.notEqual(
        c.strengthBalanced,
        c.strengthHigh,
        `${def.code} (${localeName}): balanced strength must differ from high strength`
      );
      assert.notEqual(
        c.strengthBalanced,
        c.strengthLow,
        `${def.code} (${localeName}): balanced strength must differ from low strength`
      );
      assert.notEqual(
        c.blindSpotBalanced,
        c.blindSpotHigh,
        `${def.code} (${localeName}): balanced blind spot must differ from high blind spot`
      );
      assert.notEqual(
        c.blindSpotBalanced,
        c.blindSpotLow,
        `${def.code} (${localeName}): balanced blind spot must differ from low blind spot`
      );
      assert.notEqual(c.balanced, c.high);
      assert.notEqual(c.balanced, c.low);
      if (localeName === "es") {
        assert.notEqual(c.high, FACET_COPY_EN[def.code].high, `${def.code} ES high matches EN`);
        assert.notEqual(c.balanced, FACET_COPY_EN[def.code].balanced, `${def.code} ES balanced matches EN`);
        assert.notEqual(c.low, FACET_COPY_EN[def.code].low, `${def.code} ES low matches EN`);
      }
    }
  }
});

check("Representative scores (0,25,35,36,40,50,60,64,65,75,100) + null map cleanly across all 30 facets", () => {
  const scores: Array<[number | null, "low" | "balanced" | "high" | "insufficient_information"]> = [
    [0, "low"],
    [25, "low"],
    [35, "low"],
    [36, "balanced"],
    [40, "balanced"],
    [50, "balanced"],
    [60, "balanced"],
    [64, "balanced"],
    [65, "high"],
    [75, "high"],
    [100, "high"],
    [null, "insufficient_information"],
  ];

  for (const locale of ["en", "es"] as const) {
    const reportsByScore = new Map<number | null, ReturnType<typeof buildIpipNeo120Report>>();
    for (const [score, expectedBand] of scores) {
      assert.equal(neo120BandOf(score), expectedBand);
      const report = buildIpipNeo120Report(makeUniformSnapshot(score), locale);
      reportsByScore.set(score, report);
      assert.equal(report.facetAnalyses.length, 30);
      for (const f of report.facetAnalyses) {
        assert.equal(f.band, expectedBand, `${locale} ${f.facetCode}@${score} band mismatch`);
        if (score === null) {
          assert.equal(f.score, null);
          assert.equal(f.evidence.provenance, "insufficient_information");
        } else {
          assert.equal(f.score, score);
          assert.equal(f.evidence.provenance, "directly_assessed");
        }
      }
    }

    const rLow = reportsByScore.get(25)!;
    const r40 = reportsByScore.get(40)!;
    const r60 = reportsByScore.get(60)!;
    const rHigh = reportsByScore.get(75)!;
    for (let i = 0; i < 30; i++) {
      assert.equal(r40.facetAnalyses[i].strength, r60.facetAnalyses[i].strength);
      assert.notEqual(r40.facetAnalyses[i].strength, rHigh.facetAnalyses[i].strength);
      assert.notEqual(r40.facetAnalyses[i].strength, rLow.facetAnalyses[i].strength);
      assert.notEqual(r40.facetAnalyses[i].blindSpot, rHigh.facetAnalyses[i].blindSpot);
      assert.notEqual(r40.facetAnalyses[i].blindSpot, rLow.facetAnalyses[i].blindSpot);
    }

    const r35 = reportsByScore.get(35)!;
    const r36 = reportsByScore.get(36)!;
    const r64 = reportsByScore.get(64)!;
    const r65 = reportsByScore.get(65)!;
    assert.equal(r35.facetAnalyses[0].band, "low");
    assert.equal(r36.facetAnalyses[0].band, "balanced");
    assert.equal(r64.facetAnalyses[0].band, "balanced");
    assert.equal(r65.facetAnalyses[0].band, "high");
  }
});

check("Zero unsupported population-relative or moral-superiority claims in EN copy", () => {
  for (const def of IPIP_NEO_120_FACET_DEFS) {
    const c = FACET_COPY_EN[def.code];
    for (const field of Object.values(c)) {
      assert.doesNotMatch(
        field,
        POPULATION_RELATIVE_RE,
        `Found population-relative claim in ${def.code}: "${field}"`
      );
    }
  }
  for (const p of SYNTHETIC_NEO120_PERSONAS) {
    const { report } = buildPersonaNeo120Report(p.id, "en");
    const blob = [
      report.executiveSummary,
      ...report.domainAnalyses.map((d) => d.summary),
      ...report.mixedTraitInteractions.map((i) => `${i.title} ${i.observation} ${i.strength} ${i.blindSpot}`),
      ...report.communicationPreferences,
      ...report.decisionReflections,
    ].join("\n");
    assert.doesNotMatch(blob, POPULATION_RELATIVE_RE, `Population claim in persona ${p.id}`);
  }
});

check("All 7 synthetic editorial personas render complete Spanish reports with zero English leaks", () => {
  assert.equal(SYNTHETIC_NEO120_PERSONAS.length, 7);
  for (const p of SYNTHETIC_NEO120_PERSONAS) {
    assert.equal(p.isSyntheticEditorialExample, true);
    const { report } = buildPersonaNeo120Report(p.id, "es");
    assert.equal(report.locale, "es");
    const esText = [
      report.executiveSummary,
      report.scaleDisclaimer,
      report.thresholdDisclosure,
      ...report.domainAnalyses.map((d) => `${d.label} ${d.summary}`),
      ...report.facetAnalyses.map((f) => `${f.facetLabel} ${f.interpretation} ${f.strength} ${f.blindSpot}`),
      ...report.mixedTraitInteractions.map(
        (i) => `${i.title} ${i.observation} ${i.strength} ${i.blindSpot} ${i.communicationNote} ${i.decisionReflection}`
      ),
      ...report.communicationPreferences,
      ...report.decisionReflections,
      ...report.developmentPlaybook.map(
        (e) => `${e.title} ${e.activity} ${e.timeCommitment} ${e.observableOutcome} ${e.reflectionQuestion} ${e.whenUnsuitable}`
      ),
    ].join("\n");
    assert.doesNotMatch(esText, ENGLISH_LEAK_RE, `English leak detected in ES persona ${p.id}`);
  }

  const missingEs = buildIpipNeo120Report(makeUniformSnapshot(null), "es");
  const missingBlob = [
    missingEs.executiveSummary,
    ...missingEs.domainAnalyses.map((d) => d.summary),
    ...missingEs.facetAnalyses.map((f) => `${f.interpretation} ${f.strength} ${f.blindSpot}`),
    ...missingEs.communicationPreferences,
    ...missingEs.decisionReflections,
  ].join("\n");
  assert.doesNotMatch(missingBlob, ENGLISH_LEAK_RE, "English leak detected in ES missing-data report");
});

console.log(`\nNEO-120 balanced precision & localization tests passed: ${passed} assertions.`);
