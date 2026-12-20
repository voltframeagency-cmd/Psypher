import { IPIP_NEO_120_ITEMS, IPIP_NEO_120_METADATA } from "@/lib/psychology/modular/ipip-neo-120";

export type ModuleLicenseStatus =
  | "public_domain"
  | "licensing_pending_or_original_beta"
  | "ipip_hexaco_public_domain_candidate"
  | "original_beta_non_pvq"
  | "consenting_derived_comparison";

export interface ModularDimensionKey {
  id: string;
  label: string;
  plusItems: string[];
  minusItems: string[];
  minCompletionRatio: number;
}

export interface PsychometricModuleDefinition {
  id:
    | "ipip-50-v1"
    | "ipip-neo-120-v1"
    | "attachment-mod-v1"
    | "shadow-mod-v1"
    | "values-mod-v1"
    | "scenarios-mod-v1"
    | "compatibility-mod-v1";
  title: string;
  purpose: string;
  version: string;
  scoringKeyVersion: string;
  licenseStatus: ModuleLicenseStatus;
  citation: string;
  itemCount: number;
  estimatedMinutes: number;
  scaleMin: number;
  scaleMax: number;
  provenanceClass: "directly_assessed" | "derived_interpretation";
  itemReusePolicy: {
    canReuseFrom: string[];
    rationale: string;
  };
  dimensions: ModularDimensionKey[];
}

const makeSeq = (prefix: string, start: number, count: number): string[] =>
  Array.from({ length: count }, (_, i) => `${prefix}_${start + i}`);

/**
 * Versioned registry of Psypher's experimental modular assessment tracks.
 * Note: Full verbatim item text is intentionally omitted from this scaffold
 * until final attribution review and translation QA are completed.
 */
export const MODULAR_REGISTRY: Record<
  PsychometricModuleDefinition["id"],
  PsychometricModuleDefinition
