export type PricingTierId = "core" | "dossier" | "executive";

export type PricingProfileId =
  | "candidate_a_19"
  | "candidate_b_29"
  | "candidate_c_19_29_49"
  | "candidate_d_29_39"
  | "legacy_20_50_100";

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

export interface PricingProfile {
  id: PricingProfileId;
  label: string;
  status: "TEST_MODE_CONFIGURABLE";
  note: string;
  amountsUsd: Record<PricingTierId, number>;
}

/**
 * TEST_MODE_CONFIGURABLE — FINAL PRICING PENDING FOUNDER APPROVAL.
 * Historical research candidates (A–D) plus the legacy baseline are selectable via
 * PSYPHER_PRICING_PROFILE (server) / NEXT_PUBLIC_PRICING_PROFILE (display).
 * Prices are resolved strictly on the server; client-supplied amounts are never trusted.
 */
export const PRICING_PROFILES: Record<PricingProfileId, PricingProfile> = {
  candidate_a_19: {
    id: "candidate_a_19",
    label: "Candidate A — Free Preview / $19 Full Report",
    status: "TEST_MODE_CONFIGURABLE",
    note: "Single-tier $19 test hypothesis; Core and Dossier share $19 price point.",
    amountsUsd: { core: 19, dossier: 19, executive: 49 },
  },
  candidate_b_29: {
    id: "candidate_b_29",
    label: "Candidate B — Free Preview / $29 Full Report",
    status: "TEST_MODE_CONFIGURABLE",
    note: "Flagship $29 hypothesis matching Truity/HIGH5/16Personalities single-suite anchor.",
    amountsUsd: { core: 19, dossier: 29, executive: 49 },
  },
  candidate_c_19_29_49: {
    id: "candidate_c_19_29_49",
    label: "Candidate C — $19 Basic / $29 Deep / $49 Compatibility",
    status: "TEST_MODE_CONFIGURABLE",
    note: "Good/Better/Best 3-tier ladder with $29 flagship target.",
    amountsUsd: { core: 19, dossier: 29, executive: 49 },
  },
  candidate_d_29_39: {
    id: "candidate_d_29_39",
    label: "Candidate D — $29 Deep / $39 Compatibility",
    status: "TEST_MODE_CONFIGURABLE",
    note: "Two-option high-conversion hypothesis with low compatibility add-on friction.",
    amountsUsd: { core: 29, dossier: 29, executive: 39 },
  },
  legacy_20_50_100: {
    id: "legacy_20_50_100",
    label: "Legacy Baseline — $20 Core / $50 Dossier / $100 Executive",
    status: "TEST_MODE_CONFIGURABLE",
    note: "Pre-research Prestige Refactor placeholder pricing kept as default until founder selection.",
    amountsUsd: { core: 20, dossier: 50, executive: 100 },
  },
};

const BASE_TIERS: Record<PricingTierId, PricingTier> = {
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

export function getActivePricingProfileId(): PricingProfileId {
  const raw = (
    process.env.PSYPHER_PRICING_PROFILE ||
    process.env.NEXT_PUBLIC_PRICING_PROFILE ||
    "candidate_d_29_39"
  )
    .trim()
    .toLowerCase();

  if (raw in PRICING_PROFILES) {
    return raw as PricingProfileId;
  }
  return "candidate_d_29_39";
}

export const PRICING_TEST_MODE_BANNER =
  "TEST-MODE PREVIEW PRICING · FINAL COMMERCIAL OFFER PENDING APPROVAL";

export function getActivePricingProfile(): PricingProfile {
  return PRICING_PROFILES[getActivePricingProfileId()];
}

export function getPricingTiersForProfile(
  profileId: PricingProfileId
): Record<PricingTierId, PricingTier> {
  const profile = PRICING_PROFILES[profileId] || PRICING_PROFILES.legacy_20_50_100;

  const buildTier = (id: PricingTierId): PricingTier => {
    const base = BASE_TIERS[id];
    const priceUsd = profile.amountsUsd[id];
    const priceLabel = `$${priceUsd}`;
    const ctaPrefix =
      id === "core"
        ? "Select Core Blueprint"
        : id === "dossier"
        ? "Unlock Personal Dossier"
        : "Unlock Dyadic Dossier";
    return {
      ...base,
      priceUsd,
      unitAmountCents: Math.round(priceUsd * 100),
      priceLabel,
      ctaLabel: `${ctaPrefix} — ${priceLabel}`,
    };
  };

  return {
    core: buildTier("core"),
    dossier: buildTier("dossier"),
    executive: buildTier("executive"),
  };
}

/**
 * Single source of truth for the active configurable tier catalog.
 */
export const PRICING_TIERS: Record<PricingTierId, PricingTier> =
  getPricingTiersForProfile(getActivePricingProfileId());

export const ORDERED_PRICING_TIERS: PricingTier[] = [
  PRICING_TIERS.core,
  PRICING_TIERS.dossier,
  PRICING_TIERS.executive,
];

export const DEFAULT_PAID_TIER: PricingTierId = "dossier";

export function resolvePricingTier(
  raw?: string | null,
  profileId?: PricingProfileId
): PricingTier | null {
  if (!raw || typeof raw !== "string") return null;
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return null;

  const catalog = profileId ? getPricingTiersForProfile(profileId) : PRICING_TIERS;

  if (normalized in catalog) {
    return catalog[normalized as PricingTierId];
  }

  for (const tier of Object.values(catalog)) {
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
