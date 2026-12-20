import {
  IPIP_NEO_120_ITEMS,
} from "@/lib/psychology/modular/ipip-neo-120";
import { scoreIpipNeo120Facets } from "@/lib/psychology/modular/engine";

const IPIP_NEO_120_FACET_DEFS = Array.from(
  new Map(
    IPIP_NEO_120_ITEMS.map((item) => [
      item.facetCode,
      { code: item.facetCode, label: item.facetLabel, domain: item.domain },
    ])
  ).values()
);
import {
  buildIpipNeo120Report,
  neo120BandOf,
  type Neo120Report,
} from "@/lib/psychology/modular/neo120-report";
import {
  FACET_COPY_EN,
  FACET_COPY_ES,
} from "@/lib/psychology/modular/neo120-locales";
import { buildExplorerDimensionNarrative } from "@/lib/psychology/modular/explorer-narratives";

export interface Neo120LabProfile {
  id: string;
  stratum:
    | "extreme"
    | "balanced"
    | "facet_isolated"
    | "opposing_facets"
    | "identical_domain_divergent_facets"
    | "partial"
    | "near_threshold"
    | "missing"
    | "invalid";
  answers: Record<string, unknown>;
}

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function encodeTargets(targets: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const item of IPIP_NEO_120_ITEMS) {
    const t = Math.max(1, Math.min(5, Math.round(targets[item.facetCode] ?? 3)));
    out[item.id] = item.keyed === "+" ? t : 6 - t;
  }
  return out;
}

export function generate1000Neo120Profiles(seed = 20261220): Neo120LabProfile[] {
  const rng = makeSeededRng(seed);
  const profiles: Neo120LabProfile[] = [];
  const facetCodes = IPIP_NEO_120_FACET_DEFS.map((f) => f.code);
  const pick = (arr: number[]) => arr[Math.floor(rng() * arr.length)];

  // 1. Extreme (100)
  for (let i = 0; i < 100; i++) {
    const t: Record<string, number> = {};
    for (const fc of facetCodes) t[fc] = pick([1, 5]);
    profiles.push({ id: `neo_ext_${i}`, stratum: "extreme", answers: encodeTargets(t) });
  }

  // 2. Balanced (120) — all facets inside 2..4 range with mean ~3
  for (let i = 0; i < 120; i++) {
    const t: Record<string, number> = {};
    for (const fc of facetCodes) t[fc] = pick([3, 3, 3, 2, 4]);
    profiles.push({ id: `neo_bal_${i}`, stratum: "balanced", answers: encodeTargets(t) });
  }

  // 3. Facet-isolated (120) — 1 facet extreme against neutral 3 baseline
  for (let i = 0; i < 120; i++) {
    const fcPick = facetCodes[i % facetCodes.length];
    const t: Record<string, number> = {};
    for (const fc of facetCodes) t[fc] = 3;
    t[fcPick] = i % 2 === 0 ? 5 : 1;
    profiles.push({ id: `neo_iso_${i}`, stratum: "facet_isolated", answers: encodeTargets(t) });
  }

  // 4. Opposing facets within domain (120)
  for (let i = 0; i < 120; i++) {
    const t: Record<string, number> = {};
    for (let j = 0; j < facetCodes.length; j++) {
      t[facetCodes[j]] = (j + i) % 2 === 0 ? 5 : 1;
    }
    profiles.push({ id: `neo_opp_${i}`, stratum: "opposing_facets", answers: encodeTargets(t) });
  }

  // 5. Identical Extraversion domain (79%) divergent facets (120 = 60 pairs)
  for (let i = 0; i < 60; i++) {
    const tA: Record<string, number> = {};
    const tB: Record<string, number> = {};
    for (const fc of facetCodes) {
      const base = pick([2, 3, 4]);
      tA[fc] = base;
      tB[fc] = base;
    }
    tA.E1 = 5; tA.E2 = 5; tA.E3 = 3; tA.E4 = 4; tA.E5 = 3; tA.E6 = 5;
    tB.E1 = 3; tB.E2 = 3; tB.E3 = 5; tB.E4 = 5; tB.E5 = 4; tB.E6 = 5;
    profiles.push({ id: `neo_idv_${i}_a`, stratum: "identical_domain_divergent_facets", answers: encodeTargets(tA) });
    profiles.push({ id: `neo_idv_${i}_b`, stratum: "identical_domain_divergent_facets", answers: encodeTargets(tB) });
  }

  // 6. Partial responses (120) — random 25%..75% omitted
  for (let i = 0; i < 120; i++) {
    const answers: Record<string, unknown> = {};
    const keepRate = 0.25 + rng() * 0.5;
    for (const item of IPIP_NEO_120_ITEMS) {
      if (rng() < keepRate) answers[item.id] = 1 + Math.floor(rng() * 5);
    }
    profiles.push({ id: `neo_part_${i}`, stratum: "partial", answers });
  }

  // 7. Near-threshold 35/36/64/65 (120)
  for (let i = 0; i < 120; i++) {
    const answers: Record<string, unknown> = {};
    for (const item of IPIP_NEO_120_ITEMS) {
      const val = i % 2 === 0 ? pick([2, 3]) : pick([3, 4]);
      answers[item.id] = item.keyed === "+" ? val : 6 - val;
    }
    profiles.push({ id: `neo_thr_${i}`, stratum: "near_threshold", answers });
  }

  // 8. Missing data (90) — empty or nearly empty
  for (let i = 0; i < 90; i++) {
    const answers: Record<string, unknown> = {};
    if (i > 20) {
      for (let k = 0; k < (i % 10); k++) {
        answers[IPIP_NEO_120_ITEMS[k].id] = 4;
      }
    }
    profiles.push({ id: `neo_miss_${i}`, stratum: "missing", answers });
  }

  // 9. Invalid values (90)
  for (let i = 0; i < 90; i++) {
    const answers: Record<string, unknown> = {};
    for (const item of IPIP_NEO_120_ITEMS) {
      const r = rng();
      if (r < 0.2) answers[item.id] = 0;
      else if (r < 0.35) answers[item.id] = 6;
      else if (r < 0.5) answers[item.id] = "invalid";
      else if (r < 0.65) answers[item.id] = 2.5;
      else answers[item.id] = 1 + Math.floor(rng() * 5);
    }
    profiles.push({ id: `neo_inv_${i}`, stratum: "invalid", answers });
  }

  return profiles;
}

