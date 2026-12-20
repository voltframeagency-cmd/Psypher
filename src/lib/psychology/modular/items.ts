import { IPIP_NEO_120_ITEMS } from "@/lib/psychology/modular/ipip-neo-120";

/**
 * Experimental public-domain item specifications for Psypher's modular track.
 * Strictly isolated behind `isModularExperimentalEnabled()` (dev-only flag).
 *
 * Licensing & Attribution:
 * - IPIP-50 Big Five Factor Markers: Lewis R. Goldberg (1992/1999), ori.org — Public Domain.
 * - IPIP-NEO-120 Facet Framework: John A. Johnson (2014), J. Res. Pers. 51, 78-89 — Public Domain.
 *   Note: Verbatim reuse of IPIP-50 answers inside IPIP-NEO-120 is prohibited until
 *   item-by-item key equivalence is formally verified.
 */

export interface ModularItemSpec {
  id: string;
  dimensionId: string;
  keyed: "+" | "-";
  prompt: string;
}

export const IPIP_50_ITEMS: ModularItemSpec[] = [
  // Extraversion (5+, 5-)
  { id: "ipip50_e_1", dimensionId: "EXTRAVERSION", keyed: "+", prompt: "Am the life of the party." },
  { id: "ipip50_e_2", dimensionId: "EXTRAVERSION", keyed: "+", prompt: "Feel comfortable around people." },
  { id: "ipip50_e_3", dimensionId: "EXTRAVERSION", keyed: "+", prompt: "Start conversations." },
  { id: "ipip50_e_4", dimensionId: "EXTRAVERSION", keyed: "+", prompt: "Talk to a lot of different people at parties." },
  { id: "ipip50_e_5", dimensionId: "EXTRAVERSION", keyed: "+", prompt: "Don't mind being the center of attention." },
  { id: "ipip50_e_6", dimensionId: "EXTRAVERSION", keyed: "-", prompt: "Don't talk a lot." },
  { id: "ipip50_e_7", dimensionId: "EXTRAVERSION", keyed: "-", prompt: "Keep in the background." },
  { id: "ipip50_e_8", dimensionId: "EXTRAVERSION", keyed: "-", prompt: "Have little to say." },
  { id: "ipip50_e_9", dimensionId: "EXTRAVERSION", keyed: "-", prompt: "Don't like to draw attention to myself." },
  { id: "ipip50_e_10", dimensionId: "EXTRAVERSION", keyed: "-", prompt: "Am quiet around strangers." },

  // Agreeableness (5+, 5-)
  { id: "ipip50_a_1", dimensionId: "AGREEABLENESS", keyed: "+", prompt: "Am interested in people." },
  { id: "ipip50_a_2", dimensionId: "AGREEABLENESS", keyed: "+", prompt: "Sympathize with others' feelings." },
  { id: "ipip50_a_3", dimensionId: "AGREEABLENESS", keyed: "+", prompt: "Have a soft heart." },
  { id: "ipip50_a_4", dimensionId: "AGREEABLENESS", keyed: "+", prompt: "Take time out for others." },
  { id: "ipip50_a_5", dimensionId: "AGREEABLENESS", keyed: "+", prompt: "Feel others' emotions." },
  { id: "ipip50_a_6", dimensionId: "AGREEABLENESS", keyed: "-", prompt: "Am not really interested in others." },
  { id: "ipip50_a_7", dimensionId: "AGREEABLENESS", keyed: "-", prompt: "Insult people." },
  { id: "ipip50_a_8", dimensionId: "AGREEABLENESS", keyed: "-", prompt: "Am not interested in other people's problems." },
  { id: "ipip50_a_9", dimensionId: "AGREEABLENESS", keyed: "-", prompt: "Feel little concern for others." },
  { id: "ipip50_a_10", dimensionId: "AGREEABLENESS", keyed: "-", prompt: "Am hard to get to know." },

  // Conscientiousness (5+, 5-)
  { id: "ipip50_c_1", dimensionId: "CONSCIENTIOUSNESS", keyed: "+", prompt: "Am always prepared." },
  { id: "ipip50_c_2", dimensionId: "CONSCIENTIOUSNESS", keyed: "+", prompt: "Pay attention to details." },
  { id: "ipip50_c_3", dimensionId: "CONSCIENTIOUSNESS", keyed: "+", prompt: "Get chores done right away." },
  { id: "ipip50_c_4", dimensionId: "CONSCIENTIOUSNESS", keyed: "+", prompt: "Like order." },
  { id: "ipip50_c_5", dimensionId: "CONSCIENTIOUSNESS", keyed: "+", prompt: "Follow a schedule." },
  { id: "ipip50_c_6", dimensionId: "CONSCIENTIOUSNESS", keyed: "-", prompt: "Leave my belongings around." },
  { id: "ipip50_c_7", dimensionId: "CONSCIENTIOUSNESS", keyed: "-", prompt: "Make a mess of things." },
  { id: "ipip50_c_8", dimensionId: "CONSCIENTIOUSNESS", keyed: "-", prompt: "Often forget to put things back in their proper place." },
  { id: "ipip50_c_9", dimensionId: "CONSCIENTIOUSNESS", keyed: "-", prompt: "Shirk my duties." },
  { id: "ipip50_c_10", dimensionId: "CONSCIENTIOUSNESS", keyed: "-", prompt: "Neglect my responsibilities." },

  // Emotional Stability (5+, 5-)
  { id: "ipip50_es_1", dimensionId: "EMOTIONAL_STABILITY", keyed: "+", prompt: "Am relaxed most of the time." },
  { id: "ipip50_es_2", dimensionId: "EMOTIONAL_STABILITY", keyed: "+", prompt: "Seldom feel blue." },
  { id: "ipip50_es_3", dimensionId: "EMOTIONAL_STABILITY", keyed: "+", prompt: "Rarely get irritated." },
  { id: "ipip50_es_4", dimensionId: "EMOTIONAL_STABILITY", keyed: "+", prompt: "Keep my emotions steady under pressure." },
  { id: "ipip50_es_5", dimensionId: "EMOTIONAL_STABILITY", keyed: "+", prompt: "Stay calm when plans shift unexpectedly." },
  { id: "ipip50_es_6", dimensionId: "EMOTIONAL_STABILITY", keyed: "-", prompt: "Get stressed out easily." },
  { id: "ipip50_es_7", dimensionId: "EMOTIONAL_STABILITY", keyed: "-", prompt: "Worry about things." },
  { id: "ipip50_es_8", dimensionId: "EMOTIONAL_STABILITY", keyed: "-", prompt: "Am easily disturbed." },
  { id: "ipip50_es_9", dimensionId: "EMOTIONAL_STABILITY", keyed: "-", prompt: "Get upset easily." },
  { id: "ipip50_es_10", dimensionId: "EMOTIONAL_STABILITY", keyed: "-", prompt: "Change my mood a lot." },

  // Intellect / Imagination (5+, 5-)
  { id: "ipip50_o_1", dimensionId: "INTELLECT_IMAGINATION", keyed: "+", prompt: "Have a rich vocabulary." },
  { id: "ipip50_o_2", dimensionId: "INTELLECT_IMAGINATION", keyed: "+", prompt: "Have a vivid imagination." },
  { id: "ipip50_o_3", dimensionId: "INTELLECT_IMAGINATION", keyed: "+", prompt: "Have excellent ideas." },
  { id: "ipip50_o_4", dimensionId: "INTELLECT_IMAGINATION", keyed: "+", prompt: "Am quick to understand things." },
  { id: "ipip50_o_5", dimensionId: "INTELLECT_IMAGINATION", keyed: "+", prompt: "Use difficult words." },
  { id: "ipip50_o_6", dimensionId: "INTELLECT_IMAGINATION", keyed: "-", prompt: "Have difficulty understanding abstract ideas." },
  { id: "ipip50_o_7", dimensionId: "INTELLECT_IMAGINATION", keyed: "-", prompt: "Am not interested in abstract ideas." },
  { id: "ipip50_o_8", dimensionId: "INTELLECT_IMAGINATION", keyed: "-", prompt: "Do not have a good imagination." },
  { id: "ipip50_o_9", dimensionId: "INTELLECT_IMAGINATION", keyed: "-", prompt: "Avoid philosophical discussions." },
  { id: "ipip50_o_10", dimensionId: "INTELLECT_IMAGINATION", keyed: "-", prompt: "Prefer familiar routines over abstract speculation." },
];