> = {
  "ipip-50-v1": {
    id: "ipip-50-v1",
    title: "Quick Scan (IPIP-50 Big Five Factor Markers)",
    purpose: "Fast domain-level acquisition scan with zero commercial licensing blocker.",
    version: "1.0.0",
    scoringKeyVersion: "goldberg-ipip50-key-1.0.0",
    licenseStatus: "public_domain",
    citation: "Goldberg, L. R. (1992/1999). International Personality Item Pool (ori.org).",
    itemCount: 50,
    estimatedMinutes: 7,
    scaleMin: 1,
    scaleMax: 5,
    provenanceClass: "directly_assessed",
    itemReusePolicy: {
      canReuseFrom: [],
      rationale:
        "Standalone 50-item lexical Big-Five factor marker set; cannot populate IPIP-NEO-120 facet keys.",
    },
    dimensions: [
      { id: "EXTRAVERSION", label: "Extraversion", plusItems: makeSeq("ipip50_e", 1, 5), minusItems: makeSeq("ipip50_e", 6, 5), minCompletionRatio: 0.8 },
      { id: "AGREEABLENESS", label: "Agreeableness", plusItems: makeSeq("ipip50_a", 1, 5), minusItems: makeSeq("ipip50_a", 6, 5), minCompletionRatio: 0.8 },
      { id: "CONSCIENTIOUSNESS", label: "Conscientiousness", plusItems: makeSeq("ipip50_c", 1, 5), minusItems: makeSeq("ipip50_c", 6, 5), minCompletionRatio: 0.8 },
      { id: "EMOTIONAL_STABILITY", label: "Emotional Stability", plusItems: makeSeq("ipip50_es", 1, 5), minusItems: makeSeq("ipip50_es", 6, 5), minCompletionRatio: 0.8 },
      { id: "INTELLECT_IMAGINATION", label: "Intellect / Imagination", plusItems: makeSeq("ipip50_o", 1, 5), minusItems: makeSeq("ipip50_o", 6, 5), minCompletionRatio: 0.8 },
    ],
  },
  "ipip-neo-120-v1": {
    id: "ipip-neo-120-v1",
    title: "Deep Profile (IPIP-NEO-120)",
    purpose: "Premium 5-domain, 30-facet personality assessment in the public domain (experimental).",
    version: IPIP_NEO_120_METADATA.version,
    scoringKeyVersion: IPIP_NEO_120_METADATA.scoringKeyVersion,
    licenseStatus: "public_domain",
    citation: IPIP_NEO_120_METADATA.citation,
    itemCount: IPIP_NEO_120_METADATA.itemCount,
    estimatedMinutes: 16,
    scaleMin: IPIP_NEO_120_METADATA.scaleMin,
    scaleMax: IPIP_NEO_120_METADATA.scaleMax,
    provenanceClass: "directly_assessed",
    itemReusePolicy: {
      canReuseFrom: [],
      rationale:
        "IPIP-50 responses MUST NOT be blindly reused here: Goldberg's lexical Factor Markers differ in wording, factor orientation (Emotional Stability vs Neuroticism; Intellect vs Openness), and lack 30-facet structure.",
    },
    dimensions: (
      [
        ["NEUROTICISM", "Neuroticism"],
        ["EXTRAVERSION", "Extraversion"],
        ["OPENNESS", "Openness to Experience"],
        ["AGREEABLENESS", "Agreeableness"],
        ["CONSCIENTIOUSNESS", "Conscientiousness"],
      ] as const
    ).map(([id, label]) => {
      const domainItems = IPIP_NEO_120_ITEMS.filter((it) => it.domain === id);
      return {
        id,
        label,
        plusItems: domainItems.filter((it) => it.keyed === "+").map((it) => it.id),
        minusItems: domainItems.filter((it) => it.keyed === "-").map((it) => it.id),
        minCompletionRatio: 0.8,
      };
    }),
  },
  "attachment-mod-v1": {
    id: "attachment-mod-v1",
    title: "Relationship Module (Attachment Dimensions)",
    purpose: "Dedicated anxiety & avoidance relational reflection module.",
    version: "1.0.0",
    scoringKeyVersion: "attachment-mod-key-1.0.0",
    licenseStatus: "licensing_pending_or_original_beta",
    citation: "Pending commercial clearance (ECR-12/AAS) or original Psypher beta items.",
    itemCount: 12,
    estimatedMinutes: 3,
    scaleMin: 1,
    scaleMax: 5,
    provenanceClass: "directly_assessed",
    itemReusePolicy: { canReuseFrom: [], rationale: "Independent relational construct." },
    dimensions: [
      { id: "RELATIONAL_ANXIETY", label: "Relational Anxiety", plusItems: makeSeq("att_anx", 1, 5), minusItems: ["att_anx_6"], minCompletionRatio: 0.8 },
      { id: "RELATIONAL_AVOIDANCE", label: "Relational Avoidance", plusItems: makeSeq("att_avd", 1, 4), minusItems: makeSeq("att_avd", 5, 2), minCompletionRatio: 0.8 },
    ],
  },
  "shadow-mod-v1": {
    id: "shadow-mod-v1",
    title: "Shadow & Strategic Edge Module",
    purpose: "Public-domain IPIP-HEXACO Honesty-Humility & strategic tendency proxies.",
    version: "1.0.0",
    scoringKeyVersion: "shadow-ipip-hexaco-proxy-1.0.0",
    licenseStatus: "ipip_hexaco_public_domain_candidate",
    citation: "Ashton, Lee & Goldberg (2007) IPIP-HEXACO proxies (ori.org).",
    itemCount: 16,
    estimatedMinutes: 4,
    scaleMin: 1,
    scaleMax: 5,
    provenanceClass: "directly_assessed",
    itemReusePolicy: { canReuseFrom: [], rationale: "Independent integrity/strategic construct." },
    dimensions: [
      { id: "HONESTY_HUMILITY", label: "Honesty-Humility", plusItems: makeSeq("sh_hh", 1, 4), minusItems: makeSeq("sh_hh", 5, 4), minCompletionRatio: 0.8 },
      { id: "STRATEGIC_MANIPULATION", label: "Strategic Manipulation Proxy", plusItems: makeSeq("sh_sm", 1, 6), minusItems: makeSeq("sh_sm", 7, 2), minCompletionRatio: 0.8 },
    ],
  },
  "values-mod-v1": {
    id: "values-mod-v1",
    title: "Personal Motivations Module (Original Beta)",
    purpose: "Exploratory motivations ranking distinct from copyrighted Schwartz PVQ.",
    version: "1.0.0",
    scoringKeyVersion: "values-beta-key-1.0.0",
    licenseStatus: "original_beta_non_pvq",
    citation: "Original Psypher exploratory beta items (non-PVQ).",
    itemCount: 10,
    estimatedMinutes: 3,
    scaleMin: 1,
    scaleMax: 5,
    provenanceClass: "directly_assessed",
    itemReusePolicy: { canReuseFrom: [], rationale: "Distinct motivational construct; not equivalent to PVQ-21/RR." },
    dimensions: [
      { id: "AUTONOMY_GROWTH", label: "Autonomy & Growth", plusItems: makeSeq("val_ag", 1, 5), minusItems: [], minCompletionRatio: 0.8 },
      { id: "STABILITY_SECURITY", label: "Stability & Security", plusItems: makeSeq("val_ss", 1, 5), minusItems: [], minCompletionRatio: 0.8 },
    ],
  },
  "scenarios-mod-v1": {
    id: "scenarios-mod-v1",
    title: "Optional Response Framing Scenarios",
    purpose: "Proprietary communication scenario choices measuring framing style directly.",
    version: "1.0.0",
    scoringKeyVersion: "psypher-scenarios-1.0.0",
    licenseStatus: "original_beta_non_pvq",
    citation: "Psypher original scenario framing prompts (non-clinical).",
    itemCount: 5,
    estimatedMinutes: 3,
    scaleMin: 1,
    scaleMax: 3,
    provenanceClass: "directly_assessed",
    itemReusePolicy: { canReuseFrom: [], rationale: "Scenario preferences are standalone optional framing inputs." },
    dimensions: [
      { id: "FRAMING_PREFERENCE", label: "Framing Preference", plusItems: makeSeq("sc", 1, 5), minusItems: [], minCompletionRatio: 0.6 },
    ],
  },
  "compatibility-mod-v1": {
    id: "compatibility-mod-v1",
    title: "Compatibility Comparison Module",
    purpose: "Interpersonal comparison requiring two separate consenting participants.",
    version: "1.0.0",
    scoringKeyVersion: "compatibility-dyadic-1.0.0",
    licenseStatus: "consenting_derived_comparison",
    citation: "Derived comparison of two independently completed participant modules.",
    itemCount: 0,
    estimatedMinutes: 1,
    scaleMin: 0,
    scaleMax: 100,
    provenanceClass: "derived_interpretation",
    itemReusePolicy: {
      canReuseFrom: [],
      rationale: "Compares two separate participants' completed snapshots with explicit dual consent tokens.",
    },
    dimensions: [],
  },
};

export function canReuseResponses(
  sourceModuleId: string,
  targetModuleId: PsychometricModuleDefinition["id"]
): boolean {
  const target = MODULAR_REGISTRY[targetModuleId];
  return target.itemReusePolicy.canReuseFrom.includes(sourceModuleId);
}
