import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import { NEO120_REPORT_VERSION, type Neo120DomainAnalysis } from "@/lib/psychology/modular/neo120-report";
import type { BigFiveDomainId } from "@/lib/psychology/modular/sculpture-selector";
import {
  classifyWithinDomainPattern,
  type SpreadClass,
} from "@/lib/psychology/modular/deep-interpretation";

export interface ExplorerFacetSummary {
  facetCode: string;
  facetLabel: string;
  score: number | null;
  rawMean: number | null;
  band: "high" | "balanced" | "low" | "insufficient_information";
}

export interface ExplorerDimensionNarrative {
  domainId: BigFiveDomainId;
  domainLabel: string;
  score: number | null;
  spread: number | null;
  spreadClass: SpreadClass;
  patternId: string;
  band: "high" | "balanced" | "low" | "insufficient_information";
  eyebrow: string;
  headline: string;
  interpretation: string;
  everydayManifestation: string;
  whenAdvantageous: string;
  whenCostly: string;
  reflectionQuestion: string;
  connectionRationale: string;
  measurementLimitation: string;
  triggerFacetCodes: string[];
  facets: ExplorerFacetSummary[];
}

function buildBand(
  score: number | null
): "high" | "balanced" | "low" | "insufficient_information" {
  if (score === null) return "insufficient_information";
  if (score >= 65) return "high";
  if (score <= 35) return "low";
  return "balanced";
}

/**
 * Delegates directly to the Wave 5D evidence-traceable 6-layer interpretation
 * engine so Explorer cards, Hidden Costs, and Layer 05 stay 100% consistent.
 */
export function buildExplorerDimensionNarrative(
  domainAnalysis: Neo120DomainAnalysis,
  locale: Neo120Locale
): ExplorerDimensionNarrative {
  const domainId = domainAnalysis.domainId as BigFiveDomainId;
  const band = buildBand(domainAnalysis.score);

  const facets: ExplorerFacetSummary[] = domainAnalysis.facets.map((f) => ({
    facetCode: f.facetCode,
    facetLabel: f.facetLabel,
    score: f.score,
    rawMean: f.rawMean,
    band: f.band,
  }));

  const pattern = classifyWithinDomainPattern(
    domainId,
    domainAnalysis.label,
    domainAnalysis.score,
    domainAnalysis.facets,
    locale,
    NEO120_REPORT_VERSION
  );

  return {
    domainId,
    domainLabel: domainAnalysis.label,
    score: domainAnalysis.score,
    spread: pattern.spread,
    spreadClass: pattern.spreadClass,
    patternId: pattern.patternId,
    band,
    eyebrow: pattern.eyebrow,
    headline: pattern.headline,
    interpretation: pattern.whatPatternSuggests,
    everydayManifestation: pattern.everydayManifestation,
    whenAdvantageous: pattern.whenAdvantageous,
    whenCostly: pattern.whenCostly,
    reflectionQuestion: pattern.reflectionQuestion,
    connectionRationale: pattern.connectionRationale,
    measurementLimitation: pattern.limitationNote,
    triggerFacetCodes: pattern.triggerFacetCodes,
    facets,
  };
}