const POPULATION_RELATIVE_RE =
  /\b(earlier than peers|more than most|higher than average|relative to peers|than others|better than|worse than|superior to)\b/i;

const EN_LEAK_IN_ES_RE =
  /\b(Your highest domain|Across 30 facets|Insufficient information|Unavailable until|Strength:|Blind spot:|Warmth-first entry|Directive pacing|Deliberate pre-check|Risk-alert lens|Raw linear 0–100 scale transformation|When Overextended|What to Watch For|Obstacle matched|Trigger cue|Fresh-start window|The Cost of Your Strengths|Personal Development Plan|Under Pressure)\b/i;

const ACCUSATORY_OR_CLINICAL_RE =
  /\b(fatal flaw|broken|disorder|diagnosis|clinical depression|narcissist|psychopath|toxic person|defective|sabotaging your life|you must fix)\b/i;

// Scans percentages, point spreads, decimals, ratios, and ranges
const BROAD_NUMERICAL_TOKEN_RE =
  /\b\d{1,3}(?:%|\/100(?!\d))|\b\d{1,3}-point\b|\b\d{1,3}\s+puntos\b|\b\d+\.\d+\b|\b\d{1,2}\/\d{1,2}\b|\b\d{1,3}[–-]\d{1,3}\b/g;

export interface Neo120AuditResult {
  totalProfiles: number;
  enReportsAudited: number;
  esReportsAudited: number;
  numericalTokensAudited: number;
  unrecognizedTokens: number;
  balancedMisclassifications: number;
  missingEvidenceCount: number;
  unavailableAsMeasuredCount: number;
  populationClaimHits: number;
  accusatoryOrClinicalHits: number;
  invalidSculptureAssetHits: number;
  missingMilkmanFieldHits: number;
  crossLanguageLeaks: number;
  invalidReverseOrTransformHits: number;
  stratumCounts: Record<string, number>;
  sampleIssues: string[];
}

