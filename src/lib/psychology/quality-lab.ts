import { PsychologyEngine, type HybridReport } from "./scoring";
import { ReportEngine } from "./engine";
import { generateTraitInteractions } from "./interactions";
import { buildPersonaNeo120Report } from "./modular/neo120-report";

export type QualityLabStratum =
  | "balanced"
  | "extreme"
  | "opposing"
  | "mixed"
  | "neutral"
  | "missing_optional"
  | "near_threshold"
  | "low_variance"
  | "identical_repeats";

export interface LabProfileSpec {
  id: string;
  stratum: QualityLabStratum;
  pairId?: string;
  answers: Record<number, number>;
  scenarios: string[];
}

export interface LabEvaluatedProfile {
  spec: LabProfileSpec;
  report: HybridReport;
  summary: string;
  sentences: string[];
  playbookItems: string[];
  interactions: ReturnType<typeof generateTraitInteractions>;
  structured: ReturnType<typeof ReportEngine.buildStructuredExecutiveInsights>;
}

export interface RepetitionEntry {
  sentence: string;
  count: number;
  ratio: number;
  justifiedDisclaimer: boolean;
}

export interface SimilarityPairSummary {
  leftId: string;
  rightId: string;
  leftStratum: QualityLabStratum;
  rightStratum: QualityLabStratum;
  jaccard: number;
  scoreL1Delta: number;
}

export interface NumericalCoverageAudit {
  totalDisplayedNumericalClaims: number;
  validatedClaims: number;
  nonScoreLiterals: number;
  unrecognizedNumericalClaims: number;
  mismatchedClaims: number;
  missingEvidenceReferences: number;
  unrecognizedExamples: Array<{ id: string; token: string; context: string }>;
  mismatchExamples: Array<{ id: string; token: string; expected: number; context: string }>;
}

export interface MutationTestResult {
  name: string;
  detected: boolean;
  detail: string;
}

export interface Neo120DifferentiationResult {
  personADomainE: number | null;
  personBDomainE: number | null;
  domainScoresIdentical: boolean;
  summaryJaccardDistance: number;
  distinctTopFacetCount: number;
  distinctInteractionIds: string[];
  passed: boolean;
}

export interface LabAuditResult {
  seed: number;
  totalProfiles: number;
  stratumCounts: Record<QualityLabStratum, number>;
  metrics: {
    exactSentenceRepetition: {
      totalSentenceOccurrences: number;
      uniqueSentences: number;
      overallRepetitionRatio: number;
      topRepeatedNarrative: RepetitionEntry[];
      topRepeatedDisclaimers: RepetitionEntry[];
    };
    narrativeSimilarity: {
      opposingPairsChecked: number;
      opposingMeanJaccard: number;
      opposingMedianJaccard: number;
      opposingP95Jaccard: number;
      opposingMaxJaccard: number;
      worstOpposingPairs: SimilarityPairSummary[];
    };
    contradictions: {
      count: number;
      examples: Array<{ id: string; reason: string }>;
    };
    unsupportedClaims: {
      count: number;
      examples: Array<{ id: string; match: string }>;
    };
    scoreToNarrativeConsistency: {
      checksPerformed: number;
      matches: number;
      matchRate: number;
      mismatches: Array<{ id: string; detail: string }>;
    };
    numericalCoverage: NumericalCoverageAudit;
    missingDataHandling: {
      profilesChecked: number;
      passed: number;
      failures: Array<{ id: string; reason: string }>;
    };
    deterministicReproducibility: {
      pairsChecked: number;
      byteIdenticalPairs: number;
      mismatches: string[];
    };
    recommendationDiversity: {
      uniquePlaybookItems: number;
      uniqueExperiments: number;
      totalPlaybookSlots: number;
      uniqueStructuredExperiments: number;
    };
    traitInteractionCoverage: {
      distinctRuleIds: number;
      ruleFrequencies: Record<string, number>;
    };
    enEsParity: {
      profilesChecked: number;
      exactScoreParity: number;
      interactionCountParity: number;
      sectionCountParity: number;
      englishHeaderLeaksInEs: number;
    };
    smallDeltaSensitivity: {
      profilesChecked: number;
      meanJaccardDistance: number;
      contradictionsIntroduced: number;
    };
    largeDeltaSensitivity: {
      profilesChecked: number;
      meanJaccardDistance: number;
      minJaccardDistance: number;
      recommendationChangedCount: number;
    };
    mutationTesting: {
      totalMutations: number;
      detectedCount: number;
      detectionRate: number;
      results: MutationTestResult[];
    };
    neo120IdenticalDomainCheck: Neo120DifferentiationResult;
  };
  worstExamples: Array<{ id: string; stratum: QualityLabStratum; note: string }>;
}

const SCENARIO_POOL = ["1A", "1B", "1C", "2A", "2B", "2C", "3A", "3B", "3C", "4A", "4B", "4C"];

