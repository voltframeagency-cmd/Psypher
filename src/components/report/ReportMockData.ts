import { HybridReport } from "@/lib/psychology/scoring";

export const MOCK_EXECUTIVE_SUMMARY = `# Executive Summary: The Architect Map
Your profile reflects a rare alignment between objective logic and long-term vision. Most professionals struggle with the "noise" of social momentum or emotional reactive cycles, but you operate with analytical precision. You do not merely participate in the market; you design the systems that define its boundaries.
# STRATEGIC_BRIEF
You navigate high-stakes environments via a "Strategic Edge." You process social data not as emotional cues, but as variables in a logic-based equation. This allows for unmatched clarity in negotiation, but it can create an "Analytical Isolation" effect. You are building a framework in a vacuum.

# CRITICAL_RISK
If you fail to bridge this isolation, your proprietary systems will inevitably calcify. You will own the most efficient architecture in a ghost town of your own making, losing the very influence you've worked to secure..`;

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
