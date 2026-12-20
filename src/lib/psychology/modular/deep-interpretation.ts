/**
 * Psypher Wave 5D — Deep Six-Layer Evidence-Traceable Interpretation Engine
 *
 * Implements:
 * - Tie-safe facet spread analysis (spread < 10 flat, 10–24 mild, >= 25 divergent)
 * - Layer 03: Within-domain pattern classification across all 5 domains (EN & ES)
 * - Layer 04: Expanded cross-domain interactions (16 evidence-backed rules)
 * - Layer 05: Contextual expression (Work, Relationships, Decisions)
 *
 * Zero copyrighted prose, zero diagnostic claims, zero population-relative language.
 */

import type { EvidenceReference } from "@/lib/psychology/experiments";
import type { Neo120Locale } from "@/lib/psychology/modular/neo120-locales";
import { UNCERTAINTY_NOTES } from "@/lib/psychology/modular/neo120-locales";
import type { BigFiveDomainId } from "@/lib/psychology/modular/sculpture-selector";
import { WITHIN_DOMAIN_PATTERN_COPY } from "@/lib/psychology/modular/deep-interpretation-locales";

export type SpreadClass = "flat" | "mild" | "divergent" | "insufficient";

export interface FacetInput {
  facetCode: string;
  facetLabel: string;
  domain: string;
  score: number | null;
  rawMean: number | null;
  band: "high" | "balanced" | "low" | "insufficient_information";
}

export interface DomainSpreadAnalysis {
  scoredFacets: Array<FacetInput & { score: number }>;
  maxScore: number | null;
  minScore: number | null;
  spread: number | null;
  highestTied: Array<FacetInput & { score: number }>;
  lowestTied: Array<FacetInput & { score: number }>;
  spreadClass: SpreadClass;
}

export interface WithinDomainPatternInsight {
  domainId: BigFiveDomainId;
  domainLabel: string;
  domainScore: number | null;
  patternId: string;
  spread: number | null;
  spreadClass: SpreadClass;
  eyebrow: string;
  headline: string;
  whatPatternSuggests: string;
  everydayManifestation: string;
  whenAdvantageous: string;
  whenCostly: string;
  reflectionQuestion: string;
  connectionRationale: string;
  limitationNote: string;
  triggerRuleId: string;
  triggerFacetCodes: string[];
  highestTiedCodes: string[];
  lowestTiedCodes: string[];
  evidence: EvidenceReference[];
}

export interface CrossDomainInteractionInsight {
  id: string;
  title: string;
  observation: string;
  strength: string;
  blindSpot: string;
  communicationNote: string;
  decisionReflection: string;
  whenAdvantageous: string;
  whenCostly: string;
  contextualNote: string;
  limitationNote: string;
  evidence: EvidenceReference[];
}

export interface ContextualExpressionItem {
  contextId: "work" | "relationships" | "decisions";
  label: string;
  headline: string;
  patternSuggestion: string;
  whenAdvantageous: string;
  whenCostly: string;
  reflectionQuestion: string;
  limitation: string;
  evidence: EvidenceReference[];
}

export interface Neo120ContextualExpression {
  work: ContextualExpressionItem;
  relationships: ContextualExpressionItem;
  decisions: ContextualExpressionItem;
}

export const SPREAD_THRESHOLDS = {
  flatMaxExclusive: 10,
  divergentMinInclusive: 25,
} as const;

function makeEvidence(
  domain: string,
  score: number | null,
  ruleId: string,
  locale: Neo120Locale,
  reportVersion: string,
  facet?: string
): EvidenceReference {
  return {
    instrumentId: "ipip-neo-120-v1",
    domain,
    facet,
    score,
    scale: "0-100_linear_non_normative",
    ruleId,
    provenance: score === null ? "insufficient_information" : "directly_assessed",
    locale,
    reportVersion,
    uncertaintyNote: UNCERTAINTY_NOTES[locale],
  };
}

function bandOf(score: number | null): "high" | "balanced" | "low" | "insufficient_information" {
  if (score === null) return "insufficient_information";
  if (score >= 65) return "high";
  if (score <= 35) return "low";
  return "balanced";
}

function formatTiedList(
  facets: Array<FacetInput & { score: number }>,
  locale: Neo120Locale
): string {
  const es = locale === "es";
  const parts = facets.map((f) => `${f.facetLabel} (${f.score}/100)`);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} ${es ? "y" : "and"} ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")}${es ? " y " : ", and "}${parts[parts.length - 1]}`;
}

export function analyzeDomainFacetSpread(facets: FacetInput[]): DomainSpreadAnalysis {
  const scoredFacets = facets
    .filter((f): f is FacetInput & { score: number } => f.score !== null)
    .sort((a, b) => b.score - a.score);

  if (scoredFacets.length === 0) {
    return {
      scoredFacets: [],
      maxScore: null,
      minScore: null,
      spread: null,
      highestTied: [],
      lowestTied: [],
      spreadClass: "insufficient",
    };
  }

  const maxScore = scoredFacets[0].score;
  const minScore = scoredFacets[scoredFacets.length - 1].score;
  const spread = maxScore - minScore;
  const highestTied = scoredFacets.filter((f) => f.score === maxScore);
  const lowestTied = scoredFacets.filter((f) => f.score === minScore);

  const spreadClass: SpreadClass =
    spread < SPREAD_THRESHOLDS.flatMaxExclusive
      ? "flat"
      : spread >= SPREAD_THRESHOLDS.divergentMinInclusive
        ? "divergent"
        : "mild";

  return {
    scoredFacets,
    maxScore,
    minScore,
    spread,
    highestTied,
    lowestTied,
    spreadClass,
  };
}

function getScore(facets: FacetInput[], code: string): number | null {
  return facets.find((f) => f.facetCode === code)?.score ?? null;
}