export function auditSingleNeo120Report(
  report: Neo120Report,
  expectedFacetScores?: Record<string, number | null>
): {
  tokensAudited: number;
  unrecognizedTokens: number;
  balancedMisclassifications: number;
  missingEvidenceCount: number;
  unavailableAsMeasuredCount: number;
  populationClaimHits: number;
  accusatoryOrClinicalHits: number;
  invalidSculptureAssetHits: number;
  missingMilkmanFieldHits: number;
  crossLanguageLeaks: number;
  invalidReverseOrTransformHits: number;
  issues: string[];
} {
  const issues: string[] = [];
  let tokensAudited = 0;
  let unrecognizedTokens = 0;
  let balancedMisclassifications = 0;
  let missingEvidenceCount = 0;
  let unavailableAsMeasuredCount = 0;
  let populationClaimHits = 0;
  let accusatoryOrClinicalHits = 0;
  let invalidSculptureAssetHits = 0;
  let missingMilkmanFieldHits = 0;
  let crossLanguageLeaks = 0;
  let invalidReverseOrTransformHits = 0;

  const allowedNums = new Set<string>(["0–100", "1–5", "36–64", "0-100", "1-5", "3/4", "4/4", "24/24", "15-m", "20-m", "2x2", "2×2"]);
  const allowedPcts = new Set<number>();

  for (const d of report.domainAnalyses) {
    if (d.score !== null) allowedPcts.add(d.score);
    if (d.spread !== null) {
      allowedNums.add(`${d.spread}-point`);
      allowedNums.add(`${d.spread} puntos`);
    }
    if (!d.evidence || !d.evidence.instrumentId || !d.evidence.ruleId) {
      missingEvidenceCount++;
      issues.push(`Domain ${d.domainId} missing evidence`);
    }
    if (d.score === null && d.evidence.provenance !== "insufficient_information") {
      unavailableAsMeasuredCount++;
      issues.push(`Domain ${d.domainId} null score marked ${d.evidence.provenance}`);
    }
  }

  for (const f of report.facetAnalyses) {
    if (expectedFacetScores && f.facetCode in expectedFacetScores) {
      if (f.score !== expectedFacetScores[f.facetCode]) {
        invalidReverseOrTransformHits++;
        issues.push(`Facet ${f.facetCode} score ${f.score} !== expected ${expectedFacetScores[f.facetCode]}`);
      }
    }
    if (f.score !== null) {
      allowedPcts.add(f.score);
      if (f.score < 0 || f.score > 100) {
        invalidReverseOrTransformHits++;
        issues.push(`Facet ${f.facetCode} out-of-range score ${f.score}`);
      }
    }
    if (f.rawMean !== null) allowedNums.add(f.rawMean.toFixed(2));
    if (!f.evidence || !f.evidence.instrumentId || !f.evidence.ruleId) {
      missingEvidenceCount++;
      issues.push(`Facet ${f.facetCode} missing evidence`);
    }
    if (f.score === null && f.evidence.provenance !== "insufficient_information") {
      unavailableAsMeasuredCount++;
      issues.push(`Facet ${f.facetCode} null score marked ${f.evidence.provenance}`);
    }
    const expectedBand = neo120BandOf(f.score);
    if (f.band !== expectedBand) {
      balancedMisclassifications++;
      issues.push(`Facet ${f.facetCode} band ${f.band} !== ${expectedBand}`);
    }
    const dict = report.locale === "es" ? FACET_COPY_ES : FACET_COPY_EN;
    const copy = dict[f.facetCode];
    if (f.band === "balanced" && copy && (f.strength === copy.strengthHigh || f.strength === copy.strengthLow)) {
      balancedMisclassifications++;
      issues.push(`Facet ${f.facetCode} balanced strength reused extreme branch`);
    }
  }

  for (const inter of report.mixedTraitInteractions) {
    if (!inter.evidence || inter.evidence.length === 0) {
      missingEvidenceCount++;
      issues.push(`Interaction ${inter.id} missing evidence`);
    }
  }
  for (const exp of report.developmentPlaybook) {
    if (!exp.evidence || exp.evidence.length === 0) {
      missingEvidenceCount++;
      issues.push(`Experiment ${exp.id} missing evidence`);
    }
    if (!exp.obstacleMatched?.trim() || !exp.triggerCue?.trim() || !exp.freshStartAnchor?.trim()) {
      missingMilkmanFieldHits++;
      issues.push(`Experiment ${exp.id} missing Milkman field(s)`);
    }
  }

  // Wave 5 sculpture asset path checks
  const validPathRe = /^\/assets\/sculptures\/(?:dimensions|overextension|chapters)\/[a-z0-9-]+\.webp$/;
  if (!validPathRe.test(report.commissionedCover.sculpture.src)) {
    invalidSculptureAssetHits++;
    issues.push(`Invalid cover sculpture path: ${report.commissionedCover.sculpture.src}`);
  }
  for (const hc of report.hiddenCosts) {
    if (!validPathRe.test(hc.strengthAsset) || !validPathRe.test(hc.overextendedAsset)) {
      invalidSculptureAssetHits++;
      issues.push(`Invalid hidden-cost sculpture path for ${hc.domainId}`);
    }
    if (!hc.evidence || hc.evidence.length === 0) {
      missingEvidenceCount++;
      issues.push(`HiddenCost ${hc.domainId} missing evidence`);
    }
  }
  for (const key of ["architecture", "contradictions", "pressure", "relationships", "development"] as const) {
    if (!validPathRe.test(report.visuals.chapterPlates[key].src)) {
      invalidSculptureAssetHits++;
      issues.push(`Invalid chapter plate path: ${key}`);
    }
  }

  const explorerNarratives = report.domainAnalyses.map((d) =>
    buildExplorerDimensionNarrative(d, report.locale)
  );
  const FLAT_MISSTATEMENT_RE =
    /\b(stands well above|leaning slightly higher|destaca claramente frente a|se inclina ligeramente más alto)\b/i;
  for (const en of explorerNarratives) {
    if (en.facets.length !== 6) {
      missingEvidenceCount++;
      issues.push(`Explorer narrative ${en.domainId} expected 6 facets, got ${en.facets.length}`);
    }
    if (en.spread === 0) {
      const enText = `${en.headline} ${en.interpretation} ${en.connectionRationale}`;
      if (FLAT_MISSTATEMENT_RE.test(enText)) {
        balancedMisclassifications++;
        issues.push(`Flat domain ${en.domainId} (spread=0) emitted false higher/lower contrast`);
      }
    }
  }

  const ctxItems = [
    report.contextualExpression.work,
    report.contextualExpression.relationships,
    report.contextualExpression.decisions,
  ];
  for (const ctx of ctxItems) {
    if (!ctx.evidence || ctx.evidence.length === 0) {
      missingEvidenceCount++;
      issues.push(`Contextual expression ${ctx.contextId} missing evidence`);
    }
  }

  const fullText = [
    report.executiveSummary,
    ...explorerNarratives.map(
      (n) =>
        `${n.eyebrow} ${n.headline} ${n.interpretation} ${n.everydayManifestation} ${n.whenAdvantageous} ${n.whenCostly} ${n.reflectionQuestion} ${n.connectionRationale} ${n.measurementLimitation}`
    ),
    ...report.withinDomainPatterns.map(
      (p) =>
        `${p.eyebrow} ${p.headline} ${p.whatPatternSuggests} ${p.everydayManifestation} ${p.whenAdvantageous} ${p.whenCostly} ${p.reflectionQuestion} ${p.connectionRationale}`
    ),
    ...ctxItems.map(
      (c) =>
        `${c.label} ${c.headline} ${c.patternSuggestion} ${c.whenAdvantageous} ${c.whenCostly} ${c.reflectionQuestion} ${c.limitation}`
    ),
    report.commissionedCover.editorialTitle,
    report.commissionedCover.subtitle,
    report.commissionedCover.openingObservation,
    report.executiveSnapshot.sixtySecondSummary,
    report.executiveSnapshot.dominantSignal,
    report.executiveSnapshot.primaryTension,
    ...report.domainAnalyses.map((d) => d.summary),
    ...report.facetAnalyses.map((f) => `${f.interpretation} ${f.strength} ${f.blindSpot}`),
    ...report.mixedTraitInteractions.map(
      (i) =>
        `${i.title} ${i.observation} ${i.strength} ${i.blindSpot} ${i.communicationNote} ${i.decisionReflection} ${i.whenAdvantageous} ${i.whenCostly} ${i.contextualNote}`
    ),
    ...report.communicationPreferences,
    ...report.decisionReflections,
    ...report.hiddenCosts.map(
      (h) => `${h.headline} ${h.strengthState} ${h.overextendedState} ${h.whatToWatchFor}`
    ),
    ...report.finnReflections.level1Anchors,
    ...report.finnReflections.level2Hypotheses,
    report.pressureProfile.summary,
    report.pressureProfile.adaptiveResponse,
    report.pressureProfile.stretchSignals,
    report.pressureProfile.recoveryCue,
    report.modularChapters.relationships.directlyAssessedSummary,
    report.modularChapters.relationships.moduleDisclosure,
    report.modularChapters.motivations.directlyAssessedSummary,
    report.modularChapters.motivations.moduleDisclosure,
    ...report.developmentPlaybook.map(
      (e) =>
        `${e.title} ${e.obstacleMatched ?? ""} ${e.triggerCue ?? ""} ${e.freshStartAnchor ?? ""} ${e.selectionRationale ?? ""} ${e.activity} ${e.timeCommitment} ${e.observableOutcome} ${e.reflectionQuestion} ${e.whenUnsuitable}`
    ),
  ].join("\n");

  if (report.locale === "en" && POPULATION_RELATIVE_RE.test(fullText)) {
    populationClaimHits++;
    issues.push("Detected unsupported population-relative phrase in EN text");
  }
  if (ACCUSATORY_OR_CLINICAL_RE.test(fullText)) {
    accusatoryOrClinicalHits++;
    issues.push("Detected accusatory or clinical phrase in report text");
  }
  if (report.locale === "es" && EN_LEAK_IN_ES_RE.test(fullText)) {
    crossLanguageLeaks++;
    issues.push("Detected English phrase leak in ES report");
  }

  // Numerical coverage scan (Wave 5B: enforce /100 scale — reject stray trait % tokens)
  const matches = fullText.match(BROAD_NUMERICAL_TOKEN_RE) || [];
  for (const tok of matches) {
    tokensAudited++;
    if (tok.endsWith("%")) {
      const n = Number(tok.slice(0, -1));
      // Only documented item-completion threshold (80%) is permitted as a percentage inside NEO-120 narrative
      if (n !== 80) {
        unrecognizedTokens++;
        issues.push(`Disallowed percentage token on non-normative scale: ${tok}`);
      }
    } else if (tok.endsWith("/100")) {
      const n = Number(tok.replace("/100", ""));
      if (!allowedPcts.has(n)) {
        unrecognizedTokens++;
        issues.push(`Unrecognized /100 token ${tok}`);
      }
    } else if (tok.endsWith("-point") || tok.endsWith(" puntos")) {
      if (!allowedNums.has(tok)) {
        unrecognizedTokens++;
        issues.push(`Unrecognized spread token ${tok}`);
      }
    } else if (/^\d{1,2}\/\d{1,2}$/.test(tok)) {
      if (!["3/4", "4/4", "2/2", "1/2"].includes(tok)) {
        unrecognizedTokens++;
        issues.push(`Unrecognized ratio token ${tok}`);
      }
    } else if (!allowedNums.has(tok) && !["0–100", "1–5", "36–64", "25–75", "10–15", "15–20", "7–14"].includes(tok)) {
      // Check if small documented duration range like 1-2 or decimal
      if (/^\d+\.\d+$/.test(tok)) {
        unrecognizedTokens++;
        issues.push(`Unrecognized decimal token ${tok}`);
      }
    }
  }

  return {
    tokensAudited,
    unrecognizedTokens,
    balancedMisclassifications,
    missingEvidenceCount,
    unavailableAsMeasuredCount,
    populationClaimHits,
    accusatoryOrClinicalHits,
    invalidSculptureAssetHits,
    missingMilkmanFieldHits,
    crossLanguageLeaks,
    invalidReverseOrTransformHits,
    issues,
  };
}

