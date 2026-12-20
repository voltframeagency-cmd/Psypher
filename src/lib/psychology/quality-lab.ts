import { PsychologyEngine, type HybridReport } from "./scoring";
import { ReportEngine } from "./engine";
import { generateTraitInteractions } from "./interactions";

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

/**
 * Generates 1,000 reproducible synthetic 54-item assessment profiles across 9
 * structured test strata. NOTE: Synthetic test diversity validates software
 * determinism and narrative coverage — NOT empirical population distributions.
 */
export function generateSyntheticLabProfiles(seed = 20261220): LabProfileSpec[] {
  const rng = mulberry32(seed);
  const profiles: LabProfileSpec[] = [];

  // 1. Balanced (120)
  for (let i = 0; i < 120; i++) {
    profiles.push({
      id: `bal_${String(i + 1).padStart(3, "0")}`,
      stratum: "balanced",
      answers: makeAnswersFromFn(() => 2 + Math.floor(rng() * 3)),
      scenarios: pickScenarios(rng, 4),
    });
  }

  // 2. Extreme (120)
  for (let i = 0; i < 120; i++) {
    const flip = i % 2 === 0;
    profiles.push({
      id: `ext_${String(i + 1).padStart(3, "0")}`,
      stratum: "extreme",
      answers: makeAnswersFromFn((q) => ((q + i) % 3 === 0 ? (flip ? 1 : 5) : flip ? 5 : 1)),
      scenarios: pickScenarios(rng, 4),
    });
  }

  // 3. Opposing pairs (120 = 60 exact inverted pairs)
  for (let i = 0; i < 60; i++) {
    const pairId = `opp_pair_${String(i + 1).padStart(2, "0")}`;
    const base = makeAnswersFromFn(() => (rng() < 0.5 ? 1 + Math.floor(rng() * 2) : 4 + Math.floor(rng() * 2)));
    profiles.push({
      id: `${pairId}_a`,
      stratum: "opposing",
      pairId,
      answers: base,
      scenarios: pickScenarios(rng, 4),
    });
    profiles.push({
      id: `${pairId}_b`,
      stratum: "opposing",
      pairId,
      answers: invertAnswers(base),
      scenarios: pickScenarios(rng, 4),
    });
  }

  // 4. Mixed wide-variance (160)
  for (let i = 0; i < 160; i++) {
    profiles.push({
      id: `mix_${String(i + 1).padStart(3, "0")}`,
      stratum: "mixed",
      answers: makeAnswersFromFn(() => 1 + Math.floor(rng() * 5)),
      scenarios: pickScenarios(rng, 4),
    });
  }

  // 5. Neutral center-leaning (80)
  for (let i = 0; i < 80; i++) {
    profiles.push({
      id: `neu_${String(i + 1).padStart(3, "0")}`,
      stratum: "neutral",
      answers: makeAnswersFromFn(() => (rng() < 0.72 ? 3 : rng() < 0.5 ? 2 : 4)),
      scenarios: pickScenarios(rng, 4),
    });
  }

  // 6. Missing optional scenarios (120: 0, 1, or 2 scenarios)
  for (let i = 0; i < 120; i++) {
    const scenCount = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2;
    profiles.push({
      id: `mis_${String(i + 1).padStart(3, "0")}`,
      stratum: "missing_optional",
      answers: makeAnswersFromFn(() => 1 + Math.floor(rng() * 5)),
      scenarios: pickScenarios(rng, scenCount),
    });
  }

  // 7. Near-threshold straddling 35/65 & 2.3/3.7 boundaries (120)
  for (let i = 0; i < 120; i++) {
    const highEdge = i % 2 === 0;
    profiles.push({
      id: `thr_${String(i + 1).padStart(3, "0")}`,
      stratum: "near_threshold",
      answers: makeAnswersFromFn((q) => {
        if (highEdge) return q % 2 === 0 ? 4 : 3;
        return q % 2 === 0 ? 2 : 3;
      }),
      scenarios: pickScenarios(rng, 4),
    });
  }

  // 8. Low-variance flatline & narrow-band (80)
  for (let i = 0; i < 80; i++) {
    const level = 1 + (i % 5);
    profiles.push({
      id: `low_${String(i + 1).padStart(3, "0")}`,
      stratum: "low_variance",
      answers: makeAnswersFromFn(() => level),
      scenarios: pickScenarios(rng, 4),
    });
  }

  // 9. Identical repeated submission pairs (80 = 40 exact duplicate pairs)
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
  return {
    spec,
    report,
    summary,
    sentences: splitSentences(summary),
    playbookItems: extractPlaybookItems(summary),
    interactions,
  };
}