function pickPatternId(
  domainId: BigFiveDomainId,
  domainScore: number,
  facets: FacetInput[],
  spreadAnalysis: DomainSpreadAnalysis
): { patternId: string; triggerFacetCodes: string[] } {
  const g = (c: string) => getScore(facets, c);
  const { spreadClass } = spreadAnalysis;
  const band = bandOf(domainScore);

  if (domainId === "CONSCIENTIOUSNESS") {
    const c1 = g("C1"), c2 = g("C2"), c3 = g("C3"), c4 = g("C4"), c5 = g("C5"), c6 = g("C6");
    if (
      c4 !== null &&
      c2 !== null &&
      (c4 >= 65 || (c1 !== null && (c1 + c4) / 2 >= 68)) &&
      (c2 <= 40 || c4 - c2 >= 30)
    ) {
      return {
        patternId: "c_ambition_without_structure",
        triggerFacetCodes: c1 !== null ? ["C4", "C1", "C2"] : ["C4", "C2"],
      };
    }
    if (
      c2 !== null &&
      c3 !== null &&
      c4 !== null &&
      c2 >= 65 &&
      c3 >= 60 &&
      (c4 <= 45 || c2 - c4 >= 30)
    ) {
      return { patternId: "c_structure_without_urgency", triggerFacetCodes: ["C2", "C3", "C4"] };
    }
    if (
      c2 !== null &&
      c6 !== null &&
      c2 >= 65 &&
      c6 >= 65 &&
      ((c5 !== null && c5 <= 55) || (c4 !== null && c6 - c4 >= 20))
    ) {
      return { patternId: "c_cautious_perfectionism", triggerFacetCodes: ["C2", "C6"] };
    }
    if (c4 !== null && c6 !== null && c4 >= 65 && c6 <= 40) {
      return { patternId: "c_impulsive_drive", triggerFacetCodes: ["C4", "C6"] };
    }
    if (
      c3 !== null &&
      c3 >= 70 &&
      ((c4 !== null && c3 - c4 >= 20) || (c2 !== null && c3 - c2 >= 20))
    ) {
      return { patternId: "c_duty_anchored", triggerFacetCodes: ["C3", "C4", "C2"] };
    }
    if (band === "high") return { patternId: "c_uniform_high", triggerFacetCodes: ["C1", "C2", "C4"] };
    if (band === "low") return { patternId: "c_uniform_low", triggerFacetCodes: ["C2", "C5", "C6"] };
    if (spreadClass === "flat") return { patternId: "c_flat_balanced", triggerFacetCodes: [] };
    return { patternId: "c_mild_balanced", triggerFacetCodes: [] };
  }

  if (domainId === "EXTRAVERSION") {
    const e1 = g("E1"), e2 = g("E2"), e3 = g("E3"), e4 = g("E4"), e5 = g("E5");
    if (e1 !== null && e2 !== null && e3 !== null && e4 !== null) {
      const socialWarmth = (e1 + e2) / 2;
      const assertiveDrive = (e3 + e4) / 2;
      if (socialWarmth - assertiveDrive >= 20) {
        return { patternId: "e_warm_connector", triggerFacetCodes: ["E1", "E2", "E3", "E4"] };
      }
      if (assertiveDrive - socialWarmth >= 20) {
        return { patternId: "e_assertive_driver", triggerFacetCodes: ["E3", "E4", "E1", "E2"] };
      }
    }
    if (e3 !== null && e1 !== null && e2 !== null && e3 >= 65 && e1 <= 40 && e2 <= 40) {
      return { patternId: "e_quiet_commander", triggerFacetCodes: ["E3", "E1", "E2"] };
    }
    if (e1 !== null && e2 !== null && e1 >= 65 && e2 <= 40) {
      return { patternId: "e_private_warmth", triggerFacetCodes: ["E1", "E2"] };
    }
    if (e4 !== null && e5 !== null && e1 !== null && e4 >= 65 && e5 >= 65 && e1 <= 55) {
      return { patternId: "e_kinetic_catalyst", triggerFacetCodes: ["E4", "E5", "E1"] };
    }
    if (band === "high") return { patternId: "e_uniform_high", triggerFacetCodes: ["E1", "E2", "E3"] };
    if (band === "low") return { patternId: "e_uniform_low", triggerFacetCodes: ["E2", "E3", "E4"] };
    if (spreadClass === "flat") return { patternId: "e_flat_balanced", triggerFacetCodes: [] };
    return { patternId: "e_mild_balanced", triggerFacetCodes: [] };
  }

  if (domainId === "AGREEABLENESS") {
    const a1 = g("A1"), a2 = g("A2"), a3 = g("A3"), a4 = g("A4"), a6 = g("A6");
    if (a3 !== null && a6 !== null && a4 !== null && (a3 + a6) / 2 >= 65 && a4 <= 40) {
      return { patternId: "a_caring_challenger", triggerFacetCodes: ["A3", "A6", "A4"] };
    }
    if (a1 !== null && a4 !== null && a1 <= 40 && a4 >= 65) {
      return { patternId: "a_guarded_cooperator", triggerFacetCodes: ["A1", "A4"] };
    }
    if (a2 !== null && a4 !== null && a2 >= 65 && a4 <= 40) {
      return { patternId: "a_principled_candor", triggerFacetCodes: ["A2", "A4"] };
    }
    if (a1 !== null && a3 !== null && a4 !== null && a1 >= 65 && a3 >= 65 && a4 >= 65) {
      return { patternId: "a_harmony_anchor", triggerFacetCodes: ["A1", "A3", "A4"] };
    }
    if (a1 !== null && a4 !== null && a1 <= 35 && a4 <= 35) {
      return { patternId: "a_skeptical_independent", triggerFacetCodes: ["A1", "A4"] };
    }
    if (band === "high") return { patternId: "a_uniform_high", triggerFacetCodes: ["A1", "A3", "A4"] };
    if (band === "low") return { patternId: "a_uniform_low", triggerFacetCodes: ["A1", "A4"] };
    if (spreadClass === "flat") return { patternId: "a_flat_balanced", triggerFacetCodes: [] };
    return { patternId: "a_mild_balanced", triggerFacetCodes: [] };
  }

  if (domainId === "OPENNESS") {
    const o1 = g("O1"), o2 = g("O2"), o3 = g("O3"), o4 = g("O4"), o5 = g("O5"), o6 = g("O6");
    if (
      o5 !== null &&
      o1 !== null &&
      o2 !== null &&
      o5 >= 65 &&
      ((o1 + o2) / 2 <= 45 || o5 - o2 >= 25)
    ) {
      return { patternId: "o_analytical_theorist", triggerFacetCodes: ["O5", "O1", "O2"] };
    }
    if (
      o1 !== null &&
      o2 !== null &&
      o5 !== null &&
      (o1 + o2) / 2 >= 65 &&
      (o5 <= 50 || o1 - o5 >= 25)
    ) {
      return { patternId: "o_aesthetic_imaginative", triggerFacetCodes: ["O1", "O2", "O5"] };
    }
    if (o4 !== null && o1 !== null && o4 >= 65 && o1 <= 45) {
      return { patternId: "o_experiential_pragmatist", triggerFacetCodes: ["O4", "O1"] };
    }
    if (o3 !== null && o4 !== null && o3 >= 65 && o4 <= 45) {
      return { patternId: "o_emotional_depth", triggerFacetCodes: ["O3", "O4"] };
    }
    if (o1 !== null && o5 !== null && o6 !== null && o1 >= 65 && o5 >= 65 && o6 >= 65) {
      return { patternId: "o_expansive_synthesizer", triggerFacetCodes: ["O1", "O5", "O6"] };
    }
    if (band === "high") return { patternId: "o_uniform_high", triggerFacetCodes: ["O1", "O5", "O6"] };
    if (band === "low") return { patternId: "o_uniform_low", triggerFacetCodes: ["O1", "O4", "O5"] };
    if (spreadClass === "flat") return { patternId: "o_flat_balanced", triggerFacetCodes: [] };
    return { patternId: "o_mild_balanced", triggerFacetCodes: [] };
  }

  // NEUROTICISM
  const n1 = g("N1"), n2 = g("N2"), n3 = g("N3"), n4 = g("N4"), n5 = g("N5"), n6 = g("N6");
  if (n1 !== null && n4 !== null && n2 !== null && (n1 + n4) / 2 >= 65 && n2 <= 40) {
    return { patternId: "n_anticipatory_sentinel", triggerFacetCodes: ["N1", "N4", "N2"] };
  }
  if (n2 !== null && n6 !== null && n2 >= 65 && n6 <= 45) {
    return { patternId: "n_friction_reactive", triggerFacetCodes: ["N2", "N6"] };
  }
  if (n5 !== null && n1 !== null && n5 >= 65 && n1 <= 45) {
    return { patternId: "n_urge_pulled_strain", triggerFacetCodes: ["N5", "N1"] };
  }
  if (n6 !== null && n3 !== null && n6 >= 65 && n3 >= 60) {
    return { patternId: "n_load_sensitive", triggerFacetCodes: ["N6", "N3"] };
  }
  if (band === "low") return { patternId: "n_steady_floor", triggerFacetCodes: ["N1", "N6"] };
  if (band === "high") return { patternId: "n_uniform_high", triggerFacetCodes: ["N1", "N4", "N6"] };
  if (spreadClass === "flat") return { patternId: "n_flat_balanced", triggerFacetCodes: [] };
  return { patternId: "n_mild_balanced", triggerFacetCodes: [] };
}

