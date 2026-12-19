import { QUICK_SCAN_QUESTIONS, FULL_DECODE_QUESTIONS } from "@/config/questions";

export interface PsypherScores {
  bfi: {
    Openness: number;
    Conscientiousness: number;
    Extraversion: number;
    Agreeableness: number;
    Neuroticism: number;
  };
  darkTriad: {
    Machiavellianism: number;
    Psychopathy: number;
    Narcissism: number;
  };
  attachment: {
    Closeness: number;
    Dependency: number;
    Anxiety: number;
    Style: "Secure" | "Anxious" | "Avoidant" | "Fearful";
  };
  frameworks: {
    shadowProfile: number;
    resilienceIndex: number;
    cognitiveWiring: number;
    socialInfluence: number;
    executiveFunction: number;
    emotionalMaturity: number;
  };
}

/**
 * Legacy helper retained solely for `src/lib/ai/gemini.ts`.
 * New development should use `PsychologyEngine` in `src/lib/psychology/scoring.ts`.
 */
export function calculatePsypherScores(answers: Record<number, number>): PsypherScores {
  const allQs = [...QUICK_SCAN_QUESTIONS, ...FULL_DECODE_QUESTIONS];
  const qMap = new Map(allQs.map((q) => [q.id, q]));

  const bfiSums: Record<string, number> = {
    Openness: 0,
    Conscientiousness: 0,
    Extraversion: 0,
    Agreeableness: 0,
    Neuroticism: 0,
  };
  const bfiCounts: Record<string, number> = {
    Openness: 0,
    Conscientiousness: 0,
    Extraversion: 0,
    Agreeableness: 0,
    Neuroticism: 0,
  };

  const dtSums: Record<string, number> = {
    Machiavellianism: 0,
    Psychopathy: 0,
    Narcissism: 0,
  };
  const dtCounts: Record<string, number> = {
    Machiavellianism: 0,
    Psychopathy: 0,
    Narcissism: 0,
  };

  const attSums: Record<string, number> = {
    Closeness: 0,
    Dependency: 0,
    Anxiety: 0,
  };
  const attCounts: Record<string, number> = {
    Closeness: 0,
    Dependency: 0,
    Anxiety: 0,
  };

  Object.entries(answers).forEach(([id, val]) => {
    const q = qMap.get(Number(id));
    if (!q) return;

    const finalVal = q.reverse ? q.maxScore + 1 - val : val;

    if (q.category === "BFI" && q.facet in bfiSums) {
      bfiSums[q.facet] += finalVal;
      bfiCounts[q.facet]++;
    } else if (q.category === "DT" && q.facet in dtSums) {
      dtSums[q.facet] += finalVal;
      dtCounts[q.facet]++;
    } else if (q.category === "ATTACH" && q.facet in attSums) {
      attSums[q.facet] += finalVal;
      attCounts[q.facet]++;
    }
  });

  const avg = (sums: Record<string, number>, counts: Record<string, number>, key: string) =>
    counts[key] > 0 ? sums[key] / counts[key] : 3;

  const bfi = {
    Openness: avg(bfiSums, bfiCounts, "Openness"),
    Conscientiousness: avg(bfiSums, bfiCounts, "Conscientiousness"),
    Extraversion: avg(bfiSums, bfiCounts, "Extraversion"),
    Agreeableness: avg(bfiSums, bfiCounts, "Agreeableness"),
    Neuroticism: avg(bfiSums, bfiCounts, "Neuroticism"),
  };

  const darkTriad = {
    Machiavellianism: avg(dtSums, dtCounts, "Machiavellianism"),
    Psychopathy: avg(dtSums, dtCounts, "Psychopathy"),
    Narcissism: avg(dtSums, dtCounts, "Narcissism"),
  };

  const Closeness = avg(attSums, attCounts, "Closeness");
  const Dependency = avg(attSums, attCounts, "Dependency");
  const Anxiety = avg(attSums, attCounts, "Anxiety");

  let Style: "Secure" | "Anxious" | "Avoidant" | "Fearful";
  if (Closeness >= 3.5 && Anxiety <= 2.5) Style = "Secure";
  else if (Anxiety > 3.0 && Closeness >= 3.0) Style = "Anxious";
  else if (Closeness < 3.0 && Anxiety < 3.0) Style = "Avoidant";
  else Style = "Fearful";

  return {
    bfi,
    darkTriad,
    attachment: { Closeness, Dependency, Anxiety, Style },
    frameworks: {
      shadowProfile: Math.round(((darkTriad.Machiavellianism + darkTriad.Psychopathy + darkTriad.Narcissism) / 3) * 20),
      resilienceIndex: Math.round(((bfi.Conscientiousness + (6 - bfi.Neuroticism)) / 2) * 20),
      cognitiveWiring: Math.round(((bfi.Openness + bfi.Conscientiousness) / 2) * 20),
      socialInfluence: Math.round(((bfi.Extraversion + darkTriad.Narcissism) / 2) * 20),
      executiveFunction: Math.round(bfi.Conscientiousness * 20),
      emotionalMaturity: Math.round(((bfi.Agreeableness + (6 - bfi.Neuroticism)) / 2) * 20),
    },
  };
}