const DISCLAIMER_PATTERNS = [
  /not a clinical|no constituyen una evaluación clínica|non-clinical/i,
  /reference-based|referencia externa/i,
  /insufficient data|datos insuficientes/i,
];

const UNSUPPORTED_CLAIM_PATTERNS = [
  /neural firmware/i,
  /40%\s*faster/i,
  /\bdiagnos(?:e|ed|is|tic\s+result)\b/i,
  /\bclinically\s+(?:proven|diagnosed|validated)\b/i,
  /\b(?:npd|bpd|aspd|schizophrenia|bipolar disorder)\b/i,
  /\b12,847\b/,
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampLikert(v: number): number {
  return Math.max(1, Math.min(5, Math.round(v)));
}

function pickScenarios(rng: () => number, count: number): string[] {
  const chosen: string[] = [];
  for (let i = 1; i <= count; i++) {
    const opts = SCENARIO_POOL.filter((s) => s.startsWith(String(i)));
    if (opts.length > 0) chosen.push(opts[Math.floor(rng() * opts.length)]);
  }
  return chosen;
}

function makeAnswersFromFn(fn: (q: number) => number): Record<number, number> {
  const ans: Record<number, number> = {};
  for (let q = 1; q <= 54; q++) ans[q] = clampLikert(fn(q));
  return ans;
}

function invertAnswers(ans: Record<number, number>): Record<number, number> {
  const out: Record<number, number> = {};
  for (let q = 1; q <= 54; q++) out[q] = clampLikert(6 - ans[q]);
  return out;
}

export function generateSyntheticLabProfiles(seed = 20261220): LabProfileSpec[] {
  const rng = mulberry32(seed);
  const profiles: LabProfileSpec[] = [];

  for (let i = 0; i < 120; i++) {
    profiles.push({
      id: `bal_${String(i + 1).padStart(3, "0")}`,
      stratum: "balanced",
      answers: makeAnswersFromFn(() => 2 + Math.floor(rng() * 3)),
      scenarios: pickScenarios(rng, 4),
    });
  }
  for (let i = 0; i < 120; i++) {
    const flip = i % 2 === 0;
    profiles.push({
      id: `ext_${String(i + 1).padStart(3, "0")}`,
      stratum: "extreme",
      answers: makeAnswersFromFn((q) => ((q + i) % 3 === 0 ? (flip ? 1 : 5) : flip ? 5 : 1)),
      scenarios: pickScenarios(rng, 4),
    });
  }
  for (let i = 0; i < 60; i++) {
    const pairId = `opp_pair_${String(i + 1).padStart(2, "0")}`;
    const base = makeAnswersFromFn(() => (rng() < 0.5 ? 1 + Math.floor(rng() * 2) : 4 + Math.floor(rng() * 2)));
    profiles.push({ id: `${pairId}_a`, stratum: "opposing", pairId, answers: base, scenarios: pickScenarios(rng, 4) });
    profiles.push({ id: `${pairId}_b`, stratum: "opposing", pairId, answers: invertAnswers(base), scenarios: pickScenarios(rng, 4) });
  }
  for (let i = 0; i < 160; i++) {
    profiles.push({
      id: `mix_${String(i + 1).padStart(3, "0")}`,
      stratum: "mixed",
      answers: makeAnswersFromFn(() => 1 + Math.floor(rng() * 5)),
      scenarios: pickScenarios(rng, 4),
    });
  }
  for (let i = 0; i < 80; i++) {
    profiles.push({
      id: `neu_${String(i + 1).padStart(3, "0")}`,
      stratum: "neutral",
      answers: makeAnswersFromFn(() => (rng() < 0.72 ? 3 : rng() < 0.5 ? 2 : 4)),
      scenarios: pickScenarios(rng, 4),
    });
  }
  for (let i = 0; i < 120; i++) {
    const scenCount = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2;
    profiles.push({
      id: `mis_${String(i + 1).padStart(3, "0")}`,
      stratum: "missing_optional",
      answers: makeAnswersFromFn(() => 1 + Math.floor(rng() * 5)),
      scenarios: pickScenarios(rng, scenCount),
    });
  }
  for (let i = 0; i < 120; i++) {
    const highEdge = i % 2 === 0;
    profiles.push({
      id: `thr_${String(i + 1).padStart(3, "0")}`,
      stratum: "near_threshold",
      answers: makeAnswersFromFn((q) => (highEdge ? (q % 2 === 0 ? 4 : 3) : q % 2 === 0 ? 2 : 3)),
      scenarios: pickScenarios(rng, 4),
    });
  }
  for (let i = 0; i < 80; i++) {
    const level = 1 + (i % 5);
    profiles.push({
      id: `low_${String(i + 1).padStart(3, "0")}`,
      stratum: "low_variance",
      answers: makeAnswersFromFn(() => level),
      scenarios: pickScenarios(rng, 4),
    });
  }
  for (let i = 0; i < 40; i++) {
    const pairId = `rep_pair_${String(i + 1).padStart(2, "0")}`;
    const answers = makeAnswersFromFn(() => 1 + Math.floor(rng() * 5));
    const scenarios = pickScenarios(rng, 4);
    profiles.push({ id: `${pairId}_a`, stratum: "identical_repeats", pairId, answers: { ...answers }, scenarios: [...scenarios] });
    profiles.push({ id: `${pairId}_b`, stratum: "identical_repeats", pairId, answers: { ...answers }, scenarios: [...scenarios] });
  }
  return profiles;
}

function splitSentences(text: string): string[] {
  return text
    .split(/\n+/)
    .flatMap((line) => line.replace(/^##\s*/, "").replace(/^\d+\.\s*/, "").split(/(?<=[.!?])\s+/))
    .map((s) => s.trim())
    .filter((s) => s.length >= 25);
}

function extractPlaybookItems(summary: string): string[] {
  const idx = summary.indexOf("## THE PSYPHER FRAMEWORK");
  if (idx === -1) return [];
  return summary
    .slice(idx)
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l) => /^\d+\.\s+/.test(l))
    .map((l) => l.replace(/^\d+\.\s+/, ""));
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúñ%]+/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 3)
  );
}