export function classifyWithinDomainPattern(
  domainId: BigFiveDomainId,
  domainLabel: string,
  domainScore: number | null,
  facets: FacetInput[],
  locale: Neo120Locale,
  reportVersion: string
): WithinDomainPatternInsight {
  const es = locale === "es";
  const spreadAnalysis = analyzeDomainFacetSpread(facets);
  const limitationNote = es
    ? "Puntuación lineal 0–100 basada en medias brutas de autoinforme (no normativa; no representa percentil poblacional ni evaluación clínica)."
    : "Raw linear 0–100 self-report mean (non-normative; not a population percentile or clinical score).";

  if (domainScore === null || spreadAnalysis.spreadClass === "insufficient") {
    return {
      domainId,
      domainLabel,
      domainScore: null,
      patternId: `${domainId.toLowerCase()}_insufficient`,
      spread: null,
      spreadClass: "insufficient",
      eyebrow: es ? "Información pendiente" : "Additional responses needed",
      headline: es
        ? `Aún no hay respuestas suficientes para explorar ${domainLabel}.`
        : `More responses are needed before exploring ${domainLabel}.`,
      whatPatternSuggests: es
        ? "Completa los ítems pendientes de este dominio para mostrar un perfil de seis facetas y una reflexión personalizada."
        : "Complete the remaining items in this domain to unlock a six-facet breakdown and grounded reflection.",
      everydayManifestation: es
        ? "No se muestran hipótesis cotidianas hasta contar con respuestas suficientes."
        : "Everyday manifestations stay hidden until enough items are completed.",
      whenAdvantageous: es ? "Pendiente de respuestas." : "Pending responses.",
      whenCostly: es ? "Pendiente de respuestas." : "Pending responses.",
      reflectionQuestion: es
        ? "¿Qué parte de este dominio sientes más difícil de resumir en una sola respuesta?"
        : "Which part of this domain feels hardest to summarize in a single rating?",
      connectionRationale: es
        ? "Psypher no rellena ni supone puntuaciones faltantes."
        : "Psypher never fills in or assumes missing scores.",
      limitationNote,
      triggerRuleId: `pattern_${domainId.toLowerCase()}_insufficient`,
      triggerFacetCodes: [],
      highestTiedCodes: [],
      lowestTiedCodes: [],
      evidence: [
        makeEvidence(
          domainId,
          null,
          `pattern_${domainId.toLowerCase()}_insufficient`,
          locale,
          reportVersion
        ),
      ],
    };
  }

  const { patternId, triggerFacetCodes } = pickPatternId(
    domainId,
    domainScore,
    facets,
    spreadAnalysis
  );
  const copy =
    WITHIN_DOMAIN_PATTERN_COPY[locale][patternId] ??
    WITHIN_DOMAIN_PATTERN_COPY[locale][
      `${domainId === "CONSCIENTIOUSNESS" ? "c" : domainId === "EXTRAVERSION" ? "e" : domainId === "AGREEABLENESS" ? "a" : domainId === "OPENNESS" ? "o" : "n"}_mild_balanced`
    ];

  const triggerEvidence: EvidenceReference[] = triggerFacetCodes
    .map((code) => facets.find((f) => f.facetCode === code))
    .filter((f): f is FacetInput => Boolean(f))
    .map((f) =>
      makeEvidence(domainId, f.score, `pattern_${patternId}`, locale, reportVersion, f.facetCode)
    );

  if (triggerEvidence.length === 0) {
    triggerEvidence.push(
      makeEvidence(domainId, domainScore, `pattern_${patternId}`, locale, reportVersion)
    );
  }

  // Tie-safe connection rationale — NEVER claims equal scores are higher/lower!
  let evidenceLead: string;
  if (spreadAnalysis.spreadClass === "flat") {
    const scoreText =
      spreadAnalysis.spread === 0 && spreadAnalysis.maxScore !== null
        ? es
          ? `Las seis facetas medidas comparten exactamente ${spreadAnalysis.maxScore}/100.`
          : `All six measured facets sit evenly at ${spreadAnalysis.maxScore}/100.`
        : es
          ? `Las seis facetas medidas se mantienen agrupadas entre ${spreadAnalysis.minScore}/100 y ${spreadAnalysis.maxScore}/100 (${spreadAnalysis.spread} puntos de brecha).`
          : `All six measured facets cluster closely between ${spreadAnalysis.minScore}/100 and ${spreadAnalysis.maxScore}/100 (a ${spreadAnalysis.spread}-point gap).`;
    evidenceLead = scoreText;
  } else {
    const highList = formatTiedList(spreadAnalysis.highestTied, locale);
    const lowList = formatTiedList(spreadAnalysis.lowestTied, locale);
    const triggerDetail =
      triggerFacetCodes.length >= 2
        ? triggerFacetCodes
            .map((code) => facets.find((f) => f.facetCode === code))
            .filter((f): f is FacetInput & { score: number } => Boolean(f && f.score !== null))
            .map((f) => `${f.facetLabel} (${f.facetCode} ${f.score}/100)`)
            .join(", ")
        : "";
    if (triggerDetail) {
      evidenceLead = es
        ? `Facetas clave del patrón: ${triggerDetail}.`
        : `Key pattern facets: ${triggerDetail}.`;
    } else {
      evidenceLead = es
        ? `Extremos relativos en este dominio: ${highList} frente a ${lowList}.`
        : `Relative anchors in this domain: ${highList} alongside ${lowList}.`;
    }
  }

  return {
    domainId,
    domainLabel,
    domainScore,
    patternId,
    spread: spreadAnalysis.spread,
    spreadClass: spreadAnalysis.spreadClass,
    eyebrow: copy.eyebrow,
    headline: copy.headline,
    whatPatternSuggests: copy.whatPatternSuggests,
    everydayManifestation: copy.everydayManifestation,
    whenAdvantageous: copy.whenAdvantageous,
    whenCostly: copy.whenCostly,
    reflectionQuestion: copy.reflectionQuestion,
    connectionRationale: `${evidenceLead} ${copy.connectionContext}`,
    limitationNote,
    triggerRuleId: `pattern_${patternId}`,
    triggerFacetCodes,
    highestTiedCodes: spreadAnalysis.highestTied.map((f) => f.facetCode),
    lowestTiedCodes: spreadAnalysis.lowestTied.map((f) => f.facetCode),
    evidence: triggerEvidence,
  };
}