export const IPIP_NEO_120_FACETS: Record<string, string[]> = {
  NEUROTICISM: ["Anxiety", "Anger", "Depression", "Self-Consciousness", "Immoderation", "Vulnerability"],
  EXTRAVERSION: ["Friendliness", "Gregariousness", "Assertiveness", "Activity Level", "Excitement-Seeking", "Cheerfulness"],
  OPENNESS: ["Imagination", "Artistic Interests", "Emotionality", "Adventurousness", "Intellect", "Liberalism"],
  AGREEABLENESS: ["Trust", "Morality", "Altruism", "Cooperation", "Modesty", "Sympathy"],
  CONSCIENTIOUSNESS: ["Self-Efficacy", "Orderliness", "Dutifulness", "Achievement-Striving", "Self-Discipline", "Cautiousness"],
};

export const MODULE_SAMPLE_ITEMS: Record<string, ModularItemSpec[]> = {
  "ipip-50-v1": IPIP_50_ITEMS,
  "ipip-neo-120-v1": IPIP_NEO_120_ITEMS.map((it) => ({
    id: it.id,
    dimensionId: it.domain,
    keyed: it.keyed,
    prompt: it.prompt,
  })),
  "values-mod-v1": [
    { id: "val_ag_1", dimensionId: "AUTONOMY_GROWTH", keyed: "+", prompt: "I prioritize freedom to shape my own direction over predictable security." },
    { id: "val_ag_2", dimensionId: "AUTONOMY_GROWTH", keyed: "+", prompt: "Learning unfamiliar skills energizes me more than perfecting routine tasks." },
    { id: "val_ss_1", dimensionId: "STABILITY_SECURITY", keyed: "+", prompt: "Clear long-term stability guides most of my major commitments." },
    { id: "val_ss_2", dimensionId: "STABILITY_SECURITY", keyed: "+", prompt: "I prefer environments with explicit expectations and steady norms." },
  ],
};
