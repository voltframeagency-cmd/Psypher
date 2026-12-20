import { HybridReport, PsychologyEngine } from "@/lib/psychology/scoring";
import { ReportEngine } from "@/lib/psychology/engine";
import {
  generateTraitInteractions,
  type TraitInteractionInsight,
} from "@/lib/psychology/interactions";
import { getDimensionProvenance } from "@/lib/psychology/provenance";

export interface SyntheticProfileSpec {
  id: string;
  label: string;
  description: string;
  answers: Record<number, number>;
  scenarios: string[];
}

function makeBase(
  overrides: Partial<Record<number, number>>,
  fill: number = 3
): Record<number, number> {
  const out: Record<number, number> = {};
  for (let i = 1; i <= 54; i++) out[i] = fill;
  for (const [k, v] of Object.entries(overrides)) {
    if (typeof v === "number") out[Number(k)] = v;
  }
  return out;
}

export const SYNTHETIC_PROFILE_SPECS: SyntheticProfileSpec[] = [
  {
    id: "divergent-explorer",
    label: "Divergent Explorer",
    description: "High Openness & Extraversion, lower Conscientiousness & Agreeableness.",
    answers: makeBase({
      1: 1, 6: 5, 11: 5, 16: 5, 21: 1, 26: 1, // E high
      2: 2, 7: 4, 12: 2, 17: 4, 22: 2, 27: 4, // A low
      3: 5, 8: 4, 13: 2, 18: 2, 23: 1, 28: 4, // C low
      4: 4, 9: 4, 14: 2, 19: 3, 24: 2, 29: 4, // N high
      5: 5, 10: 1, 15: 5, 20: 1, 25: 5, 30: 1, // O high
      31: 4, 32: 5, 33: 4, 34: 5, // Mach high
      35: 2, 36: 1, 37: 2, 38: 1, // Psych low
      39: 4, 40: 4, 41: 4, 42: 3, // Narc mod-high
      43: 3, 44: 4, 45: 4, 46: 3, 47: 3, 48: 4, 49: 3, 50: 3, 51: 2, 52: 3, 53: 3, 54: 3,
    }),
    scenarios: ["1A", "2A", "3C", "4A"],
  },
  {
    id: "vigilant-builder",
    label: "Vigilant Builder",
    description: "High Conscientiousness & Emotional Sensitivity, structured and thorough.",
    answers: makeBase({
      1: 4, 6: 2, 11: 2, 16: 2, 21: 4, 26: 4, // E low
      2: 4, 7: 2, 12: 4, 17: 2, 22: 4, 27: 2, // A high
      3: 1, 8: 1, 13: 5, 18: 5, 23: 5, 28: 1, // C high
      4: 5, 9: 4, 14: 1, 19: 2, 24: 1, 29: 5, // N high
      5: 3, 10: 3, 15: 3, 20: 3, 25: 3, 30: 3, // O mid
      31: 2, 32: 2, 33: 2, 34: 2,
      35: 1, 36: 1, 37: 1, 38: 1,
      39: 2, 40: 2, 41: 2, 42: 2,
      43: 3, 44: 2, 45: 5, 46: 4, 47: 2, 48: 5, 49: 4, 50: 5, 51: 4, 52: 2, 53: 4, 54: 2,
    }),
    scenarios: ["1C", "2C", "3B", "4A"],
  },
  {
    id: "calm-operator",
    label: "Calm Operator",
    description: "Low Neuroticism & Agreeableness, high Conscientiousness, steady under stress.",
    answers: makeBase({
      1: 3, 6: 3, 11: 4, 16: 3, 21: 3, 26: 3,
      2: 1, 7: 5, 12: 1, 17: 5, 22: 1, 27: 5, // A very low
      3: 1, 8: 2, 13: 5, 18: 5, 23: 4, 28: 1, // C high
      4: 1, 9: 1, 14: 5, 19: 5, 24: 5, 29: 1, // N very low
      5: 2, 10: 4, 15: 2, 20: 4, 25: 2, 30: 4, // O low
      31: 5, 32: 5, 33: 4, 34: 4,
      35: 2, 36: 2, 37: 1, 38: 2,
      39: 3, 40: 3, 41: 3, 42: 2,
      43: 1, 44: 5, 45: 1, 46: 1, 47: 5, 48: 1, 49: 2, 50: 1, 51: 1, 52: 5, 53: 1, 54: 5,
    }),
    scenarios: ["1A", "2A", "3A", "4A"],
  },
  {
    id: "quiet-architect",
    label: "Quiet Architect",
    description: "Introverted, high Openness & Conscientiousness, analytical autonomy.",
    answers: makeBase({
      1: 5, 6: 1, 11: 1, 16: 2, 21: 5, 26: 5,
      2: 2, 7: 4, 12: 2, 17: 4, 22: 2, 27: 4,
      3: 1, 8: 1, 13: 5, 18: 5, 23: 5, 28: 1,
      4: 2, 9: 2, 14: 4, 19: 4, 24: 4, 29: 2,
      5: 5, 10: 1, 15: 5, 20: 1, 25: 5, 30: 1,
      31: 3, 32: 4, 33: 3, 34: 4,
      35: 1, 36: 1, 37: 2, 38: 1,
      39: 2, 40: 3, 41: 2, 42: 2,
      43: 2, 44: 4, 45: 2, 46: 2, 47: 4, 48: 2, 49: 2, 50: 2, 51: 2, 52: 4, 53: 2, 54: 4,
    }),
    scenarios: ["1B", "2A", "3C", "4A"],
  },
  {
    id: "harmonizer",
    label: "Empathetic Harmonizer",
    description: "High Agreeableness & Extraversion, low shadow scores, anxious-attuned.",
    answers: makeBase({
      1: 2, 6: 4, 11: 4, 16: 5, 21: 2, 26: 2,
      2: 5, 7: 1, 12: 5, 17: 1, 22: 5, 27: 1,
      3: 2, 8: 2, 13: 4, 18: 3, 23: 4, 28: 2,
      4: 4, 9: 3, 14: 2, 19: 3, 24: 3, 29: 4,
      5: 4, 10: 2, 15: 4, 20: 2, 25: 4, 30: 2,
      31: 1, 32: 1, 33: 2, 34: 1,
      35: 1, 36: 1, 37: 1, 38: 1,
      39: 1, 40: 2, 41: 1, 42: 1,
      43: 5, 44: 1, 45: 4, 46: 5, 47: 1, 48: 5, 49: 4, 50: 4, 51: 5, 52: 2, 53: 4, 54: 1,
    }),
    scenarios: ["1C", "2C", "3B", "4C"],
  },
  {
    id: "all-neutral",
    label: "Uniform Neutral (Midpoint)",
    description: "All 54 items answered 3; tests low-signal restraint without invented traits.",
    answers: makeBase({}, 3),
    scenarios: [],
  },
  {
    id: "missing-scenarios",
    label: "Partial (No Optional Scenarios)",
    description: "Complete core scales with zero optional framing input to test omission.",
    answers: makeBase({
      1: 2, 6: 4, 11: 4, 16: 4, 21: 2, 26: 2,
      2: 3, 7: 3, 12: 4, 17: 2, 22: 4, 27: 2,
      3: 2, 8: 2, 13: 4, 18: 4, 23: 4, 28: 2,
      4: 2, 9: 2, 14: 4, 19: 4, 24: 4, 29: 2,
      5: 4, 10: 2, 15: 4, 20: 2, 25: 4, 30: 2,
    }),
    scenarios: [],
  },
  {
    id: "ambitious-restrained",
    label: "Ambitious & Restrained",
    description: "Elevated Narcissism with low Psychopathy and high Openness.",
    answers: makeBase({
      1: 1, 6: 5, 11: 4, 16: 5, 21: 1, 26: 2,
      2: 2, 7: 4, 12: 3, 17: 3, 22: 2, 27: 4,
      3: 2, 8: 2, 13: 4, 18: 4, 23: 4, 28: 2,
      4: 2, 9: 2, 14: 4, 19: 4, 24: 4, 29: 2,
      5: 5, 10: 1, 15: 5, 20: 1, 25: 4, 30: 2,
      31: 3, 32: 4, 33: 3, 34: 3,
      35: 1, 36: 1, 37: 1, 38: 2,
      39: 5, 40: 4, 41: 5, 42: 4,
      43: 4, 44: 2, 45: 2, 46: 4, 47: 2, 48: 2, 49: 2, 50: 2, 51: 3, 52: 4, 53: 2, 54: 2,
    }),
    scenarios: ["1A", "2A", "3A", "4A"],
  },
];