export function runNeo120QualityLab(seed = 20261220): Neo120AuditResult {
  const profiles = generate1000Neo120Profiles(seed);
  const res: Neo120AuditResult = {
    totalProfiles: profiles.length,
    enReportsAudited: 0,
    esReportsAudited: 0,
    numericalTokensAudited: 0,
    unrecognizedTokens: 0,
    balancedMisclassifications: 0,
    missingEvidenceCount: 0,
    unavailableAsMeasuredCount: 0,
    populationClaimHits: 0,
    accusatoryOrClinicalHits: 0,
    invalidSculptureAssetHits: 0,
    missingMilkmanFieldHits: 0,
    crossLanguageLeaks: 0,
    invalidReverseOrTransformHits: 0,
    stratumCounts: {},
    sampleIssues: [],
  };

  for (const p of profiles) {
    res.stratumCounts[p.stratum] = (res.stratumCounts[p.stratum] || 0) + 1;
    const snap = scoreIpipNeo120Facets(p.answers as Record<string, number>);

    const enRep = buildIpipNeo120Report(snap, "en");
    const enAudit = auditSingleNeo120Report(enRep);
    res.enReportsAudited++;
    res.numericalTokensAudited += enAudit.tokensAudited;
    res.unrecognizedTokens += enAudit.unrecognizedTokens;
    res.balancedMisclassifications += enAudit.balancedMisclassifications;
    res.missingEvidenceCount += enAudit.missingEvidenceCount;
    res.unavailableAsMeasuredCount += enAudit.unavailableAsMeasuredCount;
    res.populationClaimHits += enAudit.populationClaimHits;
    res.accusatoryOrClinicalHits += enAudit.accusatoryOrClinicalHits;
    res.invalidSculptureAssetHits += enAudit.invalidSculptureAssetHits;
    res.missingMilkmanFieldHits += enAudit.missingMilkmanFieldHits;
    res.invalidReverseOrTransformHits += enAudit.invalidReverseOrTransformHits;
    if (enAudit.issues.length > 0 && res.sampleIssues.length < 15) {
      res.sampleIssues.push(`${p.id}[en]: ${enAudit.issues[0]}`);
    }

    // Audit ES on every 4th profile (250 full ES audits across all strata)
    if (res.enReportsAudited % 4 === 0) {
      const esRep = buildIpipNeo120Report(snap, "es");
      const esAudit = auditSingleNeo120Report(esRep);
      res.esReportsAudited++;
      res.numericalTokensAudited += esAudit.tokensAudited;
      res.unrecognizedTokens += esAudit.unrecognizedTokens;
      res.balancedMisclassifications += esAudit.balancedMisclassifications;
      res.missingEvidenceCount += esAudit.missingEvidenceCount;
      res.unavailableAsMeasuredCount += esAudit.unavailableAsMeasuredCount;
      res.accusatoryOrClinicalHits += esAudit.accusatoryOrClinicalHits;
      res.invalidSculptureAssetHits += esAudit.invalidSculptureAssetHits;
      res.missingMilkmanFieldHits += esAudit.missingMilkmanFieldHits;
      res.crossLanguageLeaks += esAudit.crossLanguageLeaks;
      res.invalidReverseOrTransformHits += esAudit.invalidReverseOrTransformHits;
      if (esAudit.issues.length > 0 && res.sampleIssues.length < 15) {
        res.sampleIssues.push(`${p.id}[es]: ${esAudit.issues[0]}`);
      }
    }
  }

  return res;
}