export function buildCrossDomainInteractions(
  getFacet: (code: string) => number | null,
  facetSummary: FacetInput[],
  locale: Neo120Locale,
  reportVersion: string
): CrossDomainInteractionInsight[] {
  const es = locale === "es";
  const ev = (domain: string, score: number | null, ruleId: string, facet?: string) =>
    makeEvidence(domain, score, ruleId, locale, reportVersion, facet);
  const lim = es
    ? "Interpretación derivada de medias lineales 0–100 de autoinforme; describe tendencias contextuales, no diagnóstico."
    : "Derived from raw linear 0–100 self-report means; describes contextual tendencies, not a medical label.";

  const interactions: CrossDomainInteractionInsight[] = [];
  const g = getFacet;

  const e1 = g("E1"), e2 = g("E2"), e3 = g("E3"), e4 = g("E4");
  const a3 = g("A3"), a4 = g("A4"), a6 = g("A6");
  const o1 = g("O1"), o5 = g("O5");
  const c1 = g("C1"), c2 = g("C2"), c3 = g("C3"), c4 = g("C4"), c6 = g("C6");
  const n1 = g("N1"), n4 = g("N4");

  // 1 & 2. Within-Extraversion Split
  if (e1 !== null && e2 !== null && e3 !== null && e4 !== null) {
    const socialWarmth = Math.round((e1 + e2) / 2);
    const assertiveDrive = Math.round((e3 + e4) / 2);
    if (socialWarmth - assertiveDrive >= 20) {
      interactions.push({
        id: "ext_warm_connector",
        title: es
          ? "Perfil de Conector Cálido (Cordialidad > Asertividad)"
          : "Sociable Connector Profile (Warmth > Assertiveness)",
        observation: es
          ? `Dentro de Extraversión, Cordialidad (${e1}/100) y Gregarismo (${e2}/100) superan ampliamente a Asertividad (${e3}/100) y Nivel de Actividad (${e4}/100). Dinamizas equipos mediante cercanía e inclusión antes que dirigiendo el turno.`
          : `Inside Extraversion, Friendliness (${e1}/100) and Gregariousness (${e2}/100) substantially exceed Assertiveness (${e3}/100) and Activity Level (${e4}/100). You energize groups through approachability and inclusion rather than commanding the floor.`,
        strength: es
          ? "Genera comodidad psicológica rápida e integra voces diversas."
          : "Creates immediate psychological ease and draws diverse voices into collaboration.",
        blindSpot: es
          ? "Las decisiones pueden quedar abiertas cuando el grupo necesita una directriz firme."
          : "Decisions can stay soft or open-ended when a group needs a single firm directive.",
        communicationNote: es
          ? "Cierra los encuentros cálidos con responsable y plazo explícitos."
          : "Close warm conversations with explicit ownership and timing.",
        decisionReflection: es
          ? "Evalúa si buscar consenso protege la calidad o pospone una decisión nítida."
          : "Check whether consensus-seeking is protecting quality or simply postponing a crisp call.",
        whenAdvantageous: es
          ? "Muy útil al integrar personas nuevas, negociar acuerdos y sostener clima de confianza."
          : "High payoff during onboarding, trust repair, and cross-functional collaboration.",
        whenCostly: es
          ? "En crisis con tiempo escaso, suavizar el cierre puede diluir quién ejecuta qué."
          : "Under tight deadlines, keeping dialogue open can delay assigning a single owner.",
        contextualNote: es
          ? "La expresión depende de las normas del equipo y la claridad de roles."
          : "Expression shifts sharply depending on role clarity and team norms.",
        limitationNote: lim,
        evidence: [
          ev("EXTRAVERSION", e1, "neo_int_warm_connector", "E1"),
          ev("EXTRAVERSION", e2, "neo_int_warm_connector", "E2"),
          ev("EXTRAVERSION", e3, "neo_int_warm_connector", "E3"),
        ],
      });
    } else if (assertiveDrive - socialWarmth >= 20) {
      interactions.push({
        id: "ext_assertive_driver",
        title: es
          ? "Perfil de Impulsor Asertivo (Ritmo Directivo > Calidez Social)"
          : "Assertive Driver Profile (Directive Pace > Social Warmth)",
        observation: es
          ? `Dentro de Extraversión, Asertividad (${e3}/100) y Nivel de Actividad (${e4}/100) superan con claridad a Cordialidad (${e1}/100) y Gregarismo (${e2}/100). Tu energía se canaliza hacia resultados y ritmo antes que hacia charla social.`
          : `Inside Extraversion, Assertiveness (${e3}/100) and Activity Level (${e4}/100) strongly outpace Friendliness (${e1}/100) and Gregariousness (${e2}/100). Your outward energy channels into steering outcomes and maintaining tempo rather than small talk.`,
        strength: es
          ? "Rompe bloqueos con rapidez y sostiene ejecución ágil en reuniones ambiguas."
          : "Breaks stalemates quickly and drives high-tempo execution in ambiguous meetings.",
        blindSpot: es
          ? "La franqueza y la velocidad pueden dejar sin espacio a colaboradores más pausados."
          : "Directness and speed can unintentionally leave quieter collaborators feeling unheard.",
        communicationNote: es
          ? "Acompaña cada directriz clara con una pausa real de escucha antes de cerrar."
          : "Pair crisp directives with one genuine listening pause before finalizing.",
        decisionReflection: es
          ? "Pregunta si la sala coincidió genuinamente o simplemente cedió ante tu impulso."
          : "Ask whether the room genuinely agreed or simply yielded to your momentum.",
        whenAdvantageous: es
          ? "Ideal en debates estancados, lanzamientos urgentes y contextos ambiguos."
          : "Strongest in stalled debates, tight launches, and ambiguous ownership calls.",
        whenCostly: es
          ? "En fases de descubrimiento, empujar demasiado pronto cierra ángulos valiosos."
          : "During discovery, high tempo can close down quieter dissenting evidence too early.",
        contextualNote: es
          ? "Con equipos de alto ritmo se lee como claridad; con equipos reflexivos puede sentirse apresurado."
          : "Fast-paced teams often experience this as clarity; reflective teams may experience it as rush.",
        limitationNote: lim,
        evidence: [
          ev("EXTRAVERSION", e3, "neo_int_assertive_driver", "E3"),
          ev("EXTRAVERSION", e4, "neo_int_assertive_driver", "E4"),
          ev("EXTRAVERSION", e1, "neo_int_assertive_driver", "E1"),
        ],
      });
    }
  }

  // 3. Quiet Commander
  if (e1 !== null && e2 !== null && e3 !== null && e1 <= 40 && e2 <= 40 && e3 >= 65) {
    interactions.push({
      id: "quiet_commander_split",
      title: es
        ? "Liderazgo Directo de Baja Sociabilidad (Asertividad Alta / Gregarismo Bajo)"
        : "Selective Directive Leadership (High Assertiveness / Low Affiliation)",
      observation: es
        ? `Tu Asertividad (${e3}/100) es elevada mientras Cordialidad (${e1}/100) y Gregarismo (${e2}/100) permanecen contenidos. Tomas mando con naturalidad en decisiones críticas sin necesitar interacción constante.`
        : `Your Assertiveness (${e3}/100) stands elevated while Friendliness (${e1}/100) and Gregariousness (${e2}/100) stay restrained. You take charge cleanly during critical calls without relying on constant group energy.`,
      strength: es
        ? "Autoridad serena y claridad enfocada en objetivos concretos."
        : "Composed authority and sharply focused goal direction.",
      blindSpot: es
        ? "Tu reserva social puede malinterpretarse como distancia o desinterés."
        : "Reserved warmth can be misread as detachment during informal alignment.",
      communicationNote: es
        ? "Explicita el contexto breve detrás de tus decisiones para quienes valoran cercanía."
        : "Share a brief line of context so collaborators read direction as supportive.",
      decisionReflection: es
        ? "Comprueba si la falta de charla informal oculta objeciones silenciosas."
        : "Check whether skipping informal check-ins hides quiet dissent.",
      whenAdvantageous: es
        ? "Sobresale cuando hace falta rumbo claro sin teatro ni sobreexposición."
        : "Effective when focused direction matters more than constant social visibility.",
      whenCostly: es
        ? "Equipos que buscan cercanía informal pueden tardar más en leer tu respaldo."
        : "Teams seeking regular relational warmth may hesitate to raise early concerns.",
      contextualNote: es
        ? "El efecto cambia mucho entre roles técnicos autónomos y roles de alta diplomacia."
        : "Impact shifts sharply between autonomous technical leadership and high-touch diplomacy.",
      limitationNote: lim,
      evidence: [
        ev("EXTRAVERSION", e3, "neo_int_quiet_commander", "E3"),
        ev("EXTRAVERSION", e1, "neo_int_quiet_commander", "E1"),
        ev("EXTRAVERSION", e2, "neo_int_quiet_commander", "E2"),
      ],
    });
  }

  // 4. Conscientiousness Split A — Ambition without structure
  if (
    c4 !== null &&
    c2 !== null &&
    (c4 >= 65 || (c1 !== null && (c1 + c4) / 2 >= 68)) &&
    (c2 <= 40 || c4 - c2 >= 30)
  ) {
    interactions.push({
      id: "consc_ambition_vs_order",
      title: es
        ? "Ambición sin Estructura (Logro Alto × Orden Flexible)"
        : "Ambition Without Structure (High Striving × Low Orderliness)",
      observation: es
        ? `Orientación al Logro (${c4}/100) supera ampliamente a Orden (${c2}/100). Las metas desafiantes te energizan con mucha más intensidad que el mantenimiento rutinario.`
        : `Achievement Striving (${c4}/100) stands far above Orderliness (${c2}/100). Demanding targets energize your attention far more readily than repeatable admin routines.`,
      strength: es
        ? "Foco sostenido ante metas complejas y disposición a encarar retos difíciles."
        : "Strong propulsion toward ambitious milestones and demanding initiatives.",
      blindSpot: es
        ? "Las tareas rutinarias acumuladas pueden frenar los proyectos que más te importan."
        : "Unfinished administrative loops can accumulate and quietly drag down ambitious goals.",
      communicationNote: es
        ? "Separa metas estratégicas de listas mínimas de cierre operativo."
        : "Separate ambitious milestones from a tiny, frictionless maintenance checklist.",
      decisionReflection: es
        ? "¿Qué ocurre con tu disciplina cuando un objetivo deja de sentirse ambicioso?"
        : "What happens to your discipline when an objective stops feeling ambitious?",
      whenAdvantageous: es
        ? "Fuerte en fases de construcción inicial y apuestas de alto impacto."
        : "Powerful in early-stage building and ambitious breakthrough sprints.",
      whenCostly: es
        ? "En mantenimiento largo o trabajo regulado con muchos detalles pequeños."
        : "During long maintenance stretches requiring steady low-glamour housekeeping.",
      contextualNote: es
        ? "Se vuelve especialmente eficaz cuando se acompaña de una rutina mínima o apoyo operativo."
        : "Compounds strongly when paired with minimal automated scaffolding or operational support.",
      limitationNote: lim,
      evidence: [
        ev("CONSCIENTIOUSNESS", c4, "neo_int_ambition_no_order", "C4"),
        ev("CONSCIENTIOUSNESS", c2, "neo_int_ambition_no_order", "C2"),
      ],
    });
  }

  // 5. Conscientiousness Split B — Structure without urgency
  if (
    c2 !== null &&
    c3 !== null &&
    c4 !== null &&
    c2 >= 65 &&
    c3 >= 60 &&
    (c4 <= 45 || c2 - c4 >= 30)
  ) {
    interactions.push({
      id: "consc_structure_vs_urgency",
      title: es
        ? "Estructura sin Urgencia (Orden y Deber Altos × Logro Moderado)"
        : "Structure Without Urgency (High Order & Duty × Lower Striving)",
      observation: es
        ? `Orden (${c2}/100) y Deber (${c3}/100) sostienen tu ejecución por encima de Orientación al Logro (${c4}/100). Tu satisfacción surge más de mantener sistemas fiables que de escalar metas agresivas.`
        : `Orderliness (${c2}/100) and Dutifulness (${c3}/100) anchor your reliability well above Achievement Striving (${c4}/100). Satisfaction comes more from keeping dependable order than chasing ever-higher targets.`,
      strength: es
        ? "Fiabilidad operativa constante, respeto por acuerdos y claridad documental."
        : "Dependable operational stewardship, clear tracking, and honored commitments.",
      blindSpot: es
        ? "Cuidar procesos existentes puede postergar preguntarse si siguen sirviendo a objetivos actuales."
        : "Maintaining familiar systems can crowd out questioning whether they still serve key goals.",
      communicationNote: es
        ? "Revisa trimestralmente qué rutina merece simplificarse o soltarse."
        : "Periodically flag one well-run routine to simplify or retire intentionally.",
      decisionReflection: es
        ? "¿Con qué frecuencia cuidar un sistema eficaz pesa más que cuestionar su propósito?"
        : "How often does maintaining an effective system take priority over questioning whether it still serves your goals?",
      whenAdvantageous: es
        ? "Esencial en continuidad operativa, calidad y entornos regulados."
        : "Vital in quality stewardship, reliable delivery, and multi-team continuity.",
      whenCostly: es
        ? "Cuando un mercado o rol pide reinventar prioridades antes que pulir las actuales."
        : "When shifting priorities demand bold re-scoping rather than cleaner upkeep.",
      contextualNote: es
        ? "La utilidad depende de si tu entorno actual premia estabilidad o expansión."
        : "Payoff depends on whether your current role rewards stability or aggressive stretch.",
      limitationNote: lim,
      evidence: [
        ev("CONSCIENTIOUSNESS", c2, "neo_int_structure_no_urgency", "C2"),
        ev("CONSCIENTIOUSNESS", c3, "neo_int_structure_no_urgency", "C3"),
        ev("CONSCIENTIOUSNESS", c4, "neo_int_structure_no_urgency", "C4"),
      ],
    });
  }

  // 6. O5 Intellect × C6 Cautiousness
  if (o5 !== null && c6 !== null && o5 >= 70 && c6 >= 70) {
    interactions.push({
      id: "intellect_cautious_analyst",
      title: es
        ? "Analista Conceptual de Alto Rigor (Intelecto × Cautela)"
        : "High-Rigor Conceptual Analyst (Intellect × Cautiousness)",
      observation: es
        ? `Intelecto elevado (${o5}/100) junto con Cautela (${c6}/100) favorece someter cada hipótesis a prueba desde primeros principios antes de comprometerte públicamente.`
        : `Elevated Intellect (${o5}/100) paired with Cautiousness (${c6}/100) favors deep first-principles stress-testing before committing publicly.`,
      strength: es
        ? "Detecta fallos estructurales temprano y construye argumentos sólidos."
        : "Catches structural flaws early and builds unusually durable arguments.",
      blindSpot: es
        ? "El análisis puede alargarse en decisiones reversibles donde probar cuesta menos."
        : "Analysis cycles can run long on reversible decisions where a quick test costs less.",
      communicationNote: es
        ? "Comparte conclusiones parciales con tu nivel de confianza sin esperar certeza total."
        : "Share partial conclusions labeled with confidence instead of waiting for certainty.",
      decisionReflection: es
        ? "Distingue decisiones irreversibles que exigen rigor de las reversibles que premian velocidad."
        : "Distinguish one-way doors that earn rigor from two-way doors that reward speed.",
      whenAdvantageous: es
        ? "Decisivo en arquitectura, riesgo financiero o decisiones difíciles de deshacer."
        : "Strongest in architecture, strategy, and hard-to-reverse commitments.",
      whenCostly: es
        ? "En experimentos baratos donde esperar evidencia perfecta pierde la ventana."
        : "In cheap iterative experiments where delay costs learning velocity.",
      contextualNote: es
        ? "Calibrar profundidad según reversibilidad evita parálisis sin perder rigor."
        : "Matching rigor to reversibility preserves precision without slowing discovery.",
      limitationNote: lim,
      evidence: [
        ev("OPENNESS", o5, "neo_int_analyst", "O5"),
        ev("CONSCIENTIOUSNESS", c6, "neo_int_analyst", "C6"),
      ],
    });
  }

  // 7. E3 Assertiveness × A4 Cooperation
  if (e3 !== null && a4 !== null && e3 >= 70 && a4 <= 40) {
    interactions.push({
      id: "assertive_unfiltered",
      title: es
        ? "Estilo de Desafío Directo (Asertividad × Baja Cooperación)"
        : "Direct Challenge Style (Assertiveness × Low Cooperation)",
      observation: es
        ? `Alta Asertividad (${e3}/100) con baja Cooperación (${a4}/100) refleja comodidad con el desacuerdo franco y la corrección directa.`
        : `High Assertiveness (${e3}/100) with low Cooperation (${a4}/100) signals comfort with blunt disagreement and direct course-correction.`,
      strength: es
        ? "Expone fallos con rapidez sin rodeos de cortesía pasiva."
        : "Surfaces flaws quickly without passive politeness slowing decisions.",
      blindSpot: es
        ? "Puede activar respuestas defensivas que opacan argumentos válidos."
        : "Can trigger defensive reactions that bury valid substance.",
      communicationNote: es
        ? "Resume una vez la restricción clave del otro antes de presentar tu réplica."
        : "Paraphrase the core constraint once before presenting your rebuttal.",
      decisionReflection: es
        ? "Separa rigor sobre el problema de fricción innecesaria con la persona."
        : "Separate rigor on the problem from unnecessary friction with the person.",
      whenAdvantageous: es
        ? "Acelera correcciones cuando el grupo cae en cortesía evasiva."
        : "Sharpens clarity inside polite teams that hesitate to challenge weak assumptions.",
      whenCostly: es
        ? "Al iniciar vínculos donde la confianza todavía es delgada."
        : "Early in collaborations where working trust has not yet stabilized.",
      contextualNote: es
        ? "Acompañar firmeza con escucha breve multiplica la recepción de tus ideas."
        : "Brief listening cues dramatically raise how cleanly direct pushback lands.",
      limitationNote: lim,
      evidence: [
        ev("EXTRAVERSION", e3, "neo_int_challenge", "E3"),
        ev("AGREEABLENESS", a4, "neo_int_challenge", "A4"),
      ],
    });
  } else if (e3 !== null && a4 !== null && e3 <= 40 && a4 >= 70) {
    interactions.push({
      id: "diplomatic_accommodator",
      title: es
        ? "Estabilizador Diplomático (Baja Asertividad × Alta Cooperación)"
        : "Diplomatic Stabilizer (Low Assertiveness × High Cooperation)",
      observation: es
        ? `Asertividad contenida (${e3}/100) junto con alta Cooperación (${a4}/100) prioriza la armonía y la escucha cuidada.`
        : `Restrained Assertiveness (${e3}/100) paired with high Cooperation (${a4}/100) prioritizes harmony and careful listening.`,
      strength: es
        ? "Desactiva salas tensas y protege la confianza operativa duradera."
        : "De-escalates tense rooms and preserves durable working trust.",
      blindSpot: es
        ? "Las objeciones clave pueden callarse hasta que el acuerdo ya se cerró."
        : "Critical objections may stay unvoiced until compromises harden.",
      communicationNote: es
        ? "Aporta objeciones por escrito temprano antes de que el consenso se cierre."
        : "Put written objections on the table early before group momentum locks in.",
      decisionReflection: es
        ? "Observa cuándo acordar se siente más fácil que precisar."
        : "Notice when agreement feels easier than clarity.",
      whenAdvantageous: es
        ? "Protege relaciones de largo plazo y facilita mediación serena."
        : "Preserves long-horizon partnerships and smooth mediation.",
      whenCostly: es
        ? "Cuando un riesgo real necesita nombrarse pronto aunque incomode."
        : "When unspoken trade-offs need plain airing before agreements lock.",
      contextualNote: es
        ? "Los canales escritos breves facilitan expresar desacuerdo con serenidad."
        : "Written notes often offer an easier channel for early candid feedback.",
      limitationNote: lim,
      evidence: [
        ev("EXTRAVERSION", e3, "neo_int_diplomat", "E3"),
        ev("AGREEABLENESS", a4, "neo_int_diplomat", "A4"),
      ],
    });
  }

  // 8. Caring Challenger (A3/A6 × A4)
  if (a3 !== null && a6 !== null && a4 !== null && (a3 + a6) / 2 >= 65 && a4 <= 40) {
    interactions.push({
      id: "caring_challenger_tension",
      title: es
        ? "Tensión de Crítico Cercano (Cuidado Humano × Baja Complacencia)"
        : "Caring Challenger Tension (High Empathy × Low Compliance)",
      observation: es
        ? `Altruismo (${a3}/100) y Simpatía (${a6}/100) conviven con baja Cooperación (${a4}/100): cuidas genuinamente a las personas pero no suavizas una crítica cuando ves fallos.`
        : `Altruism (${a3}/100) and Sympathy (${a6}/100) coexist with low Cooperation (${a4}/100): genuine care for people paired with refusal to soften flawed plans.`,
      strength: es
        ? "Combina intención leal con feedback honesto que evita errores caros."
        : "Combines loyal intent with honest feedback that prevents costly drift.",
      blindSpot: es
        ? "El tono directo puede sentirse frío antes de percibirse el respaldo real."
        : "Direct pushback can momentarily mask genuine care underneath.",
      communicationNote: es
        ? "Nombra brevemente el objetivo compartido antes de señalar la falla."
        : "Name the shared goal briefly before delivering sharp critique.",
      decisionReflection: es
        ? "¿Cuándo basta una frase de respaldo para que tu franqueza se escuche limpia?"
        : "When does one clear line of intent help your candor land cleanly?",
      whenAdvantageous: es
        ? "Mentorías honestas, liderazgo ético y correcciones oportunas."
        : "Mentoring, stewardship, and candid course-correction.",
      whenCostly: es
        ? "Con personas sensibles al tono que no conocen aún tu intención de fondo."
        : "With colleagues who have not yet seen the goodwill behind your directness.",
      contextualNote: es
        ? "Una pista verbal de intención cierra la brecha entre cuidado y franqueza."
        : "One explicit cue of intent bridges warmth and blunt accuracy.",
      limitationNote: lim,
      evidence: [
        ev("AGREEABLENESS", a3, "neo_int_caring_challenger", "A3"),
        ev("AGREEABLENESS", a6, "neo_int_caring_challenger", "A6"),
        ev("AGREEABLENESS", a4, "neo_int_caring_challenger", "A4"),
      ],
    });
  }

  // 9. N1 Anxiety × C1 Self-Efficacy
  if (n1 !== null && c1 !== null && n1 >= 65 && c1 >= 65) {
    interactions.push({
      id: "vigilant_capable",
      title: es
        ? "Tensión de Alta Competencia Vigilante (Ansiedad × Autoeficacia)"
        : "Vigilant High-Competence Tension (Anxiety × Self-Efficacy)",
      observation: es
        ? `Combinas alta Ansiedad (${n1}/100) con fuerte Autoeficacia (${c1}/100), uniendo capacidad sólida con monitoreo constante de riesgos.`
        : `You pair high Anxiety (${n1}/100) with strong Self-Efficacy (${c1}/100), combining genuine capability with relentless threat scanning.`,
      strength: es
        ? "Anticipa casos límite mientras ejecuta soluciones con solvencia."
        : "Anticipates edge cases while executing solutions competently.",
      blindSpot: es
        ? "La presión interna puede mantenerse alta incluso con resultados encaminados."
        : "Internal pressure can stay elevated even when outcomes are safely on track.",
      communicationNote: es
        ? "Acuerda criterios objetivos de cierre con tus aliados."
        : "Define objective completion checkpoints aloud with stakeholders.",
      decisionReflection: es
        ? "Verifica si la alerta responde a riesgo real o a hábito perfeccionista."
        : "Check whether worry reflects real risk or perfectionist habit.",
      whenAdvantageous: es
        ? "Asegura calidad y respaldo sólido bajo alta exigencia."
        : "Delivers resilient preparation in high-stakes environments.",
      whenCostly: es
        ? "El desgaste acumulado ocurre en silencio cuando nunca se apaga la vigilancia."
        : "Quiet exhaustion builds when threat scanning never stands down.",
      contextualNote: es
        ? "Los criterios explícitos de cierre protegen energía sin bajar rigor."
        : "Clear done-criteria protect recovery without sacrificing standards.",
      limitationNote: lim,
      evidence: [
        ev("NEUROTICISM", n1, "neo_int_vigilant_capable", "N1"),
        ev("CONSCIENTIOUSNESS", c1, "neo_int_vigilant_capable", "C1"),
      ],
    });
  } else if (n1 !== null && n4 !== null && n1 >= 65 && n4 >= 65) {
    interactions.push({
      id: "cautious_scrutiny_sensitivity",
      title: es
        ? "Vigilancia Sensible al Escrutinio (Ansiedad × Autoconciencia)"
        : "Scrutiny-Sensitive Vigilance (Anxiety × Self-Consciousness)",
      observation: es
        ? `Ansiedad elevada (${n1}/100) junto con Autoconciencia (${n4}/100) intensifica la alerta ante evaluación o exposición improvisada.`
        : `Elevated Anxiety (${n1}/100) alongside Self-Consciousness (${n4}/100) heightens alertness to evaluation and unscripted exposure.`,
      strength: es
        ? "Preparación cuidada y sensibilidad ante expectativas de la audiencia."
        : "Strong preparation and sensitivity to audience expectations.",
      blindSpot: es
        ? "Retrasar visibilidad hasta sentir blindaje total puede frenar feedback temprano."
        : "Delaying visibility until work feels bulletproof can forfeit timely feedback.",
      communicationNote: es
        ? "Usa notas breves por escrito o revisiones pequeñas antes de anuncios amplios."
        : "Use short written notes or smaller trusted reviews before wide broadcasts.",
      decisionReflection: es
        ? "Pregúntate qué evidencia concreta respalda el juicio temido."
        : "Ask what concrete evidence supports the feared judgment.",
      whenAdvantageous: es
        ? "Útil en presentaciones críticas y comunicación delicada."
        : "Valuable for sensitive communication and high-visibility prep.",
      whenCostly: es
        ? "Al retrasar borradores tempranos que mejorarían rápido con retroalimentación."
        : "When hiding early drafts delays useful feedback.",
      contextualNote: es
        ? "Entornos de confianza bajan la fricción rápidamente."
        : "Trusted small-circle reviews lower friction rapidly.",
      limitationNote: lim,
      evidence: [
        ev("NEUROTICISM", n1, "neo_int_scrutiny", "N1"),
        ev("NEUROTICISM", n4, "neo_int_scrutiny", "N4"),
      ],
    });
  }

  // 10. O1 Imagination × C2 Orderliness (Divergent vs Structured Builder)
  if (o1 !== null && c2 !== null && o1 >= 70 && c2 <= 40) {
    interactions.push({
      id: "creative_divergence",
      title: es
        ? "Ideador sin Restricciones (Imaginación × Orden Flexible)"
        : "Unconstrained Ideator (Imagination × Low Orderliness)",
      observation: es
        ? `Alta Imaginación (${o1}/100) con Orden flexible (${c2}/100) favorece la exploración amplia sobre sistemas rígidos.`
        : `High Imagination (${o1}/100) with flexible Orderliness (${c2}/100) favors broad exploration over rigid systems.`,
      strength: es
        ? "Rompe patrones estancados rápidamente en fases conceptuales iniciales."
        : "Breaks stale patterns rapidly in early conceptual stages.",
      blindSpot: es
        ? "Los bucles abiertos se multiplican si no se fijan líneas explícitas de cierre."
        : "Open loops multiply unless constrained to explicit finish lines.",
      communicationNote: es
        ? "Separa notas de ideación de listas comprometidas de ejecución."
        : "Separate brainstorming notes from committed execution checklists.",
      decisionReflection: es
        ? "Limita los experimentos activos antes de abrir conceptos nuevos."
        : "Cap active experiments before generating fresh concepts.",
      whenAdvantageous: es
        ? "Ideal en ideación abierta y redefinición de conceptos."
        : "Ideal in early ideation and breaking stale templates.",
      whenCostly: es
        ? "Al ejecutar entregas con múltiples dependencias simultáneas."
        : "During detail-heavy execution with many moving dependencies.",
      contextualNote: es
        ? "Un límite breve de frentes activos devuelve mucha tracción."
        : "A simple cap on active threads preserves freedom while shipping.",
      limitationNote: lim,
      evidence: [
        ev("OPENNESS", o1, "neo_int_ideator", "O1"),
        ev("CONSCIENTIOUSNESS", c2, "neo_int_ideator", "C2"),
      ],
    });
  } else if (o1 !== null && c2 !== null && o1 >= 65 && c2 >= 65) {
    interactions.push({
      id: "openness_structured_builder",
      title: es
        ? "Constructor Creativo Estructurado (Imaginación × Orden)"
        : "Structured Creative Builder (Imagination × Orderliness)",
      observation: es
        ? `Imaginación (${o1}/100) y Orden (${c2}/100) coinciden en rango alto: capacidad para generar ideas frescas y traducirlas en procesos claros.`
        : `Imagination (${o1}/100) and Orderliness (${c2}/100) both sit high: generating original possibilities while organizing them into workable systems.`,
      strength: es
        ? "Convierte conceptos abstractos en entregas repetibles y cuidadas."
        : "Translates novel concepts into durable, repeatable craft.",
      blindSpot: es
        ? "La exigencia por originalidad y orden a la vez puede alargar fases de cierre."
        : "Aiming for both novelty and spotless structure can lengthen shipping cycles.",
      communicationNote: es
        ? "Distingue prototipos exploratorios de versiones definitivas."
        : "Mark exploratory drafts clearly apart from finished systems.",
      decisionReflection: es
        ? "¿Cuándo basta probar la idea antes de sistematizar cada detalle?"
        : "When does testing the idea first beat systematizing every edge case?",
      whenAdvantageous: es
        ? "Sobresale en diseño de sistemas, arquitectura de producto y oficio creativo."
        : "Powerful in product architecture, editorial systems, and crafted design.",
      whenCostly: es
        ? "Cuando se sobre-estructura un experimento que aún podría cambiar."
        : "When over-organizing an early concept before testing demand.",
      contextualNote: es
        ? "Secuenciar ideación primero y orden después protege ritmo."
        : "Sequencing ideation before systematizing keeps pace nimble.",
      limitationNote: lim,
      evidence: [
        ev("OPENNESS", o1, "neo_int_structured_builder", "O1"),
        ev("CONSCIENTIOUSNESS", c2, "neo_int_structured_builder", "C2"),
      ],
    });
  }

  // 11. Warmth + Assertiveness (high E1 + high E3)
  if (e1 !== null && e3 !== null && e1 >= 70 && e3 >= 70) {
    interactions.push({
      id: "warmth_with_assertiveness",
      title: es
        ? "Influencia Cálida y Firme (Cordialidad × Asertividad)"
        : "Warm Directive Influence (Friendliness × Assertiveness)",
      observation: es
        ? `Cordialidad (${e1}/100) y Asertividad (${e3}/100) se alinean arriba: cercanía personal junto con disposición clara para guiar conversaciones.`
        : `Friendliness (${e1}/100) and Assertiveness (${e3}/100) both stand high: approachable rapport paired with confident direction.`,
      strength: es
        ? "Alinea grupos rápido combinando confianza interpersonal con rumbo claro."
        : "Aligns groups quickly by blending personal ease with clear direction.",
      blindSpot: es
        ? "Tu carisma y ritmo pueden inclinar salas antes de oír dudas discretas."
        : "Combined warmth and momentum can draw agreement before quiet doubts surface.",
      communicationNote: es
        ? "Invita explícitamente una objeción concreta antes de cerrar acuerdos."
        : "Explicitly invite one concrete dissent before closing consensus.",
      decisionReflection: es
        ? "¿Qué argumento contrario merece espacio real hoy?"
        : "Which contrary perspective deserves air time today?",
      whenAdvantageous: es
        ? "Muy eficaz al coordinar equipos diversos y liderar cambios."
        : "Strong in alignment, facilitation, and guiding cross-team change.",
      whenCostly: es
        ? "En salas deferentes donde cuesta contradecir tu impulso amable."
        : "In deferential rooms reluctant to challenge charismatic momentum.",
      contextualNote: es
        ? "Pedir desacuerdo concreto protege la calidad de decisión."
        : "Prompting concrete objections keeps high rapport honest.",
      limitationNote: lim,
      evidence: [
        ev("EXTRAVERSION", e1, "neo_int_warm_directive", "E1"),
        ev("EXTRAVERSION", e3, "neo_int_warm_directive", "E3"),
      ],
    });
  }

  // 12. Anxiety × Cautiousness loop
  if (n1 !== null && c6 !== null && n1 >= 65 && c6 >= 65) {
    interactions.push({
      id: "anxiety_caution_loop",
      title: es
        ? "Bucle de Verificación Preventiva (Ansiedad × Cautela)"
        : "Preventive Double-Check Loop (Anxiety × Cautiousness)",
      observation: es
        ? `Ansiedad (${n1}/100) junto con Cautela (${c6}/100) intensifica el impulso de revisar riesgos una y otra vez antes de decidir.`
        : `Anxiety (${n1}/100) paired with Cautiousness (${c6}/100) amplifies checking for edge cases before acting.`,
      strength: es
        ? "Minimiza fallos evitables en decisiones críticas e irreversibles."
        : "Prevents avoidable errors on consequential, hard-to-reverse decisions.",
      blindSpot: es
        ? "Las revisiones adicionales pueden aliviar tensión breve sin mejorar la decisión."
        : "Extra checks can briefly ease tension without meaningfully improving accuracy.",
      communicationNote: es
        ? "Fija de antemano el número de revisiones permitidas en tareas reversibles."
        : "Cap review passes ahead of time on reversible decisions.",
      decisionReflection: es
        ? "¿Esta nueva verificación aporta datos nuevos o solo busca alivio inmediato?"
        : "Does one more check add real data or only short-term reassurance?",
      whenAdvantageous: es
        ? "Crucial en auditorías, seguridad o compromisos costosos."
        : "Vital in safety reviews, audits, and costly irreversible commitments.",
      whenCostly: es
        ? "En elecciones cotidianas reversibles donde demorar cuesta energía."
        : "In routine reversible choices where extra checking drains focus.",
      contextualNote: es
        ? "Distinguir puertas reversibles de irreversibles desbloquea agilidad."
        : "Separating reversible from irreversible calls unlocks clean speed.",
      limitationNote: lim,
      evidence: [
        ev("NEUROTICISM", n1, "neo_int_anxiety_caution", "N1"),
        ev("CONSCIENTIOUSNESS", c6, "neo_int_anxiety_caution", "C6"),
      ],
    });
  }

  // 13. Steady High Striver (Low N1 × High C4)
  if (n1 !== null && c4 !== null && n1 <= 35 && c4 >= 70) {
    interactions.push({
      id: "steady_high_striver",
      title: es
        ? "Ejecución Serena de Alta Exigencia (Baja Ansiedad × Logro)"
        : "Calm High-Target Execution (Low Anxiety × High Striving)",
      observation: es
        ? `Baja Ansiedad (${n1}/100) junto con Orientación al Logro (${c4}/100) combina metas exigentes con temple emocional estable.`
        : `Low Anxiety (${n1}/100) paired with Achievement Striving (${c4}/100) blends ambitious goals with calm composure.`,
      strength: es
        ? "Sostiene presión exigente con claridad fría y recuperación rápida."
        : "Pursues demanding objectives steadily without rumination.",
      blindSpot: es
        ? "Puede subestimar fatiga propia o tensión silenciosa en colaboradores."
        : "Can overlook early strain signals in yourself or teammates.",
      communicationNote: es
        ? "Revisa con el equipo cómo perciben la carga antes de sumar nuevas metas."
        : "Check team bandwidth explicitly before layering on new stretch targets.",
      decisionReflection: es
        ? "¿Qué señal discreta de riesgo merece revisión aunque sientas total calma?"
        : "Which subtle downside risk warrants a glance even when you feel completely calm?",
      whenAdvantageous: es
        ? "Eficaz en metas largas, negociaciones tensas y tramos exigentes."
        : "Strongest in sustained high-stakes pushes and volatile turnarounds.",
      whenCostly: es
        ? "Si el ritmo sereno hace invisible el desgaste acumulado en otros."
        : "If steady calm masks growing strain across collaborators.",
      contextualNote: es
        ? "Acompañar ambición tranquila con revisiones periódicas protege sostenibilidad."
        : "Pairing calm ambition with periodic pulse checks protects sustainability.",
      limitationNote: lim,
      evidence: [
        ev("NEUROTICISM", n1, "neo_int_steady_striver", "N1"),
        ev("CONSCIENTIOUSNESS", c4, "neo_int_steady_striver", "C4"),
      ],
    });
  }

  // Fallback balanced interaction (tie-safe)
  const balancedCount = facetSummary.filter((f) => f.band === "balanced").length;
  const scoredAll = facetSummary
    .filter((f): f is FacetInput & { score: number } => f.score !== null)
    .sort((a, b) => b.score - a.score);
  if (interactions.length === 0 && balancedCount >= 18 && scoredAll.length >= 2) {
    const maxS = scoredAll[0].score;
    const minS = scoredAll[scoredAll.length - 1].score;
    const flatAll = maxS - minS < 10;
    const observation = flatAll
      ? es
        ? `${balancedCount} de las facetas medidas se sitúan en la franja equilibrada. Las puntuaciones permanecen muy homogéneas entre ${minS}/100 y ${maxS}/100, reflejando consistencia central más que extremos.`
        : `${balancedCount} measured facets sit in the balanced band. Scores cluster evenly between ${minS}/100 and ${maxS}/100, signaling uniform mid-band consistency rather than polarized peaks.`
      : es
        ? `${balancedCount} de las facetas medidas se sitúan en la franja equilibrada, con extremos relativos en ${scoredAll[0].facetLabel} (${scoredAll[0].score}/100) y ${scoredAll[scoredAll.length - 1].facetLabel} (${scoredAll[scoredAll.length - 1].score}/100).`
        : `${balancedCount} measured facets fall inside the balanced range, with relative anchors at ${scoredAll[0].facetLabel} (${scoredAll[0].score}/100) and ${scoredAll[scoredAll.length - 1].facetLabel} (${scoredAll[scoredAll.length - 1].score}/100).`;
    interactions.push({
      id: "balanced_adaptive_range",
      title: es
        ? "Rango Adaptativo Equilibrado (Modulación Contextual)"
        : "Adaptive Balanced Range (Context-Modulated Profile)",
      observation,
      strength: es
        ? "Flexibilidad para modular estilo entre contextos muy distintos sin rigidez extrema."
        : "Flexibility to modulate style across contrasting contexts without rigid extremes.",
      blindSpot: es
        ? "Los objetivos o prioridades poco explícitos pueden difuminar qué modo eliges liderar."
        : "Implicit priorities can occasionally blur which mode you intentionally choose to lead with.",
      communicationNote: es
        ? "Nombra explícitamente qué papel asumes al abrir cada reunión o proyecto."
        : "State explicitly which mode you are bringing when opening a project or meeting.",
      decisionReflection: es
        ? "Elige con intención si este contexto requiere velocidad o cautela."
        : "Choose deliberately whether the context rewards speed or caution.",
      whenAdvantageous: es
        ? "Roles puente que exigen adaptar tono, estructura y ritmo según la situación."
        : "Bridge roles requiring fluid shifts across contrasting collaborators.",
      whenCostly: es
        ? "Cuando faltan prioridades claras que guíen qué postura conviene priorizar."
        : "When ambiguous mandates leave your default approach unstated.",
      contextualNote: es
        ? "El contexto real aporta mucho más detalle que forzar etiquetas fijas."
        : "Live situational cues reveal far more than forcing polarized labels.",
      limitationNote: lim,
      evidence: [
        ev(scoredAll[0].domain, scoredAll[0].score, "neo_int_balanced", scoredAll[0].facetCode),
      ],
    });
  }

  return interactions;
}

