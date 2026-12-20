import { HybridReport, PsychologyEngine } from "@/lib/psychology/scoring";

export type MarketingProvenanceKind =
  | "directly_assessed"
  | "derived_interpretation"
  | "illustrative_model";

export interface MarketingPreviewTrait {
  name: string;
  shortLabel?: string;
  val: number;
}

export interface MarketingPreviewLayer {
  id: "BIG5" | "DARK" | "FRAMING";
  title: string;
  provenanceLabel: string;
  provenanceKind: MarketingProvenanceKind;
  desc: string;
  note: string;
  traits: MarketingPreviewTrait[];
  centerLabel: string;
}

/**
 * Single authoritative synthetic 54-item + scenario response fixture for all
 * landing-page marketing preview surfaces. Every displayed score, chart vertex,
 * and narrative summary is derived strictly from this exact response set via
 * `PsychologyEngine.generateHybridReport`.
 *
 * Profile character (synthetic example):
 * High Openness & Extraversion, moderate-low Conscientiousness & Agreeableness,
 * moderate-high Negative Emotionality, elevated strategic Machiavellianism,
 * direct scenario-framing preference.
 */
export const MARKETING_SAMPLE_ANSWERS: Record<number, number> = {
  // BFI-2-S Extraversion: plus [6, 11, 16], minus [1, 21, 26]
  1: 1, 6: 5, 11: 5, 16: 4, 21: 2, 26: 1,
  // BFI-2-S Agreeableness: plus [2, 12, 22], minus [7, 17, 27]
  2: 2, 7: 4, 12: 3, 17: 4, 22: 2, 27: 4,
  // BFI-2-S Conscientiousness: plus [13, 18, 23], minus [3, 8, 28]
  3: 4, 8: 3, 13: 2, 18: 3, 23: 2, 28: 3,
  // BFI-2-S Negative Emotionality: plus [4, 9, 29], minus [14, 19, 24]
  4: 4, 9: 4, 14: 2, 19: 3, 24: 2, 29: 4,
  // BFI-2-S Open-Mindedness: plus [5, 15, 25], minus [10, 20, 30]
  5: 5, 10: 1, 15: 5, 20: 2, 25: 4, 30: 1,
  // DTDD Machiavellianism [31..34]
  31: 4, 32: 5, 33: 4, 34: 5,
  // DTDD Psychopathy [35..38]
  35: 2, 36: 2, 37: 2, 38: 1,
  // DTDD Narcissism [39..42]
  39: 4, 40: 3, 41: 4, 42: 3,
  // AAS-12 Attachment [43..54]
  43: 3, 44: 4, 45: 4, 46: 3, 47: 3, 48: 4,
  49: 3, 50: 3, 51: 2, 52: 3, 53: 3, 54: 3,
};

export const MARKETING_SAMPLE_SCENARIOS: string[] = ["1A", "2A", "3C", "4A"];

export const MARKETING_SAMPLE_META = {
  reportId: "SAMPLE #PZ-8274",
  label: "Synthetic Sample Dossier",
  disclaimer:
    "Generated from a fixed synthetic 54-item + 4-scenario fixture via the live scoring engine. Not a real customer record.",
} as const;

const RAW_REPORT: HybridReport = PsychologyEngine.generateHybridReport(
  MARKETING_SAMPLE_ANSWERS,
  MARKETING_SAMPLE_SCENARIOS,
  "en"
);

export const MARKETING_SAMPLE_REPORT: HybridReport =
  PsychologyEngine.normalizeReport(RAW_REPORT);

function formatBand(score: number): string {
  if (score >= 70) return "High";
  if (score >= 55) return "Moderately high";
  if (score <= 30) return "Low";
  if (score <= 45) return "Moderately low";
  return "Balanced";
}

