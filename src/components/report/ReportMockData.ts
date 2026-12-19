import { HybridReport } from "@/lib/psychology/scoring";

export const MOCK_EXECUTIVE_SUMMARY = `# Sample Synthesis: Analytical Planner
This synthetic preview combines high Openness (88) and Conscientiousness (92) with lower Agreeableness (32). Responses in this pattern tend to favor structured reasoning, clear standards, and direct feedback over informal consensus.

# Practical Tendencies
In demanding work settings, this combination supports long-horizon planning and calm evaluation of trade-offs. At the same time, lower interpersonal accommodation can read as distant during collaborative decisions when expectations are left unstated.

# What to Watch
When execution pressure rises, reliance on individual judgment can crowd out early input from peers. Scheduling a brief review check-in before finalizing major choices helps surface risks without slowing progress.`;

export const MOCK_Alpha_REPORT: HybridReport = {
  selfReport: {
    bfi: { Openness: 88, Conscientiousness: 92, Extraversion: 45, Agreeableness: 32, Neuroticism: 58 },
    darkTriad: { Machiavellianism: 84, Psychopathy: 22, Narcissism: 68 },
    attachment: { Style: "Dismissive-Avoidant", Security: 15, Anxiety: 48, Avoidance: 89 },
    cognitiveWiring: "INTJ"
  },
  cognitive: {
    Type: "INTJ Mastermind",
    Functions: {
      "Adaptive Observation": 95,
      "Objective Analysis": 42,
      "External Engagement": 65,
      "Internal Reflector": 88
    }
  },
  linguistic: {
    cognitiveComplexity: 92,
    emotionalTone: 38,
    socialOrientation: 15,
    certaintlyLanguage: 82,
    tentativeLanguage: 12,
    powerLanguage: 75,
    affiliationLanguage: 18,
    analyticalThinking: 94,
    authenticityScore: 25,
    cloakingScore: 68,
    wordCount: 452,
    avgSentenceLength: 28,
    vocabularyRichness: 72
  },
  congruency: [
    { 
      dimension: "Extraversion", 
      selfReportScore: 45, 
      linguisticScore: 15, 
      discrepancy: 30, 
      direction: "inflated", 
      interpretation: "You see yourself as more social than your language patterns suggest.", 
      evidenceSnippets: [
        "I typically prefer structural planning over team syncs to ensure speed...",
        "Most communication is handled via direct documentation to bypass meetups..."
      ] 
    },
    { 
      dimension: "Agreeableness", 
      selfReportScore: 32, 
      linguisticScore: 18, 
      discrepancy: 14, 
      direction: "aligned", 
      interpretation: "Your reported empathy aligns with language metadata.", 
      evidenceSnippets: [
        "To facilitate team progress, I worked with developers to define common ground...",
        "We should establish clarity to ensure everyone aligns on this pivot..."
      ] 
    }
  ],
  schwartz: { SelfDirection: 85, Power: 92, Achievement: 88, Hedonism: 42, Stimulation: 75, Benevolence: 22, Universalism: 35, Conformity: 15, Tradition: 12, Security: 25 },
  resilience: { Overall: 82, Durability: 85, Flexibility: 45, Recovery: 65, Resourcefulness: 88 },
  hasTextSample: true,
  overallCongruencyScore: 78
};

export const MOCK_Beta_REPORT = {
  bfi: { Openness: 65, Conscientiousness: 45, Extraversion: 85, Agreeableness: 78, Neuroticism: 30 },
  darkTriad: { Machiavellianism: 35, Psychopathy: 12, Narcissism: 40 },
  attachment: { Style: "Secure", Security: 85, Anxiety: 15, Avoidance: 20 }
};