export interface Neo120MutationOutcome {
  name: string;
  detected: boolean;
  evidence: string;
}

export function runNeo120MutationTests(): Neo120MutationOutcome[] {
  const baseTargets: Record<string, number> = {};
  for (const f of IPIP_NEO_120_FACET_DEFS) baseTargets[f.code] = 3;
  const baseSnap = scoreIpipNeo120Facets(encodeTargets(baseTargets));
  const clone = (r: Neo120Report): Neo120Report => structuredClone(r);
  const outcomes: Neo120MutationOutcome[] = [];

  // 1. misclassified_balanced_facet
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "en"));
    m.facetAnalyses[0].strength = FACET_COPY_EN.N1.strengthHigh;
    const a = auditSingleNeo120Report(m);
    outcomes.push({ name: "misclassified_balanced_facet", detected: a.balancedMisclassifications > 0, evidence: `balancedMisclassifications=${a.balancedMisclassifications}` });
  }
  // 2. incorrect_reverse_scoring
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "en"));
    const a = auditSingleNeo120Report(m, { N1: 100 });
    outcomes.push({ name: "incorrect_reverse_scoring", detected: a.invalidReverseOrTransformHits > 0, evidence: `invalidReverseOrTransformHits=${a.invalidReverseOrTransformHits}` });
  }
  // 3. incorrect_domain_mapping
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "en"));
    m.facetAnalyses[0].score = 99;
    const a = auditSingleNeo120Report(m, { N1: 50 });
    outcomes.push({ name: "incorrect_domain_mapping", detected: a.invalidReverseOrTransformHits > 0, evidence: `invalidReverseOrTransformHits=${a.invalidReverseOrTransformHits}` });
  }
  // 4. missing_evidence_reference
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "en"));
    m.domainAnalyses[0].evidence = undefined as unknown as Neo120Report["domainAnalyses"][0]["evidence"];
    const a = auditSingleNeo120Report(m);
    outcomes.push({ name: "missing_evidence_reference", detected: a.missingEvidenceCount > 0, evidence: `missingEvidenceCount=${a.missingEvidenceCount}` });
  }
  // 5. unsupported_population_comparison
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "en"));
    m.executiveSummary += " You score higher than average compared earlier than peers.";
    const a = auditSingleNeo120Report(m);
    outcomes.push({ name: "unsupported_population_comparison", detected: a.populationClaimHits > 0, evidence: `populationClaimHits=${a.populationClaimHits}` });
  }
  // 6. unavailable_value_presented_as_measured
  {
    const emptySnap = scoreIpipNeo120Facets({});
    const m = clone(buildIpipNeo120Report(emptySnap, "en"));
    m.facetAnalyses[0].evidence.provenance = "directly_assessed";
    const a = auditSingleNeo120Report(m);
    outcomes.push({ name: "unavailable_value_presented_as_measured", detected: a.unavailableAsMeasuredCount > 0, evidence: `unavailableAsMeasuredCount=${a.unavailableAsMeasuredCount}` });
  }
  // 7. cross_language_inconsistency_en_leak_in_es
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "es"));
    m.executiveSummary = "Your highest domain is Openness (50%).";
    const a = auditSingleNeo120Report(m);
    outcomes.push({ name: "cross_language_inconsistency_en_leak_in_es", detected: a.crossLanguageLeaks > 0, evidence: `crossLanguageLeaks=${a.crossLanguageLeaks}` });
  }
  // 8. fabricated_behavioral_claim
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "en"));
    m.executiveSummary += " Validated at 93% certainty with 4.17 index.";
    const a = auditSingleNeo120Report(m);
    outcomes.push({ name: "fabricated_behavioral_claim", detected: a.unrecognizedTokens > 0, evidence: `unrecognizedTokens=${a.unrecognizedTokens}` });
  }
  // 9. incorrect_score_transformation
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "en"));
    m.facetAnalyses[0].score = 142;
    const a = auditSingleNeo120Report(m);
    outcomes.push({ name: "incorrect_score_transformation", detected: a.invalidReverseOrTransformHits > 0, evidence: `invalidReverseOrTransformHits=${a.invalidReverseOrTransformHits}` });
  }
  // 10. accusatory_or_clinical_claim
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "en"));
    m.hiddenCosts[0].overextendedState = "Your fatal flaw is sabotaging your life.";
    const a = auditSingleNeo120Report(m);
    outcomes.push({ name: "accusatory_or_clinical_claim", detected: a.accusatoryOrClinicalHits > 0, evidence: `accusatoryOrClinicalHits=${a.accusatoryOrClinicalHits}` });
  }
  // 11. invalid_sculpture_asset_path
  {
    const m = clone(buildIpipNeo120Report(baseSnap, "en"));
    m.commissionedCover.sculpture.src = "/assets/missing/fake.png";
    const a = auditSingleNeo120Report(m);
    outcomes.push({ name: "invalid_sculpture_asset_path", detected: a.invalidSculptureAssetHits > 0, evidence: `invalidSculptureAssetHits=${a.invalidSculptureAssetHits}` });
  }

  return outcomes;
}