function buildMarketingPreviewLayers(report: HybridReport): MarketingPreviewLayer[] {
  const bfi = report.selfReport.bfi;
  const dt = report.selfReport.darkTriad;
  const ling = report.linguistic;
  const resilienceOverall = report.resilience?.Overall ?? 0;

  const bigFiveTraits: MarketingPreviewTrait[] = [
    { name: "Openness", shortLabel: "O", val: bfi.Openness },
    { name: "Conscientiousness", shortLabel: "C", val: bfi.Conscientiousness },
    { name: "Extraversion", shortLabel: "E", val: bfi.Extraversion },
    { name: "Agreeableness", shortLabel: "A", val: bfi.Agreeableness },
    { name: "Neuroticism", shortLabel: "N", val: bfi.Neuroticism },
  ];

  const sortedBfi = [...bigFiveTraits].sort((a, b) => b.val - a.val);
  const topTrait = sortedBfi[0];
  const secondTrait = sortedBfi[1];
  const lowTrait = sortedBfi[sortedBfi.length - 1];

  const bigFiveDesc = `Highest signals: ${topTrait.name} (${topTrait.val}%) and ${secondTrait.name} (${secondTrait.val}%). Lowest: ${lowTrait.name} (${lowTrait.val}%). Suggests rapid idea generation and outward energy with lower focus on consensus.`;

  const shadowTraits: MarketingPreviewTrait[] = [
    { name: "Machiavellianism", val: dt.Machiavellianism },
    { name: "Narcissism", val: dt.Narcissism },
    { name: "Psychopathy", val: dt.Psychopathy },
    { name: "Low Agreeableness", val: Math.max(0, 100 - bfi.Agreeableness) },
    { name: "Neuroticism", val: bfi.Neuroticism },
  ];

  const sortedDt = [
    { name: "Machiavellianism", val: dt.Machiavellianism },
    { name: "Narcissism", val: dt.Narcissism },
    { name: "Psychopathy", val: dt.Psychopathy },
  ].sort((a, b) => b.val - a.val);

  const shadowDesc = `${formatBand(sortedDt[0].val)} ${sortedDt[0].name} (${sortedDt[0].val}%) paired with lower ${sortedDt[2].name} (${sortedDt[2].val}%). Strategic planning outpaces impulsive detachment — non-clinical self-report pattern.`;

  const framingTraits: MarketingPreviewTrait[] = [
    { name: "Analytical Complexity", val: ling?.cognitiveComplexity ?? 0 },
    { name: "Certainty Framing", val: ling?.certaintlyLanguage ?? 0 },
    { name: "Direct Authority", val: ling?.powerLanguage ?? 0 },
    { name: "Authenticity", val: ling?.authenticityScore ?? 0 },
    { name: "Resilience (Derived)", val: resilienceOverall },
  ];

  const topFraming = [...framingTraits.slice(0, 4)].sort((a, b) => b.val - a.val)[0];
  const framingDesc = `Across 4 optional scenarios, ${topFraming.name} (${topFraming.val}%) leads your response style, alongside a BFI-derived Resilience index of ${resilienceOverall}%.`;

  return [
    {
      id: "BIG5",
      title: "01. PERSONALITY ARCHITECTURE",
      provenanceLabel: "Directly assessed · BFI-2-S",
      provenanceKind: "directly_assessed",
      desc: bigFiveDesc,
      note: "Computed live from the synthetic 30-item Big Five fixture.",
      traits: bigFiveTraits,
      centerLabel: "OCEAN",
    },
    {
      id: "DARK",
      title: "02. SHADOW PROFILE",
      provenanceLabel: "Directly assessed · DTDD",
      provenanceKind: "directly_assessed",
      desc: shadowDesc,
      note: "12-item Dirty Dozen indicators; Agreeableness & Neuroticism shown for context.",
      traits: shadowTraits,
      centerLabel: "DTDD",
    },
    {
      id: "FRAMING",
      title: "03. RESPONSE FRAMING",
      provenanceLabel: "Scenarios + BFI-derived",
      provenanceKind: "derived_interpretation",
      desc: framingDesc,
      note: "Behavioral scenario preferences paired with derived resilience estimate.",
      traits: framingTraits,
      centerLabel: "FRAMING",
    },
  ];
}

export const MARKETING_PREVIEW_LAYERS: MarketingPreviewLayer[] =
  buildMarketingPreviewLayers(MARKETING_SAMPLE_REPORT);