export interface GeneratedSyntheticProfile {
  spec: SyntheticProfileSpec;
  report: HybridReport;
  summary: string;
  interactions: TraitInteractionInsight[];
  provenance: {
    bigFive: string;
    darkTriad: string;
    attachment: string;
    responseFraming: string;
    congruency: string;
    cognitiveWiring: string;
    schwartz: string;
  };
  missingDataFlags: string[];
}

export function buildSyntheticProfile(
  spec: SyntheticProfileSpec,
  locale: "en" | "es" = "en"
): GeneratedSyntheticProfile {
  const raw = PsychologyEngine.generateHybridReport(
    spec.answers,
    spec.scenarios.length > 0 ? spec.scenarios : undefined,
    locale
  );
  const report = PsychologyEngine.normalizeReport(raw);
  const summary = ReportEngine.generateDeterministicExecutiveSummary(report, locale);
  const interactions = generateTraitInteractions(report, locale);

  const provenance = {
    bigFive: getDimensionProvenance(report, "bigFive").label,
    darkTriad: getDimensionProvenance(report, "darkTriad").label,
    attachment: getDimensionProvenance(report, "attachment").label,
    responseFraming: getDimensionProvenance(report, "responseFraming").label,
    congruency: getDimensionProvenance(report, "congruency").label,
    cognitiveWiring: getDimensionProvenance(report, "cognitiveWiring").label,
    schwartz: getDimensionProvenance(report, "schwartz").label,
  };

  const missingDataFlags: string[] = [];
  if (!report.hasTextSample) {
    missingDataFlags.push("Optional scenario framing not provided — congruency omitted.");
  }
  if (report.completionMetrics && report.completionMetrics.missingCount > 0) {
    missingDataFlags.push(`${report.completionMetrics.missingCount} core items missing.`);
  }
  if (report.modifyingIndices?.isInvalid) {
    missingDataFlags.push("Response validity flag: low disclosure or extreme desirability.");
  }

  return { spec, report, summary, interactions, provenance, missingDataFlags };
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/^#+\s*/g, "").trim())
    .filter((s) => s.length >= 25);
}