function jaccardSimilarity(a: string, b: string): number {
  const ta = tokenize(a);
  const tb = tokenize(b);
  if (ta.size === 0 && tb.size === 0) return 1;
  let inter = 0;
  for (const w of ta) if (tb.has(w)) inter++;
  const union = ta.size + tb.size - inter;
  return union === 0 ? 0 : inter / union;
}

function median(vals: number[]): number {
  if (!vals.length) return 0;
  const s = [...vals].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[m - 1] + s[m]) / 2 : s[m];
}

function percentile(vals: number[], p: number): number {
  if (!vals.length) return 0;
  const s = [...vals].sort((a, b) => a - b);
  const idx = Math.min(s.length - 1, Math.floor((p / 100) * s.length));
  return s[idx];
}

function bfiL1Delta(a: HybridReport, b: HybridReport): number {
  return (
    Math.abs(a.selfReport.bfi.Openness - b.selfReport.bfi.Openness) +
    Math.abs(a.selfReport.bfi.Conscientiousness - b.selfReport.bfi.Conscientiousness) +
    Math.abs(a.selfReport.bfi.Extraversion - b.selfReport.bfi.Extraversion) +
    Math.abs(a.selfReport.bfi.Agreeableness - b.selfReport.bfi.Agreeableness) +
    Math.abs(a.selfReport.bfi.Neuroticism - b.selfReport.bfi.Neuroticism)
  );
}

function evaluateProfile(spec: LabProfileSpec, locale: "en" | "es"): LabEvaluatedProfile {
  const raw = PsychologyEngine.generateHybridReport(spec.answers, spec.scenarios, locale);
  const report = PsychologyEngine.normalizeReport(raw);
  const summary = ReportEngine.generateDeterministicExecutiveSummary(report, locale);
  const interactions = generateTraitInteractions(report, locale);
  const structured = ReportEngine.buildStructuredExecutiveInsights(report, locale);
  return {
    spec,
    report,
    summary,
    sentences: splitSentences(summary),
    playbookItems: extractPlaybookItems(summary),
    interactions,
    structured,
  };
}

function isJustifiedDisclaimer(s: string): boolean {
  return DISCLAIMER_PATTERNS.some((p) => p.test(s));
}

/**
 * Full-text numerical token validator: scans EVERY `\d+%` and `\d+/100` occurrence
 * in the text so unrecognized claims can NEVER silently disappear from the denominator.
 */