function isJustifiedDisclaimer(s: string): boolean {
  return DISCLAIMER_PATTERNS.some((p) => p.test(s));
}

export function runReportQualityLabAudit(seed = 20261220): LabAuditResult {
  const specs = generateSyntheticLabProfiles(seed);
  const stratumCounts: Record<QualityLabStratum, number> = {
    balanced: 0,
    extreme: 0,
    opposing: 0,
    mixed: 0,
    neutral: 0,
    missing_optional: 0,
    near_threshold: 0,
    low_variance: 0,
    identical_repeats: 0,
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
      sentence,
      count,
      ratio: Number((count / evaluated.length).toFixed(4)),
      justifiedDisclaimer: isJustifiedDisclaimer(sentence),
    }))
    .sort((a, b) => b.count - a.count);

  const topRepeatedNarrative = repeatedSorted.filter((r) => !r.justifiedDisclaimer).slice(0, 10);
  const topRepeatedDisclaimers = repeatedSorted.filter((r) => r.justifiedDisclaimer).slice(0, 5);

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
      leftId: a.spec.id,
      rightId: b.spec.id,
      leftStratum: a.spec.stratum,
      rightStratum: b.spec.stratum,
      jaccard: Number(jaccardSimilarity(a.summary, b.summary).toFixed(4)),
      scoreL1Delta: bfiL1Delta(a.report, b.report),
    });
  }
  const oppJaccards = oppPairs.map((p) => p.jaccard);
  const worstOpposingPairs = [...oppPairs].sort((a, b) => b.jaccard - a.jaccard).slice(0, 5);

  // 3. Contradiction detection
  const contradictions: Array<{ id: string; reason: string }> = [];
  for (const ev of evaluated) {
    const bfi = ev.report.selfReport.bfi;
    const text = ev.summary;
    if (bfi.Neuroticism >= 65 && /supports composure under pressure/i.test(text)) {
      contradictions.push({ id: ev.spec.id, reason: `High N (${bfi.Neuroticism}%) paired with low-N composure text` });
    }
    if (bfi.Neuroticism <= 35 && /signals rapid detection of tension/i.test(text)) {
      contradictions.push({ id: ev.spec.id, reason: `Low N (${bfi.Neuroticism}%) paired with high-N tension text` });
    }
    if (bfi.Agreeableness >= 65 && /prioritize direct candor and firm standards over smoothing/i.test(text)) {
      contradictions.push({ id: ev.spec.id, reason: `High A (${bfi.Agreeableness}%) paired with low-A directness text` });
    }
    if (bfi.Agreeableness <= 35 && /lean toward cooperation and preserving goodwill/i.test(text)) {
      contradictions.push({ id: ev.spec.id, reason: `Low A (${bfi.Agreeableness}%) paired with high-A goodwill text` });
    }
    if (/Insufficient data/i.test(text) && /internal deliberation before committing|internal processing check/i.test(text)) {
      contradictions.push({ id: ev.spec.id, reason: `"Insufficient data" misclassified as introverted (I)` });
    }
  }

  // 4. Unsupported claim scan
  const unsupportedExamples: Array<{ id: string; match: string }> = [];
  for (const ev of evaluated) {
    for (const pat of UNSUPPORTED_CLAIM_PATTERNS) {
      const m = ev.summary.match(pat);
      if (m) {
        unsupportedExamples.push({ id: ev.spec.id, match: m[0] });
      }
    }
  }

  // 5. Score-to-narrative consistency
  let scoreChecks = 0;
  let scoreMatches = 0;
  const scoreMismatches: Array<{ id: string; detail: string }> = [];
  for (const ev of evaluated) {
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
        const actual = Number(m[1]);
        if (actual === expected) scoreMatches++;
        else scoreMismatches.push({ id: ev.spec.id, detail: `${label}: text=${actual}%, score=${expected}%` });
      }
    }
  }

  // 6. Missing data handling
  const missingChecked = evaluated.filter((ev) => ev.spec.stratum === "missing_optional");
  const missingFailures: Array<{ id: string; reason: string }> = [];
  for (const ev of missingChecked) {
    if (ev.spec.scenarios.length === 0) {
      if (ev.report.overallCongruencyScore !== null) {
        missingFailures.push({ id: ev.spec.id, reason: `Expected null congruency with 0 scenarios, got ${ev.report.overallCongruencyScore}` });
      }
      if (ev.report.measurementProvenance?.responseFraming !== "not_provided") {
        missingFailures.push({ id: ev.spec.id, reason: `Expected responseFraming=not_provided when 0 scenarios submitted` });
      }
    }
    if (/INTJ/.test(ev.summary) && ev.report.selfReport.cognitiveWiring !== "INTJ") {
      missingFailures.push({ id: ev.spec.id, reason: `Unexpected INTJ fallback in summary` });
    }
  }

  // 7. Deterministic reproducibility (40 identical repeat pairs)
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

  // 8. Recommendation diversity & 9. Trait interaction coverage
  const uniquePlaybooks = new Set<string>();
  let totalPlaybookSlots = 0;
  const uniqueExperiments = new Set<string>();
  const ruleFreq: Record<string, number> = {};
  for (const ev of evaluated) {
    for (const p of ev.playbookItems) {
      totalPlaybookSlots++;
      uniquePlaybooks.add(p);
    }
    for (const inter of ev.interactions) {
      uniqueExperiments.add(inter.experiment);
      ruleFreq[inter.id] = (ruleFreq[inter.id] ?? 0) + 1;
    }
  }

  // 10. EN/ES parity (100 stratified profiles: every 10th)
  const sample100 = specs.filter((_, idx) => idx % 10 === 0);
  let exactScoreParity = 0;
  let interactionCountParity = 0;
  let sectionCountParity = 0;
  let englishHeaderLeaksInEs = 0;
  for (const sp of sample100) {
    const en = evaluateProfile(sp, "en");
    const es = evaluateProfile(sp, "es");
    if (JSON.stringify(en.report.selfReport.bfi) === JSON.stringify(es.report.selfReport.bfi)) exactScoreParity++;
    if (en.interactions.length === es.interactions.length) interactionCountParity++;
    const enHeaders = (en.summary.match(/^## /gm) ?? []).length;
    const esHeaders = (es.summary.match(/^## /gm) ?? []).length;
    if (enHeaders === esHeaders) sectionCountParity++;
    if (/## THE UNCOMFORTABLE TRUTH|## STRATEGIC FRAMEWORK|## THE PSYPHER FRAMEWORK/.test(es.summary)) {
      englishHeaderLeaksInEs++;
    }
  }

  // 11. Small-delta sensitivity (25 profiles: mutate 2 items by ±1)
  const smallBase = specs.slice(0, 25);
  const smallDists: number[] = [];
  let smallContradictions = 0;
  for (const sp of smallBase) {
    const baseEv = evaluateProfile(sp, "en");
    const mutated: LabProfileSpec = {
      ...sp,
      id: `${sp.id}_sm`,
      answers: {
        ...sp.answers,
        5: clampLikert(sp.answers[5] === 5 ? 4 : sp.answers[5] + 1),
        13: clampLikert(sp.answers[13] === 5 ? 4 : sp.answers[13] + 1),
      },
    };
    const mutEv = evaluateProfile(mutated, "en");
    smallDists.push(1 - jaccardSimilarity(baseEv.summary, mutEv.summary));
    const bfi = mutEv.report.selfReport.bfi;
    if (bfi.Neuroticism >= 65 && /supports composure under pressure/i.test(mutEv.summary)) smallContradictions++;
  }

  // 12. Large-delta sensitivity (25 profiles: invert all 54 items)
  const largeDists: number[] = [];
  let recChanged = 0;
  for (const sp of smallBase) {
    const baseEv = evaluateProfile(sp, "en");
    const flipped: LabProfileSpec = {
      ...sp,
      id: `${sp.id}_lg`,
      answers: invertAnswers(sp.answers),
    };
    const flipEv = evaluateProfile(flipped, "en");
    largeDists.push(1 - jaccardSimilarity(baseEv.summary, flipEv.summary));
    if (baseEv.playbookItems.join("|") !== flipEv.playbookItems.join("|")) recChanged++;
  }

  const worstExamples = worstOpposingPairs.slice(0, 3).map((p) => ({
    id: `${p.leftId} vs ${p.rightId}`,
    stratum: "opposing" as QualityLabStratum,
    note: `Jaccard similarity ${p.jaccard} despite BFI L1 score delta of ${p.scoreL1Delta} pts`,
  }));

  return {
    seed,
    totalProfiles: evaluated.length,
    stratumCounts,
    metrics: {
      exactSentenceRepetition: {
        totalSentenceOccurrences,
        uniqueSentences,
        overallRepetitionRatio: Number((1 - uniqueSentences / Math.max(1, totalSentenceOccurrences)).toFixed(4)),
        topRepeatedNarrative,
        topRepeatedDisclaimers,
      },
      narrativeSimilarity: {
        opposingPairsChecked: oppPairs.length,
        opposingMeanJaccard: Number((oppJaccards.reduce((s, v) => s + v, 0) / Math.max(1, oppJaccards.length)).toFixed(4)),
        opposingMedianJaccard: Number(median(oppJaccards).toFixed(4)),
        opposingP95Jaccard: Number(percentile(oppJaccards, 95).toFixed(4)),
        opposingMaxJaccard: Number(Math.max(0, ...oppJaccards).toFixed(4)),
        worstOpposingPairs,
      },
      contradictions: {
        count: contradictions.length,
        examples: contradictions.slice(0, 10),
      },
      unsupportedClaims: {
        count: unsupportedExamples.length,
        examples: unsupportedExamples.slice(0, 10),
      },
      scoreToNarrativeConsistency: {
        checksPerformed: scoreChecks,
        matches: scoreMatches,
        matchRate: Number((scoreMatches / Math.max(1, scoreChecks)).toFixed(4)),
        mismatches: scoreMismatches.slice(0, 10),
      },
      missingDataHandling: {
        profilesChecked: missingChecked.length,
        passed: missingChecked.length - missingFailures.length,
        failures: missingFailures.slice(0, 10),
      },
      deterministicReproducibility: {
        pairsChecked: repMap.size,
        byteIdenticalPairs,
        mismatches: detMismatches,
      },
      recommendationDiversity: {
        uniquePlaybookItems: uniquePlaybooks.size,
        uniqueExperiments: uniqueExperiments.size,
        totalPlaybookSlots,
      },
      traitInteractionCoverage: {
        distinctRuleIds: Object.keys(ruleFreq).length,
        ruleFrequencies: ruleFreq,
      },
      enEsParity: {
        profilesChecked: sample100.length,
        exactScoreParity,
        interactionCountParity,
        sectionCountParity,
        englishHeaderLeaksInEs,
      },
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
    },
    worstExamples,
  };
}