export interface ProfileComparisonResult {
  scoreDeltas: Record<string, number>;
  identicalSentences: string[];
  sharedInteractionIds: string[];
  distinctInteractionCount: number;
  contradictionWarnings: string[];
}

export function compareSyntheticProfiles(
  a: GeneratedSyntheticProfile,
  b: GeneratedSyntheticProfile
): ProfileComparisonResult {
  const bfiKeys = ["Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Neuroticism"];
  const scoreDeltas: Record<string, number> = {};
  for (const k of bfiKeys) {
    scoreDeltas[k] = (a.report.selfReport.bfi[k] ?? 0) - (b.report.selfReport.bfi[k] ?? 0);
  }

  const sA = new Set(splitSentences(a.summary));
  const sB = new Set(splitSentences(b.summary));
  const identicalSentences = Array.from(sA).filter((s) => sB.has(s));

  const idsA = new Set(a.interactions.map((i) => i.id));
  const idsB = new Set(b.interactions.map((i) => i.id));
  const sharedInteractionIds = Array.from(idsA).filter((id) => idsB.has(id));
  const distinctInteractionCount =
    new Set([...idsA, ...idsB]).size - sharedInteractionIds.length;

  const contradictionWarnings: string[] = [];
  for (const p of [a, b]) {
    if (
      p.report.selfReport.bfi.Conscientiousness < 45 &&
      /dominant.*Conscientiousness|high Conscientiousness/i.test(p.summary)
    ) {
      contradictionWarnings.push(`${p.spec.id}: low Conscientiousness cited as high`);
    }
    if (!p.report.hasTextSample && p.report.overallCongruencyScore !== null) {
      contradictionWarnings.push(`${p.spec.id}: congruency present without framing input`);
    }
  }

  return {
    scoreDeltas,
    identicalSentences,
    sharedInteractionIds,
    distinctInteractionCount,
    contradictionWarnings,
  };
}