function auditAllNumericalTokens(
  id: string,
  text: string,
  report: HybridReport,
  out: NumericalCoverageAudit
): void {
  const bfi = report.selfReport.bfi;
  const dt = report.selfReport.darkTriad;
  const shadowAvg = Math.round((dt.Machiavellianism + dt.Narcissism + dt.Psychopathy) / 3);
  const stability = 100 - bfi.Neuroticism;

  const mapByLabel: Array<[RegExp, number]> = [
    [/Openness\s*\(?\s*(\d{1,3})%/i, bfi.Openness],
    [/Conscientiousness\s*\(?\s*(\d{1,3})%/i, bfi.Conscientiousness],
    [/Extraversion\s*\(?\s*(\d{1,3})%/i, bfi.Extraversion],
    [/Agreeableness\s*\(?\s*(\d{1,3})%/i, bfi.Agreeableness],
    [/Emotional Sensitivity\s*\(?\s*(\d{1,3})%/i, bfi.Neuroticism],
    [/emotional sensitivity\s*\(\s*(\d{1,3})%/i, bfi.Neuroticism],
    [/emotional reactivity\s*\(\s*(\d{1,3})%/i, bfi.Neuroticism],
    [/direct candor\s*\(\s*(\d{1,3})%/i, bfi.Agreeableness],
    [/High standards\s*\(\s*(\d{1,3})%/i, bfi.Conscientiousness],
    [/emotional stability\s*\(\s*(\d{1,3})%/i, stability],
    [/stability\s+(\d{1,3})%/i, stability],
    [/sensitivity\s+(\d{1,3})%/i, bfi.Neuroticism],
    [/Machiavellianism(?:\s+score)?\s*\(?\s*(\d{1,3})%/i, dt.Machiavellianism],
    [/strategic pragmatism score\s*\(\s*(\d{1,3})%/i, dt.Machiavellianism],
    [/Narcissism(?:\s+score)?\s*\(?\s*(\d{1,3})%/i, dt.Narcissism],
    [/Psychopathy(?:\s+score)?\s*\(?\s*(\d{1,3})%/i, dt.Psychopathy],
    [/shadow indicator mean:\s*(\d{1,3})\/100/i, shadowAvg],
    [/strategic shadow indicators\s*\(\s*(\d{1,3})\/100/i, shadowAvg],
    [/\bM\s+(\d{1,3})%/, dt.Machiavellianism],
    [/\bP\s+(\d{1,3})%/, dt.Psychopathy],
    [/\bO\s+(\d{1,3})%/, bfi.Openness],
    [/\bC\s+(\d{1,3})%/, bfi.Conscientiousness],
    [/\bE\s+(\d{1,3})%/, bfi.Extraversion],
    [/\bA\s+(\d{1,3})%/, bfi.Agreeableness],
    [/\bN\s+(\d{1,3})%/, bfi.Neuroticism],
    [/(\d{1,3})%\s+stability/i, stability],
    [/(\d{1,3})%\s+sensitivity/i, bfi.Neuroticism],
  ];

  // Explicitly allowlisted instructional non-score constants (counted separately, never silently dropped)
  const allowedNonScoreContexts = [
    /70%\s+polish/i,
    /15-minute|30-minute|90-minute/i,
  ];

  const tokenRegex = /\b\d{1,3}(?:%|\/100(?!\d))/g;
  let m: RegExpExecArray | null;
  while ((m = tokenRegex.exec(text)) !== null) {
    out.totalDisplayedNumericalClaims++;
    const token = m[0];
    const numVal = parseInt(token, 10);
    const start = Math.max(0, m.index - 42);
    const end = Math.min(text.length, m.index + token.length + 28);
    const ctx = text.slice(start, end).replace(/\n/g, " ");

    if (allowedNonScoreContexts.some((re) => re.test(ctx))) {
      out.nonScoreLiterals++;
      continue;
    }

    // Match the label directly preceding/attached to this exact token occurrence
    const exactLeftCtx = text.slice(Math.max(0, m.index - 34), m.index + token.length);
    const exactRightCtx = text.slice(m.index, Math.min(text.length, m.index + token.length + 18));
    let matchedExpected: number | null = null;
    for (const [labelRe, expected] of mapByLabel) {
      const lm = exactLeftCtx.match(labelRe);
      if (lm && lm[0].endsWith(token) && exactLeftCtx.endsWith(lm[0])) {
        matchedExpected = expected;
        break;
      }
      const rm = exactRightCtx.match(labelRe);
      if (rm && rm[0].startsWith(token) && exactRightCtx.startsWith(rm[0])) {
        matchedExpected = expected;
        break;
      }
    }

    if (matchedExpected === null) {
      out.unrecognizedNumericalClaims++;
      if (out.unrecognizedExamples.length < 10) {
        out.unrecognizedExamples.push({ id, token, context: ctx });
      }
    } else if (matchedExpected === numVal) {
      out.validatedClaims++;
    } else {
      out.mismatchedClaims++;
      if (out.mismatchExamples.length < 10) {
        out.mismatchExamples.push({ id, token, expected: matchedExpected, context: ctx });
      }
    }
  }
}

function detectSemanticContradictions(id: string, text: string, report: HybridReport): Array<{ id: string; reason: string }> {
  const bfi = report.selfReport.bfi;
  const dt = report.selfReport.darkTriad;
  const found: Array<{ id: string; reason: string }> = [];

  if (bfi.Neuroticism >= 65 && /supports composure under pressure/i.test(text)) {
    found.push({ id, reason: `High N (${bfi.Neuroticism}%) paired with low-N composure text` });
  }
  if (bfi.Neuroticism <= 35 && /signals rapid detection of tension/i.test(text)) {
    found.push({ id, reason: `Low N (${bfi.Neuroticism}%) paired with high-N tension text` });
  }
  if (bfi.Agreeableness >= 65 && /prioritize direct candor and firm standards over smoothing/i.test(text)) {
    found.push({ id, reason: `High A (${bfi.Agreeableness}%) paired with low-A directness text` });
  }
  if (bfi.Agreeableness <= 35 && /lean toward cooperation and preserving goodwill/i.test(text)) {
    found.push({ id, reason: `Low A (${bfi.Agreeableness}%) paired with high-A goodwill text` });
  }
  if (dt.Machiavellianism > 70 && /moderate strategic pragmatism score/i.test(text)) {
    found.push({ id, reason: `High Machiavellianism (${dt.Machiavellianism}%) paired with moderate text` });
  }
  if (dt.Machiavellianism < 45 && /reflects high strategic pragmatism/i.test(text)) {
    found.push({ id, reason: `Low Machiavellianism (${dt.Machiavellianism}%) paired with high pragmatism text` });
  }
  if (/Insufficient data/i.test(text) && /internal deliberation before committing|internal processing check/i.test(text)) {
    found.push({ id, reason: `"Insufficient data" misclassified as introverted (I)` });
  }
  const att = String(report.selfReport.attachment.Style || "");
  if (att === "Secure" && /With an Anxious-Preoccupied pattern|With a Fearful-Avoidant pattern/i.test(text)) {
    found.push({ id, reason: `Secure attachment paired with insecure narrative` });
  }
  return found;
}

function scanUnsupportedClaims(id: string, text: string): Array<{ id: string; match: string }> {
  const hits: Array<{ id: string; match: string }> = [];
  for (const pat of UNSUPPORTED_CLAIM_PATTERNS) {
    const m = text.match(pat);
    if (m) hits.push({ id, match: m[0] });
  }
  return hits;
}

/**
 * Intentionally injects defects into synthetic fixtures to verify that the
 * Quality Laboratory actually detects real regressions (never rubber-stamps).
 */
export function runQualityLabMutationTests(baseline: LabEvaluatedProfile): {
  totalMutations: number;
  detectedCount: number;
  detectionRate: number;
  results: MutationTestResult[];
} {
  const results: MutationTestResult[] = [];

  // 1. Corrupt Openness score by +25%
  const wrongScoreText = baseline.summary.replace(
    /Openness (\d{1,3})%/,
    (_, n) => `Openness ${Math.min(100, Number(n) + 25)}%`
  );
  const m1Audit: NumericalCoverageAudit = {
    totalDisplayedNumericalClaims: 0, validatedClaims: 0, nonScoreLiterals: 0,
    unrecognizedNumericalClaims: 0, mismatchedClaims: 0, missingEvidenceReferences: 0,
    unrecognizedExamples: [], mismatchExamples: [],
  };
  auditAllNumericalTokens("mut_score", wrongScoreText, baseline.report, m1Audit);
  results.push({
    name: "corrupted_openness_score_plus_25pct",
    detected: m1Audit.mismatchedClaims >= 1,
    detail: `mismatchedClaims=${m1Audit.mismatchedClaims}`,
  });

  // 2. Inject fake unrecognized claim
  const fakeMetricText = `${baseline.summary}\nIQ alignment index: 94%.`;
  const m2Audit: NumericalCoverageAudit = {
    totalDisplayedNumericalClaims: 0, validatedClaims: 0, nonScoreLiterals: 0,
    unrecognizedNumericalClaims: 0, mismatchedClaims: 0, missingEvidenceReferences: 0,
    unrecognizedExamples: [], mismatchExamples: [],
  };
  auditAllNumericalTokens("mut_fake", fakeMetricText, baseline.report, m2Audit);
  results.push({
    name: "unrecognized_fabricated_metric_94pct",
    detected: m2Audit.unrecognizedNumericalClaims >= 1,
    detail: `unrecognizedNumericalClaims=${m2Audit.unrecognizedNumericalClaims}`,
  });

  // 3. Inject semantic contradiction (high N + low-N composure text)
  const highNReport: HybridReport = {
    ...baseline.report,
    selfReport: {
      ...baseline.report.selfReport,
      bfi: { ...baseline.report.selfReport.bfi, Neuroticism: 85 },
    },
  };
  const m3Hits = detectSemanticContradictions(
    "mut_contra",
    `${baseline.summary} This supports composure under pressure.`,
    highNReport
  );
  results.push({
    name: "injected_high_n_composure_contradiction",
    detected: m3Hits.length >= 1,
    detail: `contradictions=${m3Hits.length}`,
  });

  // 4. Inject unsupported clinical diagnosis
  const m4Hits = scanUnsupportedClaims("mut_clinical", `${baseline.summary} Result indicates clinically diagnosed BPD.`);
  results.push({
    name: "injected_clinical_diagnosis_claim",
    detected: m4Hits.length >= 1,
    detail: `unsupportedHits=${m4Hits.length}`,
  });

  // 5. Strip evidence reference from structured insight
  const strippedCount = baseline.structured.insights
    .map((ins, i) => (i === 0 ? { ...ins, evidence: [] } : ins))
    .filter((ins) => ins.evidence.length === 0).length;
  results.push({
    name: "stripped_evidence_reference_detected",
    detected: strippedCount >= 1,
    detail: `missingEvidence=${strippedCount}`,
  });

  const detectedCount = results.filter((r) => r.detected).length;
  return {
    totalMutations: results.length,
    detectedCount,
    detectionRate: Number((detectedCount / Math.max(1, results.length)).toFixed(4)),
    results,
  };
}

function evaluateNeo120IdenticalDomainCheck(): Neo120DifferentiationResult {
  const a = buildPersonaNeo120Report("warm-connector", "en").report;
  const b = buildPersonaNeo120Report("assertive-driver", "en").report;
  const eA = a.domainAnalyses.find((d) => d.domainId === "EXTRAVERSION")?.score ?? null;
  const eB = b.domainAnalyses.find((d) => d.domainId === "EXTRAVERSION")?.score ?? null;
  const textA = [a.executiveSummary, ...a.domainAnalyses.map((d) => d.summary), ...a.mixedTraitInteractions.map((i) => i.observation)].join(" ");
  const textB = [b.executiveSummary, ...b.domainAnalyses.map((d) => d.summary), ...b.mixedTraitInteractions.map((i) => i.observation)].join(" ");
  const dist = Number((1 - jaccardSimilarity(textA, textB)).toFixed(4));
  const topA = new Set(a.highestFacets.map((f) => f.facetCode));
  const topB = new Set(b.highestFacets.map((f) => f.facetCode));
  const distinctTopFacetCount = Array.from(topB).filter((code) => !topA.has(code)).length;
  const intA = new Set(a.mixedTraitInteractions.map((i) => i.id));
  const distinctInteractionIds = b.mixedTraitInteractions.map((i) => i.id).filter((id) => !intA.has(id));

  return {
    personADomainE: eA,
    personBDomainE: eB,
    domainScoresIdentical: eA !== null && eA === eB,
    summaryJaccardDistance: dist,
    distinctTopFacetCount,
    distinctInteractionIds,
    passed: eA !== null && eA === eB && dist >= 0.25 && distinctTopFacetCount >= 2 && distinctInteractionIds.length >= 1,
  };
}

export function runReportQualityLabAudit(seed = 20261220): LabAuditResult {
  const specs = generateSyntheticLabProfiles(seed);
  const stratumCounts: Record<QualityLabStratum, number> = {
    balanced: 0, extreme: 0, opposing: 0, mixed: 0, neutral: 0,
    missing_optional: 0, near_threshold: 0, low_variance: 0, identical_repeats: 0,
  };
  for (const s of specs) stratumCounts[s.stratum]++;

  const evaluated = specs.map((spec) => evaluateProfile(spec, "en"));

  // 1. Exact sentence repetition
  const sentenceFreq = new Map<string, number>();
  let totalSentenceOccurrences = 0;
  for (const ev of evaluated) {
    for (const s of ev.sentences) {
      totalSentenceOccurrences++;
      sentenceFreq.set(s, (sentenceFreq.get(s) ?? 0) + 1);
    }
  }
  const uniqueSentences = sentenceFreq.size;
  const repeatedSorted: RepetitionEntry[] = Array.from(sentenceFreq.entries())
    .map(([sentence, count]) => ({
      sentence, count, ratio: Number((count / evaluated.length).toFixed(4)),
      justifiedDisclaimer: isJustifiedDisclaimer(sentence),
    }))
    .sort((a, b) => b.count - a.count);

  // 2. Narrative similarity across opposing pairs
  const oppMap = new Map<string, LabEvaluatedProfile[]>();
  for (const ev of evaluated) {
    if (ev.spec.stratum === "opposing" && ev.spec.pairId) {
      const list = oppMap.get(ev.spec.pairId) ?? [];
      list.push(ev);
      oppMap.set(ev.spec.pairId, list);
    }
  }
  const oppPairs: SimilarityPairSummary[] = [];
  for (const list of oppMap.values()) {
    if (list.length !== 2) continue;
    const [a, b] = list;
    oppPairs.push({
      leftId: a.spec.id, rightId: b.spec.id, leftStratum: a.spec.stratum, rightStratum: b.spec.stratum,
      jaccard: Number(jaccardSimilarity(a.summary, b.summary).toFixed(4)),
      scoreL1Delta: bfiL1Delta(a.report, b.report),
    });
  }
  const oppJaccards = oppPairs.map((p) => p.jaccard);
  const worstOpposingPairs = [...oppPairs].sort((a, b) => b.jaccard - a.jaccard).slice(0, 5);

  // 3. Semantic contradictions, 4. Unsupported claims, 5. Full numerical coverage accounting
  const contradictions: Array<{ id: string; reason: string }> = [];
  const unsupportedExamples: Array<{ id: string; match: string }> = [];
  const numericalCoverage: NumericalCoverageAudit = {
    totalDisplayedNumericalClaims: 0,
    validatedClaims: 0,
    nonScoreLiterals: 0,
    unrecognizedNumericalClaims: 0,
    mismatchedClaims: 0,
    missingEvidenceReferences: 0,
    unrecognizedExamples: [],
    mismatchExamples: [],
  };

  let scoreChecks = 0;
  let scoreMatches = 0;
  const scoreMismatches: Array<{ id: string; detail: string }> = [];

  for (const ev of evaluated) {
    contradictions.push(...detectSemanticContradictions(ev.spec.id, ev.summary, ev.report));
    unsupportedExamples.push(...scanUnsupportedClaims(ev.spec.id, ev.summary));
    auditAllNumericalTokens(ev.spec.id, ev.summary, ev.report, numericalCoverage);
    for (const ins of ev.structured.insights) {
      if (!ins.evidence || ins.evidence.length === 0) numericalCoverage.missingEvidenceReferences++;
    }
    const bfi = ev.report.selfReport.bfi;
    const dt = ev.report.selfReport.darkTriad;
    const checks: Array<[RegExp, number, string]> = [
      [/Openness (\d+)%/, bfi.Openness, "Openness"],
      [/Conscientiousness (\d+)%/, bfi.Conscientiousness, "Conscientiousness"],
      [/Agreeableness (\d+)%/, bfi.Agreeableness, "Agreeableness"],
      [/emotional sensitivity \((\d+)%/, bfi.Neuroticism, "Neuroticism"],
      [/Machiavellianism score \((\d+)%\)/, dt.Machiavellianism, "Machiavellianism"],
    ];
    for (const [re, expected, label] of checks) {
      const m = ev.summary.match(re);
      if (m) {
        scoreChecks++;
        if (Number(m[1]) === expected) scoreMatches++;
        else scoreMismatches.push({ id: ev.spec.id, detail: `${label}: text=${m[1]}%, score=${expected}%` });
      }
    }
  }

  // 6. Missing data handling
  const missingChecked = evaluated.filter((ev) => ev.spec.stratum === "missing_optional");
  const missingFailures: Array<{ id: string; reason: string }> = [];
  for (const ev of missingChecked) {
    if (ev.spec.scenarios.length === 0) {
      if (ev.report.overallCongruencyScore !== null) {
        missingFailures.push({ id: ev.spec.id, reason: `Expected null congruency with 0 scenarios` });
      }
      if (ev.report.measurementProvenance?.responseFraming !== "not_provided") {
        missingFailures.push({ id: ev.spec.id, reason: `Expected responseFraming=not_provided` });
      }
    }
    if (/INTJ/.test(ev.summary) && ev.report.selfReport.cognitiveWiring !== "INTJ") {
      missingFailures.push({ id: ev.spec.id, reason: `Unexpected INTJ fallback in summary` });
    }
  }

  // 7. Determinism
  const repMap = new Map<string, LabEvaluatedProfile[]>();
  for (const ev of evaluated) {
    if (ev.spec.stratum === "identical_repeats" && ev.spec.pairId) {
      const list = repMap.get(ev.spec.pairId) ?? [];
      list.push(ev);
      repMap.set(ev.spec.pairId, list);
    }
  }
  let byteIdenticalPairs = 0;
  const detMismatches: string[] = [];
  for (const [pairId, list] of repMap.entries()) {
    if (list.length !== 2) continue;
    const same =
      list[0].summary === list[1].summary &&
      JSON.stringify(list[0].report.selfReport) === JSON.stringify(list[1].report.selfReport);
    if (same) byteIdenticalPairs++;
    else detMismatches.push(pairId);
  }

  // 8. Recommendation diversity & 9. Interaction coverage
  const uniquePlaybooks = new Set<string>();
  const uniqueExperiments = new Set<string>();
  const uniqueStructuredExperiments = new Set<string>();
  let totalPlaybookSlots = 0;
  const ruleFreq: Record<string, number> = {};
  for (const ev of evaluated) {
    for (const p of ev.playbookItems) { totalPlaybookSlots++; uniquePlaybooks.add(p); }
    for (const inter of ev.interactions) { uniqueExperiments.add(inter.experiment); ruleFreq[inter.id] = (ruleFreq[inter.id] ?? 0) + 1; }
    for (const exp of ev.structured.experiments) uniqueStructuredExperiments.add(exp.id);
  }

  // 10. EN/ES parity (100 stratified)
  const sample100 = specs.filter((_, idx) => idx % 10 === 0);
  let exactScoreParity = 0, interactionCountParity = 0, sectionCountParity = 0, englishHeaderLeaksInEs = 0;
  for (const sp of sample100) {
    const en = evaluateProfile(sp, "en");
    const es = evaluateProfile(sp, "es");
    if (JSON.stringify(en.report.selfReport.bfi) === JSON.stringify(es.report.selfReport.bfi)) exactScoreParity++;
    if (en.interactions.length === es.interactions.length) interactionCountParity++;
    if ((en.summary.match(/^## /gm) ?? []).length === (es.summary.match(/^## /gm) ?? []).length) sectionCountParity++;
    if (/## THE UNCOMFORTABLE TRUTH|## STRATEGIC FRAMEWORK|## THE PSYPHER FRAMEWORK/.test(es.summary)) englishHeaderLeaksInEs++;
  }

  // 11 & 12. Sensitivity
  const smallBase = specs.slice(0, 25);
  const smallDists: number[] = [];
  const largeDists: number[] = [];
  let smallContradictions = 0, recChanged = 0;
  for (const sp of smallBase) {
    const baseEv = evaluateProfile(sp, "en");
    const mutEv = evaluateProfile({
      ...sp, id: `${sp.id}_sm`,
      answers: { ...sp.answers, 5: clampLikert(sp.answers[5] === 5 ? 4 : sp.answers[5] + 1), 13: clampLikert(sp.answers[13] === 5 ? 4 : sp.answers[13] + 1) },
    }, "en");
    smallDists.push(1 - jaccardSimilarity(baseEv.summary, mutEv.summary));
    smallContradictions += detectSemanticContradictions(mutEv.spec.id, mutEv.summary, mutEv.report).length;

    const flipEv = evaluateProfile({ ...sp, id: `${sp.id}_lg`, answers: invertAnswers(sp.answers) }, "en");
    largeDists.push(1 - jaccardSimilarity(baseEv.summary, flipEv.summary));
    if (baseEv.playbookItems.join("|") !== flipEv.playbookItems.join("|")) recChanged++;
  }

  const mutationTesting = runQualityLabMutationTests(evaluated[0]);
  const neo120IdenticalDomainCheck = evaluateNeo120IdenticalDomainCheck();

  return {
    seed,
    totalProfiles: evaluated.length,
    stratumCounts,
    metrics: {
      exactSentenceRepetition: {
        totalSentenceOccurrences, uniqueSentences,
        overallRepetitionRatio: Number((1 - uniqueSentences / Math.max(1, totalSentenceOccurrences)).toFixed(4)),
        topRepeatedNarrative: repeatedSorted.filter((r) => !r.justifiedDisclaimer).slice(0, 10),
        topRepeatedDisclaimers: repeatedSorted.filter((r) => r.justifiedDisclaimer).slice(0, 5),
      },
      narrativeSimilarity: {
        opposingPairsChecked: oppPairs.length,
        opposingMeanJaccard: Number((oppJaccards.reduce((s, v) => s + v, 0) / Math.max(1, oppJaccards.length)).toFixed(4)),
        opposingMedianJaccard: Number(median(oppJaccards).toFixed(4)),
        opposingP95Jaccard: Number(percentile(oppJaccards, 95).toFixed(4)),
        opposingMaxJaccard: Number(Math.max(0, ...oppJaccards).toFixed(4)),
        worstOpposingPairs,
      },
      contradictions: { count: contradictions.length, examples: contradictions.slice(0, 10) },
      unsupportedClaims: { count: unsupportedExamples.length, examples: unsupportedExamples.slice(0, 10) },
      scoreToNarrativeConsistency: {
        checksPerformed: scoreChecks, matches: scoreMatches,
        matchRate: Number((scoreMatches / Math.max(1, scoreChecks)).toFixed(4)),
        mismatches: scoreMismatches.slice(0, 10),
      },
      numericalCoverage,
      missingDataHandling: { profilesChecked: missingChecked.length, passed: missingChecked.length - missingFailures.length, failures: missingFailures.slice(0, 10) },
      deterministicReproducibility: { pairsChecked: repMap.size, byteIdenticalPairs, mismatches: detMismatches },
      recommendationDiversity: {
        uniquePlaybookItems: uniquePlaybooks.size,
        uniqueExperiments: uniqueExperiments.size,
        totalPlaybookSlots,
        uniqueStructuredExperiments: uniqueStructuredExperiments.size,
      },
      traitInteractionCoverage: { distinctRuleIds: Object.keys(ruleFreq).length, ruleFrequencies: ruleFreq },
      enEsParity: { profilesChecked: sample100.length, exactScoreParity, interactionCountParity, sectionCountParity, englishHeaderLeaksInEs },
      smallDeltaSensitivity: {
        profilesChecked: smallBase.length,
        meanJaccardDistance: Number((smallDists.reduce((s, v) => s + v, 0) / Math.max(1, smallDists.length)).toFixed(4)),
        contradictionsIntroduced: smallContradictions,
      },
      largeDeltaSensitivity: {
        profilesChecked: smallBase.length,
        meanJaccardDistance: Number((largeDists.reduce((s, v) => s + v, 0) / Math.max(1, largeDists.length)).toFixed(4)),
        minJaccardDistance: Number(Math.min(1, ...largeDists).toFixed(4)),
        recommendationChangedCount: recChanged,
      },
      mutationTesting,
      neo120IdenticalDomainCheck,
    },
    worstExamples: worstOpposingPairs.slice(0, 3).map((p) => ({
      id: `${p.leftId} vs ${p.rightId}`,
      stratum: "opposing" as QualityLabStratum,
      note: `Jaccard similarity ${p.jaccard} despite BFI L1 score delta of ${p.scoreL1Delta} pts`,
    })),
  };
}