export function buildContextualExpression(
  patterns: WithinDomainPatternInsight[],
  getFacet: (code: string) => number | null,
  locale: Neo120Locale,
  reportVersion: string
): Neo120ContextualExpression {
  const es = locale === "es";
  const byId = (id: BigFiveDomainId) => patterns.find((p) => p.domainId === id);
  const cPat = byId("CONSCIENTIOUSNESS");
  const ePat = byId("EXTRAVERSION");
  const aPat = byId("AGREEABLENESS");
  const oPat = byId("OPENNESS");
  const nPat = byId("NEUROTICISM");

  const ev = (domain: string, score: number | null, ruleId: string, facet?: string) =>
    makeEvidence(domain, score, ruleId, locale, reportVersion, facet);

  const lim = es
    ? "Hipótesis contextual derivada de autoinforme lineal 0–100; el rol, la cultura del equipo y los incentivos reales moderan cada tendencia."
    : "Contextual hypothesis derived from raw linear 0–100 self-report means; role demands, team culture, and incentives shape how any trait appears.";

  const c2 = getFacet("C2"), c4 = getFacet("C4"), c6 = getFacet("C6");
  const o5 = getFacet("O5"), e3 = getFacet("E3"), e1 = getFacet("E1");
  const a1 = getFacet("A1"), a4 = getFacet("A4"), n1 = getFacet("N1");

  const missingWork = cPat?.domainScore === null && oPat?.domainScore === null;
  const work: ContextualExpressionItem = missingWork
    ? {
        contextId: "work",
        label: es ? "Trabajo y Ejecución" : "Work & Execution",
        headline: es ? "Datos pendientes para sintetizar trabajo" : "More responses needed for work context",
        patternSuggestion: es
          ? "Completa Responsabilidad y Apertura para habilitar esta síntesis contextual."
          : "Complete Conscientiousness and Openness to unlock this contextual synthesis.",
        whenAdvantageous: es ? "No disponible aún." : "Pending responses.",
        whenCostly: es ? "No disponible aún." : "Pending responses.",
        reflectionQuestion: es ? "¿Qué tipo de tarea te resulta más clara esta semana?" : "Which task type felt clearest this week?",
        limitation: lim,
        evidence: [ev("CONSCIENTIOUSNESS", null, "ctx_work_insufficient")],
      }
    : {
        contextId: "work",
        label: es ? "Trabajo y Ejecución" : "Work & Execution",
        headline: cPat ? cPat.eyebrow : es ? "Ritmo de Trabajo" : "Work Rhythm",
        patternSuggestion: cPat
          ? `${cPat.everydayManifestation} ${oPat && oPat.domainScore !== null ? (es ? `Junto con Apertura (${oPat.domainScore}/100), tu enfoque tiende hacia «${oPat.eyebrow}».` : `Paired with Openness (${oPat.domainScore}/100), your approach echoes “${oPat.eyebrow}”.`) : ""}`.trim()
          : "",
        whenAdvantageous: cPat?.whenAdvantageous ?? "",
        whenCostly: cPat?.whenCostly ?? "",
        reflectionQuestion: cPat?.reflectionQuestion ?? "",
        limitation: lim,
        evidence: [
          c4 !== null ? ev("CONSCIENTIOUSNESS", c4, "ctx_work_c4", "C4") : null,
          c2 !== null ? ev("CONSCIENTIOUSNESS", c2, "ctx_work_c2", "C2") : null,
          o5 !== null ? ev("OPENNESS", o5, "ctx_work_o5", "O5") : null,
        ].filter((x): x is EvidenceReference => x !== null),
      };

  const missingRel = aPat?.domainScore === null && ePat?.domainScore === null;
  const relationships: ContextualExpressionItem = missingRel
    ? {
        contextId: "relationships",
        label: es ? "Relaciones y Colaboración" : "Relationships & Collaboration",
        headline: es ? "Datos pendientes para sintetizar relaciones" : "More responses needed for relationship context",
        patternSuggestion: es
          ? "Completa Amabilidad y Extraversión para habilitar esta síntesis contextual."
          : "Complete Agreeableness and Extraversion to unlock this contextual synthesis.",
        whenAdvantageous: es ? "No disponible aún." : "Pending responses.",
        whenCostly: es ? "No disponible aún." : "Pending responses.",
        reflectionQuestion: es ? "¿Qué conversación reciente fluyó con mayor claridad?" : "Which recent exchange flowed most clearly?",
        limitation: lim,
        evidence: [ev("AGREEABLENESS", null, "ctx_rel_insufficient")],
      }
    : {
        contextId: "relationships",
        label: es ? "Relaciones y Colaboración" : "Relationships & Collaboration",
        headline: aPat ? aPat.eyebrow : es ? "Estilo Relacional" : "Relational Style",
        patternSuggestion: aPat
          ? `${aPat.everydayManifestation} ${ePat && ePat.domainScore !== null ? (es ? `En ritmo interpersonal (${ePat.domainScore}/100), esto suele expresarse desde «${ePat.eyebrow}».` : `Interpersonally, Extraversion (${ePat.domainScore}/100) adds a “${ePat.eyebrow}” cadence.`) : ""}`.trim()
          : "",
        whenAdvantageous: aPat?.whenAdvantageous ?? "",
        whenCostly: aPat?.whenCostly ?? "",
        reflectionQuestion: aPat?.reflectionQuestion ?? "",
        limitation: lim,
        evidence: [
          a1 !== null ? ev("AGREEABLENESS", a1, "ctx_rel_a1", "A1") : null,
          a4 !== null ? ev("AGREEABLENESS", a4, "ctx_rel_a4", "A4") : null,
          e1 !== null ? ev("EXTRAVERSION", e1, "ctx_rel_e1", "E1") : null,
          e3 !== null ? ev("EXTRAVERSION", e3, "ctx_rel_e3", "E3") : null,
        ].filter((x): x is EvidenceReference => x !== null),
      };

  const missingDec = c6 === null && n1 === null && o5 === null;
  const decisions: ContextualExpressionItem = missingDec
    ? {
        contextId: "decisions",
        label: es ? "Decisiones bajo Incertidumbre" : "Decisions Under Uncertainty",
        headline: es ? "Datos pendientes para sintetizar decisiones" : "More responses needed for decision context",
        patternSuggestion: es
          ? "Completa Cautela, Ansiedad e Intelecto para habilitar esta síntesis."
          : "Complete Cautiousness, Anxiety, and Intellect to unlock this synthesis.",
        whenAdvantageous: es ? "No disponible aún." : "Pending responses.",
        whenCostly: es ? "No disponible aún." : "Pending responses.",
        reflectionQuestion: es ? "¿Qué decisión reciente sentiste más clara?" : "Which recent decision felt clearest?",
        limitation: lim,
        evidence: [ev("CONSCIENTIOUSNESS", null, "ctx_dec_insufficient")],
      }
    : {
        contextId: "decisions",
        label: es ? "Decisiones bajo Incertidumbre" : "Decisions Under Uncertainty",
        headline: nPat ? nPat.eyebrow : es ? "Calibración de Decisiones" : "Decision Calibration",
        patternSuggestion: es
          ? `${c6 !== null ? `Cautela (${c6}/100)` : "Cautela"}, ${o5 !== null ? `Intelecto (${o5}/100)` : "Intelecto"} y ${n1 !== null ? `Ansiedad (${n1}/100)` : "Ansiedad"} perfilan cómo ponderas reversibilidad, evidencia y riesgo. ${nPat?.whenAdvantageous ?? ""}`.trim()
          : `${c6 !== null ? `Cautiousness (${c6}/100)` : "Cautiousness"}, ${o5 !== null ? `Intellect (${o5}/100)` : "Intellect"}, and ${n1 !== null ? `Anxiety (${n1}/100)` : "Anxiety"} shape how you weigh reversibility, evidence, and risk. ${nPat?.whenAdvantageous ?? ""}`.trim(),
        whenAdvantageous: nPat?.whenAdvantageous ?? oPat?.whenAdvantageous ?? "",
        whenCostly: nPat?.whenCostly ?? cPat?.whenCostly ?? "",
        reflectionQuestion: nPat?.reflectionQuestion ?? cPat?.reflectionQuestion ?? "",
        limitation: lim,
        evidence: [
          c6 !== null ? ev("CONSCIENTIOUSNESS", c6, "ctx_dec_c6", "C6") : null,
          o5 !== null ? ev("OPENNESS", o5, "ctx_dec_o5", "O5") : null,
          n1 !== null ? ev("NEUROTICISM", n1, "ctx_dec_n1", "N1") : null,
        ].filter((x): x is EvidenceReference => x !== null),
      };

  return { work, relationships, decisions };
}
