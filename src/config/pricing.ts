export type PricingTierId = "core" | "dossier" | "executive";

export interface PricingTier {
  id: PricingTierId;
  name: string;
  shortName: string;
  priceUsd: number;
  unitAmountCents: number;
  priceLabel: string;
  anchorLabel: string;
  tagline: string;
  description: string;
  ctaLabel: string;
  highlighted: boolean;
  features: string[];
  aliases: string[];
}

/**
 * Single source of truth for Psypher one-time purchase tiers.
 * Legacy query-param aliases ("basic", "quick", "deep", "compatibility", "full_decode")
 * are resolved strictly on the server so client-supplied prices are never trusted.
 */
export const PRICING_TIERS: Record<PricingTierId, PricingTier> = {
  core: {
    id: "core",
    name: "Core Profile Blueprint",
    shortName: "Core Blueprint",
    priceUsd: 20,
    unitAmountCents: 2000,
    priceLabel: "$20",
    anchorLabel: "Foundation",
    tagline: "Essential Architecture",
    description:
      "A calibrated baseline reading of your Big Five trait architecture with published reference-based uncertainty bands.",
    ctaLabel: "Select Core Blueprint — $20",
    highlighted: false,
    features: [
      "Big Five (BFI-2-S) Architecture",
      "Reference-Based Uncertainty Bands",
      "Dominant Trait Summary",
      "Permanent Magic-Link Access",
    ],
    aliases: ["basic", "quick", "tier1", "core_blueprint"],
  },
  dossier: {
    id: "dossier",
    name: "Personal Intelligence Dossier",
    shortName: "Personal Dossier",
    priceUsd: 50,
    unitAmountCents: 5000,
    priceLabel: "$50",
    anchorLabel: "Flagship Dossier",
    tagline: "Recommended · Complete 7-Framework Readout",
    description:
      "The flagship Personal Intelligence Dossier. Seven integrated psychometric frameworks, response-framing congruency, and an executable playbook.",
    ctaLabel: "Unlock Personal Dossier — $50",
    highlighted: true,
    features: [
      "All 7 Psychometric Frameworks",
      "Behavioral Shadow Indicators (DTDD)",
      "Attachment & Relational Matrix",
      "Cognitive Wiring & Schwartz Values",
      "Response Framing & Congruency Index",
      "Pressure Response Contrast Overlay",
      "Prescriptive Playbook & Signature Card",
    ],
    aliases: ["deep", "tier2", "personal_dossier"],
  },
  executive: {
    id: "executive",
    name: "Executive Dyadic Dossier",
    shortName: "Dyadic Dossier",
    priceUsd: 100,
    unitAmountCents: 10000,
    priceLabel: "$100",
    anchorLabel: "High Anchor · Two Profiles",
    tagline: "Comparative Two-Profile Intelligence",
    description:
      "Two complete Personal Intelligence Dossiers paired with a dyadic friction matrix, power dynamics map, and alignment blueprint.",
    ctaLabel: "Unlock Dyadic Dossier — $100",
    highlighted: false,
    features: [
      "Two Full Personal Intelligence Dossiers",
      "Dyadic Friction & Conflict Matrix",
      "Power Dynamics & Influence Balance",
      "Attachment Loop Alignment Blueprint",
      "Priority Magic-Link Restoration",
    ],
    aliases: ["compatibility", "full_decode", "tier3", "dyadic"],
  },
};

export const ORDERED_PRICING_TIERS: PricingTier[] = [
  PRICING_TIERS.core,
  PRICING_TIERS.dossier,
  PRICING_TIERS.executive,
];

export const DEFAULT_PAID_TIER: PricingTierId = "dossier";

export function resolvePricingTier(raw?: string | null): PricingTier | null {
  if (!raw || typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return null;

  if (normalized in PRICING_TIERS) {
    return PRICING_TIERS[normalized as PricingTierId];
  }

  for (const tier of ORDERED_PRICING_TIERS) {
    if (tier.aliases.includes(normalized)) {
      return tier;
    }
  }

  return null;
}

/**
 * Normalizes a canonical or legacy tier string for report rendering depth.
 */
export function toReportViewMode(raw?: string | null): "basic" | "deep" | "compatibility" {
  const tier = resolvePricingTier(raw);
  if (!tier) return "deep";
  if (tier.id === "core") return "basic";
  if (tier.id === "executive") return "compatibility";
  return "deep";
}
