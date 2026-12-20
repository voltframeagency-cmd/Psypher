import {
  IPIP_NEO_120_ITEMS,
  IPIP_NEO_120_METADATA,
} from "@/lib/psychology/modular/ipip-neo-120";
import {
  scoreIpipNeo120Facets,
  type IpipNeo120FacetResult,
  type IpipNeo120FacetSnapshot,
} from "@/lib/psychology/modular/engine";
import {
  instantiateExperiment,
  type EvidenceReference,
  type StructuredExperiment,
} from "@/lib/psychology/experiments";
import {
  DOMAIN_LABELS,
  FACET_COPY_EN,
  FACET_COPY_ES,
  LOCALE_STRINGS,
  NEO120_LOCALIZATION_STATUS,
  NEO120_THRESHOLD_CONVENTIONS,
  UNCERTAINTY_NOTES,
  formatDomainSummary,
  formatExecutiveSummary,
  type Neo120Locale,
} from "@/lib/psychology/modular/neo120-locales";
import {
  CHAPTER_DEFS,
  COVER_TITLES,
  DOMAIN_HIDDEN_COSTS,
  type ChapterTocDef,
} from "@/lib/psychology/modular/neo120-wave5-locales";
import {
  selectDossierVisuals,
  type BigFiveDomainId,
  type Neo120DossierVisuals,
  type SculptureAssetOrigin,
  type SculptureEntry,
} from "@/lib/psychology/modular/sculpture-selector";
import {
  buildContextualExpression,
  buildCrossDomainInteractions,
  classifyWithinDomainPattern,
  type CrossDomainInteractionInsight,
  type Neo120ContextualExpression,
  type WithinDomainPatternInsight,
} from "@/lib/psychology/modular/deep-interpretation";

export const NEO120_REPORT_VERSION = "neo120-exp-3.0.0";

export interface Neo120CommissionedCover {
  editorialTitle: string;
  subtitle: string;
  openingObservation: string;
  materialComposition: string;
  sculpture: SculptureEntry;
  reportId: string;
  shareSafeHeadline: string;
}

export interface Neo120ExecutiveSnapshot {
  sixtySecondSummary: string;
  dominantSignal: string;
  primaryTension: string;
  balancedCount: number;
  highCount: number;
  lowCount: number;
}

export interface Neo120HiddenCostItem {
  domainId: BigFiveDomainId;
  domainLabel: string;
  score: number | null;
  band: "high" | "balanced" | "low" | "insufficient_information";
  headline: string;
  strengthState: string;
  overextendedState: string;
  whatToWatchFor: string;
  strengthAsset: string;
  overextendedAsset: string;
  strengthAlt: string;
  overextendedAlt: string;
  materialLabel: string;
  overextendedOrigin: SculptureAssetOrigin;
  evidence: EvidenceReference[];
}

export interface Neo120FinnReflections {
  level1Anchors: string[];
  level2Hypotheses: string[];
}

export interface Neo120PressureProfile {
  summary: string;
  adaptiveResponse: string;
  stretchSignals: string;
  recoveryCue: string;
  evidence: EvidenceReference[];
  plate: SculptureEntry;
}

export interface Neo120ModularChapterPreview {
  directlyAssessedSummary: string;
  evidence: EvidenceReference[];
  moduleDisclosure: string;
  plate: SculptureEntry;
}

export interface Neo120ModularChapters {
  relationships: Neo120ModularChapterPreview;
  motivations: Neo120ModularChapterPreview;
}

export interface Neo120FacetInsight {
  facetCode: string;
  facetLabel: string;
  domain: string;
  score: number | null;
  rawMean: number | null;
  band: "high" | "balanced" | "low" | "insufficient_information";
  interpretation: string;
  strength: string;
  blindSpot: string;
  evidence: EvidenceReference;
}

export interface Neo120DomainAnalysis {
  domainId: string;
  label: string;
  score: number | null;
  spread: number | null;
  isDivergentWithinDomain: boolean;
  highestFacet: IpipNeo120FacetResult | null;
  lowestFacet: IpipNeo120FacetResult | null;
  summary: string;
  facets: Neo120FacetInsight[];
  evidence: EvidenceReference;
}

export type Neo120InteractionInsight = CrossDomainInteractionInsight;

export interface Neo120Report {
  instrumentId: typeof IPIP_NEO_120_METADATA.instrumentId;
  reportVersion: typeof NEO120_REPORT_VERSION;
  locale: Neo120Locale;
  overallStatus: IpipNeo120FacetSnapshot["overallStatus"];
  scaleDisclaimer: string;
  thresholdDisclosure: string;
  localizationStatus: typeof NEO120_LOCALIZATION_STATUS;
  reproducibilityDigest: string;
  executiveSummary: string;
  domainAnalyses: Neo120DomainAnalysis[];
  facetAnalyses: Neo120FacetInsight[];
  highestFacets: Neo120FacetInsight[];
  lowestFacets: Neo120FacetInsight[];
  withinDomainPatterns: WithinDomainPatternInsight[];
  mixedTraitInteractions: Neo120InteractionInsight[];
  contextualExpression: Neo120ContextualExpression;
  communicationPreferences: string[];
  decisionReflections: string[];
  developmentPlaybook: StructuredExperiment[];
  visuals: Neo120DossierVisuals;
  commissionedCover: Neo120CommissionedCover;
  executiveSnapshot: Neo120ExecutiveSnapshot;
  hiddenCosts: Neo120HiddenCostItem[];
  finnReflections: Neo120FinnReflections;
  pressureProfile: Neo120PressureProfile;
  modularChapters: Neo120ModularChapters;
  chapters: ChapterTocDef[];
}

function makeEvidence(
  domain: string,
  score: number | null,
  ruleId: string,
  locale: Neo120Locale,
  facet?: string,
  provenance: EvidenceReference["provenance"] = score === null
    ? "insufficient_information"
    : "directly_assessed"
): EvidenceReference {
  return {
    instrumentId: "ipip-neo-120-v1",
    domain,
    facet,
    score,
    scale: "0-100_linear_non_normative",
    ruleId,
    provenance,
    locale,
    reportVersion: NEO120_REPORT_VERSION,
    uncertaintyNote: UNCERTAINTY_NOTES[locale],
  };
}

export function neo120BandOf(
  score: number | null
): "high" | "balanced" | "low" | "insufficient_information" {
  if (score === null) return "insufficient_information";
  if (score >= NEO120_THRESHOLD_CONVENTIONS.highMinInclusive) return "high";
  if (score <= NEO120_THRESHOLD_CONVENTIONS.lowMaxInclusive) return "low";
  return "balanced";
}

function getFacetScore(snapshot: IpipNeo120FacetSnapshot, code: string): number | null {
  return snapshot.facets.find((f) => f.facetCode === code)?.score ?? null;
}

export function buildIpipNeo120Report(
  snapshot: IpipNeo120FacetSnapshot,
  locale: Neo120Locale = "en"
): Neo120Report {
  const dict = locale === "es" ? FACET_COPY_ES : FACET_COPY_EN;
  const strings = LOCALE_STRINGS[locale];
  const domainLabels = DOMAIN_LABELS[locale];

  const facetAnalyses: Neo120FacetInsight[] = snapshot.facets.map((f) => {
    const band = neo120BandOf(f.score);
    const copy = dict[f.facetCode];
    const facetLabel = copy?.label ?? f.facetLabel;

    if (band === "insufficient_information" || !copy) {
      return {
        facetCode: f.facetCode,
        facetLabel,
        domain: f.domain,
        score: null,
        rawMean: null,
        band: "insufficient_information",
        interpretation: strings.insufficientFacet,
        strength: strings.unavailableStrength,
        blindSpot: strings.unavailableBlindSpot,
        evidence: makeEvidence(
          f.domain,
          null,
          `facet_${f.facetCode.toLowerCase()}_insufficient`,
          locale,
          f.facetCode,
          "insufficient_information"
        ),
      };
    }

    const interpretation =
      band === "high" ? copy.high : band === "low" ? copy.low : copy.balanced;
    const strength =
      band === "high"
        ? copy.strengthHigh
        : band === "low"
          ? copy.strengthLow
          : copy.strengthBalanced;
    const blindSpot =
      band === "high"
        ? copy.blindSpotHigh
        : band === "low"
          ? copy.blindSpotLow
          : copy.blindSpotBalanced;

    return {
      facetCode: f.facetCode,
      facetLabel,
      domain: f.domain,
      score: f.score,
      rawMean: f.rawMean,
      band,
      interpretation,
      strength,
      blindSpot,
      evidence: makeEvidence(
        f.domain,
        f.score,
        `facet_${f.facetCode.toLowerCase()}_${band}`,
        locale,
        f.facetCode
      ),
    };
  });

  const domainAnalyses: Neo120DomainAnalysis[] = snapshot.domains.map((d) => {
    const domainLabel = domainLabels[d.id] ?? d.label;
    const rawFacets = snapshot.facets.filter((f) => f.domain === d.id);
    const scoredFacets = rawFacets.filter((f) => f.score !== null) as Array<
      IpipNeo120FacetResult & { score: number }
    >;
    const sorted = [...scoredFacets].sort((a, b) => b.score - a.score);
    const highestFacet = sorted[0] ?? null;
    const lowestFacet = sorted[sorted.length - 1] ?? null;
    const spread =
      highestFacet && lowestFacet ? highestFacet.score - lowestFacet.score : null;
    const isDivergentWithinDomain = spread !== null && spread >= 25;

    const highestLocalizedLabel = highestFacet
      ? dict[highestFacet.facetCode]?.label ?? highestFacet.facetLabel
      : null;
    const lowestLocalizedLabel = lowestFacet
      ? dict[lowestFacet.facetCode]?.label ?? lowestFacet.facetLabel
      : null;

    const summary = formatDomainSummary(
      locale,
      domainLabel,
      d.score,
      spread,
      isDivergentWithinDomain,
      highestLocalizedLabel,
      highestFacet?.facetCode ?? null,
      highestFacet?.score ?? null,
      lowestLocalizedLabel,
      lowestFacet?.facetCode ?? null,
      lowestFacet?.score ?? null
    );

    return {
      domainId: d.id,
      label: domainLabel,
      score: d.score,
      spread,
      isDivergentWithinDomain,
      highestFacet,
      lowestFacet,
      summary,
      facets: facetAnalyses.filter((f) => f.domain === d.id),
      evidence: makeEvidence(
        d.id,
        d.score,
        `domain_${d.id.toLowerCase()}_${isDivergentWithinDomain ? "divergent" : d.score === null ? "insufficient" : "consistent"}`,
        locale
      ),
    };
  });

  const scoredAll = facetAnalyses
    .filter((f) => f.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const highestFacets = scoredAll.slice(0, 5);
  const lowestFacets = [...scoredAll].reverse().slice(0, 5);

  const g = (code: string) => getFacetScore(snapshot, code);
  const es = locale === "es";

  // Layer 03 — Within-domain patterns (all 5 domains, tie-safe, EN & ES)
  const withinDomainPatterns: WithinDomainPatternInsight[] = domainAnalyses.map((d) =>
    classifyWithinDomainPattern(
      d.domainId as BigFiveDomainId,
      d.label,
      d.score,
      d.facets,
      locale,
      NEO120_REPORT_VERSION
    )
  );

  // Layer 04 — Expanded cross-domain interactions (13+ evidence-backed rules)
  const interactions: Neo120InteractionInsight[] = buildCrossDomainInteractions(
    g,
    facetAnalyses,
    locale,
    NEO120_REPORT_VERSION
  );

  // Layer 05 — Contextual Expression (Work, Relationships, Decisions)
  const contextualExpression: Neo120ContextualExpression = buildContextualExpression(
    withinDomainPatterns,
    g,
    locale,
    NEO120_REPORT_VERSION
  );

  // Layer 06 — Pattern-matched Milkman 9-field experiments with explicit selectionRationale
  const e1 = g("E1"), e2 = g("E2"), e3 = g("E3"), e4 = g("E4");
  const a4 = g("A4"), o1 = g("O1"), o5 = g("O5"), c2 = g("C2"), c4 = g("C4"), c6 = g("C6"), n1 = g("N1"), n4 = g("N4");
  const patIds = new Set(withinDomainPatterns.map((p) => p.patternId));

  const expCandidates: Array<{ id: string; facet: string; domain: string; rationale: string }> = [];
  if (patIds.has("c_ambition_without_structure")) {
    expCandidates.push({
      id: "exp_lightweight_admin_anchor",
      facet: "C4",
      domain: "CONSCIENTIOUSNESS",
      rationale: es
        ? `Seleccionado por el patrón «Ambición sin Estructura»: Logro (${c4}/100) supera claramente a Orden (${c2}/100).`
        : `Selected for your “Ambition Without Structure” pattern: Achievement Striving (${c4}/100) outpaces Orderliness (${c2}/100).`,
    });
  }
  if (patIds.has("c_structure_without_urgency")) {
    expCandidates.push({
      id: "exp_stretch_target_experiment",
      facet: "C2",
      domain: "CONSCIENTIOUSNESS",
      rationale: es
        ? `Seleccionado por el patrón «Estructura sin Urgencia»: Orden (${c2}/100) supera a Logro (${c4}/100).`
        : `Selected for your “Structure Without Urgency” pattern: Orderliness (${c2}/100) exceeds Achievement Striving (${c4}/100).`,
    });
  }
  if (patIds.has("a_caring_challenger")) {
    expCandidates.push({
      id: "exp_care_with_clear_boundary",
      facet: "A4",
      domain: "AGREEABLENESS",
      rationale: es
        ? `Seleccionado por «Crítico Cercano»: cuidado alto junto con baja Cooperación (${a4}/100).`
        : `Selected for your “Caring Challenger” pattern: high care paired with restrained Cooperation (${a4}/100).`,
    });
  }
  if (interactions.some((i) => i.id === "ext_warm_connector")) {
    expCandidates.push({
      id: "exp_warmth_direct_ask",
      facet: "E1",
      domain: "EXTRAVERSION",
      rationale: es
        ? `Seleccionado por tu perfil «Conector Cálido»: Cordialidad (${e1}/100) supera a Asertividad (${e3}/100).`
        : `Selected for your “Warm Connector” split: Friendliness (${e1}/100) leads Assertiveness (${e3}/100).`,
    });
  }
  if (interactions.some((i) => i.id === "ext_assertive_driver")) {
    expCandidates.push({
      id: "exp_quiet_voice_prompt",
      facet: "E3",
      domain: "EXTRAVERSION",
      rationale: es
        ? `Seleccionado por tu perfil «Impulsor Asertivo»: Asertividad (${e3}/100) supera a Cordialidad (${e1}/100).`
        : `Selected for your “Assertive Driver” split: Assertiveness (${e3}/100) leads Friendliness (${e1}/100).`,
    });
  }
  if (a4 !== null && a4 <= 40) {
    expCandidates.push({
      id: "exp_paraphrase_before_objection",
      facet: "A4",
      domain: "AGREEABLENESS",
      rationale: es ? `Basado en Cooperación en ${a4}/100.` : `Grounded in Cooperation at ${a4}/100.`,
    });
  }
  if (a4 !== null && a4 >= 70) {
    expCandidates.push({
      id: "exp_warmth_boundary_draft",
      facet: "A4",
      domain: "AGREEABLENESS",
      rationale: es ? `Basado en Cooperación en ${a4}/100.` : `Grounded in Cooperation at ${a4}/100.`,
    });
  }
  if (n1 !== null && n1 >= 65) {
    expCandidates.push({
      id: "exp_written_cooldown_15m",
      facet: "N1",
      domain: "NEUROTICISM",
      rationale: es ? `Basado en Ansiedad en ${n1}/100.` : `Grounded in Anxiety at ${n1}/100.`,
    });
  }
  if (c6 !== null && c6 >= 70) {
    expCandidates.push({
      id: "exp_reversible_timebox",
      facet: "C6",
      domain: "CONSCIENTIOUSNESS",
      rationale: es ? `Basado en Cautela en ${c6}/100.` : `Grounded in Cautiousness at ${c6}/100.`,
    });
  }
  if (o5 !== null && o5 >= 70) {
    expCandidates.push({
      id: "exp_assumption_stress_test",
      facet: "O5",
      domain: "OPENNESS",
      rationale: es ? `Basado en Intelecto en ${o5}/100.` : `Grounded in Intellect at ${o5}/100.`,
    });
  }
  if (o1 !== null && c2 !== null && o1 >= 70 && c2 <= 45) {
    expCandidates.push({
      id: "exp_one_artifact_cap",
      facet: "O1",
      domain: "OPENNESS",
      rationale: es
        ? `Basado en Imaginación (${o1}/100) frente a Orden (${c2}/100).`
        : `Grounded in Imagination (${o1}/100) vs. Orderliness (${c2}/100).`,
    });
  }
  if (e2 !== null && e2 <= 35) {
    expCandidates.push({
      id: "exp_midweek_written_note",
      facet: "E2",
      domain: "EXTRAVERSION",
      rationale: es ? `Basado en Gregarismo en ${e2}/100.` : `Grounded in Gregariousness at ${e2}/100.`,
    });
  }
  if (n4 !== null && n4 >= 65) {
    expCandidates.push({
      id: "exp_low_stakes_exposure",
      facet: "N4",
      domain: "NEUROTICISM",
      rationale: es ? `Basado en Autoconciencia en ${n4}/100.` : `Grounded in Self-Consciousness at ${n4}/100.`,
    });
  }
  if (e4 !== null && e4 >= 75) {
    expCandidates.push({
      id: "exp_energy_audit_2x2",
      facet: "E4",
      domain: "EXTRAVERSION",
      rationale: es ? `Basado en Nivel de Actividad en ${e4}/100.` : `Grounded in Activity Level at ${e4}/100.`,
    });
  }
  if (c4 !== null && c4 >= 75) {
    expCandidates.push({
      id: "exp_values_alignment_check",
      facet: "C4",
      domain: "CONSCIENTIOUSNESS",
      rationale: es ? `Basado en Orientación al Logro en ${c4}/100.` : `Grounded in Achievement Striving at ${c4}/100.`,
    });
  }
  const flatDomainCount = withinDomainPatterns.filter((p) => p.spreadClass === "flat").length;
  if (flatDomainCount >= 3 && highestFacets[0]) {
    expCandidates.push({
      id: "exp_flat_profile_context_log",
      facet: highestFacets[0].facetCode,
      domain: highestFacets[0].domain,
      rationale: es
        ? `Seleccionado porque tu perfil mantiene consistencia plana en la mayoría de dominios: registrar contextos revela inclinaciones reales.`
        : `Selected because most domains read evenly balanced: logging real situations clarifies subtle tilts more clearly than broad labels.`,
    });
  }
  if (highestFacets[0]) {
    expCandidates.push({
      id: "exp_decision_rationale_doc",
      facet: highestFacets[0].facetCode,
      domain: highestFacets[0].domain,
      rationale: es
        ? `Sugerencia general apoyada en ${highestFacets[0].facetLabel} (${highestFacets[0].score}/100).`
        : `Supporting practice anchored in ${highestFacets[0].facetLabel} (${highestFacets[0].score}/100).`,
    });
    expCandidates.push({
      id: "exp_values_alignment_check",
      facet: highestFacets[0].facetCode,
      domain: highestFacets[0].domain,
      rationale: es
        ? `Sugerencia general apoyada en ${highestFacets[0].facetLabel} (${highestFacets[0].score}/100).`
        : `Supporting practice anchored in ${highestFacets[0].facetLabel} (${highestFacets[0].score}/100).`,
    });
  }

  const pickedIds = new Set<string>();
  const developmentPlaybook: StructuredExperiment[] = [];
  for (const cand of expCandidates) {
    const scoreVal = g(cand.facet);
    if (scoreVal === null || pickedIds.has(cand.id) || developmentPlaybook.length >= 4) continue;
    pickedIds.add(cand.id);
    developmentPlaybook.push(
      instantiateExperiment(
        cand.id,
        [makeEvidence(cand.domain, scoreVal, `playbook_${cand.id}`, locale, cand.facet)],
        locale,
        cand.rationale
      )
    );
  }

  const divergentCount = domainAnalyses.filter((d) => d.isDivergentWithinDomain).length;
  const sortedDomains = [...domainAnalyses]
    .filter((d) => d.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const topDomain = sortedDomains[0];
  const lowDomain = sortedDomains[sortedDomains.length - 1];

  const executiveSummary =
    topDomain && lowDomain && topDomain.score !== null && lowDomain.score !== null && highestFacets.length > 0
      ? formatExecutiveSummary(
          locale,
          topDomain.label,
          topDomain.score,
          lowDomain.label,
          lowDomain.score,
          divergentCount,
          highestFacets
            .slice(0, 3)
            .map((f) => `${f.facetLabel} (${f.facetCode} ${f.score}/100)`)
            .join(", ")
        )
      : strings.insufficientExecutive;

  const commItem = (
    val: number | null,
    highText: string,
    balText: string,
    lowText: string,
    missingText: string
  ): string => {
    const b = neo120BandOf(val);
    if (b === "insufficient_information") return missingText;
    if (b === "high") return highText;
    if (b === "low") return lowText;
    return balText;
  };

  const communicationPreferences = [
    commItem(
      e1,
      es
        ? `Apertura basada en cercanía (E1 ${e1}/100): sueles iniciar el diálogo desde sintonía y comodidad.`
        : `Warmth-first entry (E1 ${e1}/100): opens exchanges through rapport and psychological ease.`,
      es
        ? `Apertura equilibrada (E1 ${e1}/100): combinas cordialidad breve con entrada clara al tema.`
        : `Balanced entry (E1 ${e1}/100): mixes brief warmth with concise topic framing.`,
      es
        ? `Apertura directa a la tarea (E1 ${e1}/100): entras directamente al propósito sin rodeos sociales.`
        : `Task-first entry (E1 ${e1}/100): opens directly with purpose and concise framing.`,
      es ? "E1 (Cordialidad): datos insuficientes." : "E1 (Friendliness): insufficient data."
    ),
    commItem(
      e3,
      es
        ? `Ritmo directivo (E3 ${e3}/100): guías agendas y nombras siguientes pasos con soltura.`
        : `Directive pacing (E3 ${e3}/100): comfortable steering agendas and naming next steps aloud.`,
      es
        ? `Ritmo flexible (E3 ${e3}/100): alternas entre conducir y ceder turno según haga falta.`
        : `Flexible pacing (E3 ${e3}/100): toggles between leading and yielding the floor cleanly.`,
      es
        ? `Ritmo consultivo (E3 ${e3}/100): escuchas el planteamiento completo antes de sumar criterio.`
        : `Consultative pacing (E3 ${e3}/100): listens through full framing before adding measured input.`,
      es ? "E3 (Asertividad): datos insuficientes." : "E3 (Assertiveness): insufficient data."
    ),
    commItem(
      a4,
      es
        ? `Reparación colaborativa (A4 ${a4}/100): buscas desescalada y términos compartidos.`
        : `Collaborative repair (A4 ${a4}/100): favors de-escalation and mutually acceptable wording.`,
      es
        ? `Diálogo firme y abierto (A4 ${a4}/100): escuchas con calma sin renunciar a límites clave.`
        : `Steady candid dialogue (A4 ${a4}/100): collaborates smoothly while keeping core boundaries clear.`,
      es
        ? `Franqueza directa (A4 ${a4}/100): prefieres nombrar fricciones con claridad antes que suavizarlas.`
        : `Direct candor (A4 ${a4}/100): prefers naming friction plainly over smoothing it over.`,
      es ? "A4 (Cooperación): datos insuficientes." : "A4 (Cooperation): insufficient data."
    ),
  ];

  const decisionReflections = [
    commItem(
      c6,
      es
        ? `Revisión deliberada (C6 ${c6}/100): evalúas escenarios adversos antes de comprometerte.`
        : `Deliberate pre-check (C6 ${c6}/100): evaluates downside scenarios before commitment.`,
      es
        ? `Rigor proporcional (C6 ${c6}/100): calibras cuánto analizar según reversibilidad.`
        : `Proportional rigor (C6 ${c6}/100): scales analysis depth to reversibility.`,
      es
        ? `Sesgo iterativo (C6 ${c6}/100): decides rápido y ajustas con feedback real.`
        : `Iterative bias (C6 ${c6}/100): commits quickly and adjusts from real feedback.`,
      es ? "C6 (Cautela): datos insuficientes." : "C6 (Cautiousness): insufficient data."
    ),
    commItem(
      o5,
      es
        ? `Encuadre conceptual (O5 ${o5}/100): miras modelos de fondo antes de elegir táctica.`
        : `Conceptual framing (O5 ${o5}/100): zooms out to underlying models before picking tactics.`,
      es
        ? `Encuadre mixto (O5 ${o5}/100): conectas teoría útil con pasos inmediatos.`
        : `Applied framing (O5 ${o5}/100): links practical models directly to immediate steps.`,
      es
        ? `Encuadre concreto (O5 ${o5}/100): te anclas en hechos tangibles y pasos probados.`
        : `Concrete framing (O5 ${o5}/100): anchors in practical facts and proven steps.`,
      es ? "O5 (Intelecto): datos insuficientes." : "O5 (Intellect): insufficient data."
    ),
    commItem(
      n1,
      es
        ? `Lente de alerta ante riesgo (N1 ${n1}/100): detectas casos límite rápido; contrasta probabilidad.`
        : `Risk-alert lens (N1 ${n1}/100): flags edge cases quickly; verify probability before delaying.`,
      es
        ? `Vigilancia medida (N1 ${n1}/100): ponderas riesgos plausibles sin tensión constante.`
        : `Measured risk check (N1 ${n1}/100): registers plausible risks without lingering tension.`,
      es
        ? `Tolerancia serena (N1 ${n1}/100): manejas incertidumbre con calma; revisa señales tempranas.`
        : `Steady tolerance (N1 ${n1}/100): handles uncertainty calmly; double-check early signals.`,
      es ? "N1 (Ansiedad): datos insuficientes." : "N1 (Anxiety): insufficient data."
    ),
  ];

  const visuals = selectDossierVisuals(
    domainAnalyses.map((d) => ({ domainId: d.domainId, score: d.score })),
    locale
  );

  const scoredDomains = domainAnalyses
    .filter((d): d is Neo120DomainAnalysis & { score: number } => d.score !== null)
    .sort((a, b) => b.score - a.score);
  const execTopDomain = scoredDomains[0] ?? null;
  const execLowDomain = scoredDomains[scoredDomains.length - 1] ?? null;
  const mostDivergent = [...domainAnalyses]
    .filter((d) => d.spread !== null)
    .sort((a, b) => (b.spread ?? 0) - (a.spread ?? 0))[0] ?? null;

  const coverTitle = COVER_TITLES[locale][visuals.dominantDomainId];
  const openingObservation = (() => {
    if (!execTopDomain || !execLowDomain) {
      return es
        ? "Aún faltan respuestas suficientes para redactar una observación inicial fiable."
        : "Additional item responses are needed before drafting a reliable opening observation.";
    }
    if (visuals.dominantDomainId === "BALANCED") {
      return es
        ? `Tus cinco dimensiones se mantienen dentro de la franja central (entre ${execLowDomain.score}/100 y ${execTopDomain.score}/100), lo que sugiere flexibilidad contextual en lugar de un único rasgo extremo.`
        : `All five broad dimensions sit inside the mid-band (${execLowDomain.score}/100 to ${execTopDomain.score}/100), pointing toward contextual adaptability rather than one extreme pole.`;
    }
    return es
      ? `${execTopDomain.label} (${execTopDomain.score}/100) aporta el impulso principal de tu perfil, equilibrado por ${execLowDomain.label} (${execLowDomain.score}/100). La forma en que estas tendencias se combinan importa más que cualquier etiqueta aislada.`
      : `${execTopDomain.label} (${execTopDomain.score}/100) sets the lead tone of your profile, balanced against ${execLowDomain.label} (${execLowDomain.score}/100). How these tendencies interact matters more than any single broad label.`;
  })();

  const commissionedCover: Neo120CommissionedCover = {
    editorialTitle: coverTitle.editorialTitle,
    subtitle: coverTitle.subtitle,
    openingObservation,
    materialComposition: visuals.materialComposition,
    sculpture: visuals.coverSculpture,
    reportId: `PSY-${snapshot.reproducibilityDigest}`,
    shareSafeHeadline: `${coverTitle.editorialTitle} · ${execTopDomain ? `${execTopDomain.label} ${execTopDomain.score}/100` : "IPIP-NEO-120"}`,
  };

  const highCount = facetAnalyses.filter((f) => f.band === "high").length;
  const execBalancedCount = facetAnalyses.filter((f) => f.band === "balanced").length;
  const lowCount = facetAnalyses.filter((f) => f.band === "low").length;

  const dominantSignal =
    execTopDomain !== null
      ? visuals.dominantDomainId === "BALANCED"
        ? es
          ? `Perfil equilibrado (${execLowDomain?.score ?? execTopDomain.score}–${execTopDomain.score}/100)`
          : `Mid-band equilibrium (${execLowDomain?.score ?? execTopDomain.score}–${execTopDomain.score}/100)`
        : `${execTopDomain.label} (${execTopDomain.score}/100)`
      : es
        ? "Datos insuficientes"
        : "Insufficient data";

  const primaryTension =
    mostDivergent && mostDivergent.highestFacet && mostDivergent.lowestFacet && (mostDivergent.spread ?? 0) >= 20
      ? es
        ? `${mostDivergent.label}: ${dict[mostDivergent.highestFacet.facetCode]?.label ?? mostDivergent.highestFacet.facetLabel} (${mostDivergent.highestFacet.score}/100) vs. ${dict[mostDivergent.lowestFacet.facetCode]?.label ?? mostDivergent.lowestFacet.facetLabel} (${mostDivergent.lowestFacet.score}/100)`
        : `${mostDivergent.label}: ${dict[mostDivergent.highestFacet.facetCode]?.label ?? mostDivergent.highestFacet.facetLabel} (${mostDivergent.highestFacet.score}/100) vs. ${dict[mostDivergent.lowestFacet.facetCode]?.label ?? mostDivergent.lowestFacet.facetLabel} (${mostDivergent.lowestFacet.score}/100)`
      : execTopDomain && execLowDomain
        ? `${execTopDomain.label} (${execTopDomain.score}/100) vs. ${execLowDomain.label} (${execLowDomain.score}/100)`
        : es
          ? "Datos insuficientes"
          : "Insufficient data";

  const executiveSnapshot: Neo120ExecutiveSnapshot = {
    sixtySecondSummary: executiveSummary,
    dominantSignal,
    primaryTension,
    balancedCount: execBalancedCount,
    highCount,
    lowCount,
  };

  // Layer 04 — Nettle Trade-Off Hidden Costs (3 most salient domains, or 3 balanced calibration cards)
  const saliencyOrder: BigFiveDomainId[] = (() => {
    const valid = domainAnalyses
      .filter((d): d is Neo120DomainAnalysis & { score: number } => d.score !== null)
      .map((d) => ({
        id: d.domainId as BigFiveDomainId,
        salience: Math.abs(d.score - 50) + (d.spread ?? 0) * 0.35,
      }))
      .sort((a, b) => b.salience - a.salience)
      .map((x) => x.id);
    if (valid.length >= 3) return valid.slice(0, 3);
    return ["CONSCIENTIOUSNESS", "OPENNESS", "EXTRAVERSION"];
  })();

  const hiddenCosts: Neo120HiddenCostItem[] = saliencyOrder.map((domainId) => {
    const d = domainAnalyses.find((x) => x.domainId === domainId);
    const dPat = withinDomainPatterns.find((p) => p.domainId === domainId);
    const pair = visuals.hiddenCostVisuals[domainId];
    const band = neo120BandOf(d?.score ?? null);
    const copyBand = band === "insufficient_information" ? "balanced" : band;
    const copy = DOMAIN_HIDDEN_COSTS[locale][domainId][copyBand];
    const domainLabel = domainLabels[domainId] ?? domainId;

    if (band === "insufficient_information" || !d || d.score === null) {
      return {
        domainId,
        domainLabel,
        score: null,
        band: "insufficient_information",
        headline: es ? `${domainLabel}: Información Insuficiente` : `${domainLabel}: Insufficient Information`,
        strengthState: strings.unavailableStrength,
        overextendedState: strings.unavailableBlindSpot,
        whatToWatchFor: es
          ? "Completa los ítems pendientes de este dominio antes de explorar intercambios bajo presión."
          : "Complete the remaining items in this domain before exploring stretch trade-offs.",
        strengthAsset: pair.strengthAsset,
        overextendedAsset: pair.overextendedAsset,
        strengthAlt: es ? pair.strengthAltEs : pair.strengthAltEn,
        overextendedAlt: es ? pair.overextendedAltEs : pair.overextendedAltEn,
        materialLabel: es ? pair.materialEs : pair.materialEn,
        overextendedOrigin: pair.overextendedOrigin,
        evidence: [makeEvidence(domainId, null, `hidden_cost_${domainId.toLowerCase()}_insufficient`, locale, undefined, "insufficient_information")],
      };
    }

    const useDeepPattern = Boolean(dPat && dPat.spreadClass === "divergent");
    return {
      domainId,
      domainLabel,
      score: d.score,
      band,
      headline: useDeepPattern && dPat ? dPat.eyebrow : copy.headline,
      strengthState: useDeepPattern && dPat ? dPat.whenAdvantageous : copy.strengthState,
      overextendedState: useDeepPattern && dPat ? dPat.whenCostly : copy.overextendedState,
      whatToWatchFor: useDeepPattern && dPat ? dPat.reflectionQuestion : copy.whatToWatchFor,
      strengthAsset: pair.strengthAsset,
      overextendedAsset: pair.overextendedAsset,
      strengthAlt: es ? pair.strengthAltEs : pair.strengthAltEn,
      overextendedAlt: es ? pair.overextendedAltEs : pair.overextendedAltEn,
      materialLabel: es ? pair.materialEs : pair.materialEn,
      overextendedOrigin: pair.overextendedOrigin,
      evidence: useDeepPattern && dPat ? dPat.evidence : [makeEvidence(domainId, d.score, `hidden_cost_${domainId.toLowerCase()}_${band}`, locale)],
    };
  });

  // Chapter 05 — Finn Collaborative Feedback Scaffold (Level 1 -> Level 2)
  const finnReflections: Neo120FinnReflections = {
    level1Anchors:
      highestFacets.length > 0
        ? highestFacets.slice(0, 3).map((f) =>
            es
              ? `${f.facetCode} ${f.facetLabel} (${f.score}/100): ${f.strength}`
              : `${f.facetCode} ${f.facetLabel} (${f.score}/100): ${f.strength}`
          )
        : [strings.unavailableStrength],
    level2Hypotheses: hiddenCosts.map((hc) => hc.whatToWatchFor),
  };

  // Chapter 06 — Under Pressure (derived strictly from measured N, C, E, A facets)
  const nDom = domainAnalyses.find((d) => d.domainId === "NEUROTICISM");
  const cDom = domainAnalyses.find((d) => d.domainId === "CONSCIENTIOUSNESS");
  const n6 = g("N6");
  const pressureEvidence: EvidenceReference[] = [];
  if (nDom?.score !== null && nDom?.score !== undefined) pressureEvidence.push(nDom.evidence);
  if (cDom?.score !== null && cDom?.score !== undefined) pressureEvidence.push(cDom.evidence);
  if (n6 !== null) pressureEvidence.push(makeEvidence("NEUROTICISM", n6, "pressure_n6", locale, "N6"));

  const pressureProfile: Neo120PressureProfile = (() => {
    const nScore = nDom?.score ?? null;
    const cScore = cDom?.score ?? null;
    if (nScore === null || cScore === null) {
      return {
        summary: strings.insufficientExecutive,
        adaptiveResponse: strings.unavailableStrength,
        stretchSignals: strings.unavailableBlindSpot,
        recoveryCue: es
          ? "Completa Neuroticismo y Responsabilidad para habilitar pautas específicas de recuperación."
          : "Complete Neuroticism and Conscientiousness to unlock tailored recovery cues.",
        evidence: pressureEvidence,
        plate: visuals.chapterPlates.pressure,
      };
    }
    const nBand = neo120BandOf(nScore);
    const cBand = neo120BandOf(cScore);
    const summary = es
      ? `Con Neuroticismo en ${nScore}/100 y Responsabilidad en ${cScore}/100, tu perfil responde al esfuerzo sostenido combinando ${nBand === "high" ? "alta vigilancia preventiva" : nBand === "low" ? "temple estable" : "sensibilidad equilibrada"} con ${cBand === "high" ? "estructura exigente" : cBand === "low" ? "improvisación flexible" : "orden adaptable"}.`
      : `With Neuroticism at ${nScore}/100 and Conscientiousness at ${cScore}/100, sustained load blends ${nBand === "high" ? "early risk vigilance" : nBand === "low" ? "calm composure" : "balanced sensitivity"} with ${cBand === "high" ? "high-standard structure" : cBand === "low" ? "adaptive improvisation" : "flexible pacing"}.`;
    const adaptiveResponse =
      cBand === "high"
        ? es
          ? "Sueles sostener entregas fiables ordenando variables críticas antes de actuar."
          : "You steady demanding weeks by organizing critical dependencies before moving."
        : es
          ? "Mantienes margen ágil para recortar pasos innecesarios y priorizar lo inmediato."
          : "You stay nimble under changing timelines, cutting non-essential steps to keep momentum.";
    const stretchSignals =
      nBand === "high"
        ? es
          ? "Revisión repetida de escenarios poco probables y dificultad para desconectar tras cerrar pendientes."
          : "Repeated checking of low-probability risks and difficulty switching off after wrapping deliverables."
        : nBand === "low"
          ? es
            ? "Sostener calma aparente demasiado tiempo sin notar fatiga acumulada o fricción del equipo."
            : "Holding outward composure past quiet fatigue signals or unvoiced team strain."
          : es
            ? "Oscilar entre ritmo calmado y picos puntuales de tensión cuando coinciden varios plazos."
            : "Swinging between steady pace and quiet crunch spikes when deadlines stack unexpectedly.";
    const recoveryCue =
      nBand === "high"
        ? es
          ? "Cierra cada bloque exigente anotando qué riesgo es reversible hoy y qué queda aparcado hasta mañana."
          : "Close demanding blocks by logging which open worry is reversible today and parking it until morning."
        : es
          ? "Reserva una breve pausa semanal de cinco minutos para revisar qué drenó energía en silencio."
          : "Hold one five-minute weekly pause to notice which repeating load quietly drained focus.";
    return {
      summary,
      adaptiveResponse,
      stretchSignals,
      recoveryCue,
      evidence: pressureEvidence,
      plate: visuals.chapterPlates.pressure,
    };
  })();

  // Chapters 07 & 08 — Honest Modular Previews (ZERO fabricated Attachment or Values scores)
  const aDom = domainAnalyses.find((d) => d.domainId === "AGREEABLENESS");
  const eDom = domainAnalyses.find((d) => d.domainId === "EXTRAVERSION");
  const oDom = domainAnalyses.find((d) => d.domainId === "OPENNESS");

  const relEvidence: EvidenceReference[] = [];
  if (aDom?.score !== null && aDom?.score !== undefined) relEvidence.push(aDom.evidence);
  if (eDom?.score !== null && eDom?.score !== undefined) relEvidence.push(eDom.evidence);

  const motEvidence: EvidenceReference[] = [];
  if (oDom?.score !== null && oDom?.score !== undefined) motEvidence.push(oDom.evidence);
  if (cDom?.score !== null && cDom?.score !== undefined) motEvidence.push(cDom.evidence);

  const modularChapters: Neo120ModularChapters = {
    relationships: {
      directlyAssessedSummary:
        aDom?.score !== null && aDom?.score !== undefined && eDom?.score !== null && eDom?.score !== undefined
          ? es
            ? `En este informe IPIP-NEO-120, tu estilo interpersonal se apoya directamente en Amabilidad (${aDom.score}/100) y Extraversión (${eDom.score}/100): cómo equilibras cercanía, franqueza y ritmo grupal.`
            : `Inside this IPIP-NEO-120 dossier, your interpersonal posture draws directly on Agreeableness (${aDom.score}/100) and Extraversion (${eDom.score}/100)—how you balance rapport, candor, and group pace.`
          : strings.insufficientExecutive,
      evidence: relEvidence,
      moduleDisclosure: es
        ? "Los patrones de apego adulto (ej. ECR-R / AAS) requieren un módulo relacional dedicado; aquí no se estiman ni fabrican puntuaciones de apego."
        : "Adult attachment patterns (e.g., ECR-R / AAS) require a dedicated relationship module; no attachment scores are inferred or fabricated here.",
      plate: visuals.chapterPlates.relationships,
    },
    motivations: {
      directlyAssessedSummary:
        oDom?.score !== null && oDom?.score !== undefined && cDom?.score !== null && cDom?.score !== undefined
          ? es
            ? `Tu inclinación motivacional observable en el IPIP-NEO-120 surge de Apertura (${oDom.score}/100) frente a Responsabilidad (${cDom.score}/100): el balance entre exploración novedosa y cierre estructurado.`
            : `Your observable orientation in IPIP-NEO-120 reflects Openness (${oDom.score}/100) alongside Conscientiousness (${cDom.score}/100)—the interplay between novelty exploration and structured completion.`
          : strings.insufficientExecutive,
      evidence: motEvidence,
      moduleDisclosure: es
        ? "Los valores básicos personales (ej. marco de Schwartz) pertenecen a un módulo independiente; no se calculan valores heurísticos dentro de este dossier."
        : "Personal basic values (e.g., Schwartz framework) belong in a dedicated values module; no heuristic values scores are fabricated inside this dossier.",
      plate: visuals.chapterPlates.development,
    },
  };

  return {
    instrumentId: IPIP_NEO_120_METADATA.instrumentId,
    reportVersion: NEO120_REPORT_VERSION,
    locale,
    overallStatus: snapshot.overallStatus,
    scaleDisclaimer: strings.scaleDisclaimer,
    thresholdDisclosure:
      locale === "es"
        ? NEO120_THRESHOLD_CONVENTIONS.disclosureEs
        : NEO120_THRESHOLD_CONVENTIONS.disclosureEn,
    localizationStatus: NEO120_LOCALIZATION_STATUS,
    reproducibilityDigest: snapshot.reproducibilityDigest,
    executiveSummary,
    domainAnalyses,
    facetAnalyses,
    highestFacets,
    lowestFacets,
    withinDomainPatterns,
    mixedTraitInteractions: interactions,
    contextualExpression,
    communicationPreferences,
    decisionReflections,
    developmentPlaybook,
    visuals,
    commissionedCover,
    executiveSnapshot,
    hiddenCosts,
    finnReflections,
    pressureProfile,
    modularChapters,
    chapters: CHAPTER_DEFS[locale],
  };
}

export type SyntheticPersonaId =
  | "warm-connector"
  | "assertive-driver"
  | "analytical-sentinel"
  | "balanced-generalist"
  | "divergent-visionary"
  | "quiet-commander"
  | "vigilant-perfectionist";

export interface SyntheticNeo120Persona {
  id: SyntheticPersonaId;
  isSyntheticEditorialExample: true;
  label: string;
  labelEs: string;
  tagline: string;
  taglineEs: string;
  description: string;
  descriptionEs: string;
  facetTargets: Record<string, number>; // 1..5 keyed target (auto-inverted for '-' items)
}

/**
 * Seven synthetic editorial IPIP-NEO-120 examples — explicitly NOT validated
 * personality categories or population norms.
 * Note: `warm-connector` & `assertive-driver` BOTH average Extraversion = 79/100!
 */
export const SYNTHETIC_NEO120_PERSONAS: SyntheticNeo120Persona[] = [
  {
    id: "warm-connector",
    isSyntheticEditorialExample: true,
    label: "1. Warm Connector",
    labelEs: "1. Conector Cálido",
    tagline: "High Extraversion (79/100) driven by Friendliness & Gregariousness",
    taglineEs: "Extraversión alta (79/100) impulsada por Cordialidad y Gregarismo",
    description:
      "Sociable, enthusiastic, and harmony-leaning. Generates energy through rapport, warmth, and group inclusion.",
    descriptionEs:
      "Sociable, entusiasta y orientado a la armonía. Genera energía mediante cercanía, calidez e inclusión grupal.",
    facetTargets: {
      N1: 2, N2: 2, N3: 2, N4: 2, N5: 3, N6: 2,
      E1: 5, E2: 5, E3: 3, E4: 4, E5: 3, E6: 5, // mean 4.17 -> 79/100
      O1: 4, O2: 4, O3: 4, O4: 4, O5: 3, O6: 4,
      A1: 5, A2: 4, A3: 5, A4: 5, A5: 4, A6: 5,
      C1: 4, C2: 3, C3: 4, C4: 3, C5: 3, C6: 3,
    },
  },
  {
    id: "assertive-driver",
    isSyntheticEditorialExample: true,
    label: "2. Assertive Driver",
    labelEs: "2. Impulsor Asertivo",
    tagline: "Identical Extraversion (79/100) driven by Assertiveness & Activity Level",
    taglineEs: "Idéntica Extraversión (79/100) impulsada por Asertividad y Actividad",
    description:
      "Outcome-focused, fast-paced, and candid. Identical broad Extraversion domain average, contrasting interpersonal texture.",
    descriptionEs:
      "Orientado a resultados, ritmo ágil y trato franco. Igual promedio amplio de Extraversión con textura opuesta.",
    facetTargets: {
      N1: 2, N2: 3, N3: 1, N4: 1, N5: 3, N6: 1,
      E1: 3, E2: 3, E3: 5, E4: 5, E5: 4, E6: 5, // mean 4.17 -> EXACT SAME 79/100
      O1: 3, O2: 2, O3: 2, O4: 4, O5: 4, O6: 3,
      A1: 2, A2: 3, A3: 2, A4: 2, A5: 2, A6: 2,
      C1: 5, C2: 4, C3: 4, C4: 5, C5: 5, C6: 3,
    },
  },
  {
    id: "analytical-sentinel",
    isSyntheticEditorialExample: true,
    label: "3. Analytical Sentinel",
    labelEs: "3. Centinela Analítico",
    tagline: "Low Extraversion (25/100) with peak Intellect, Cautiousness & Vigilance",
    taglineEs: "Extraversión baja (25/100) con alto Intelecto, Cautela y Vigilancia",
    description:
      "Reflective, independent, and deeply systematic. Prefers focused solo depth with careful risk verification.",
    descriptionEs:
      "Reflexivo, independiente y metódico. Prefiere trabajo profundo en solitario con cuidadosa verificación de riesgos.",
    facetTargets: {
      N1: 4, N2: 2, N3: 3, N4: 4, N5: 2, N6: 3,
      E1: 2, E2: 1, E3: 2, E4: 2, E5: 2, E6: 3, // mean 2.00 -> 25/100
      O1: 4, O2: 4, O3: 3, O4: 2, O5: 5, O6: 4,
      A1: 3, A2: 5, A3: 3, A4: 4, A5: 4, A6: 3,
      C1: 4, C2: 5, C3: 5, C4: 4, C5: 4, C6: 5,
    },
  },
  {
    id: "balanced-generalist",
    isSyntheticEditorialExample: true,
    label: "4. Balanced Generalist",
    labelEs: "4. Generalista Equilibrado",
    tagline: "Mid-band 36–64/100 profile showcasing balanced strengths & blind spots",
    taglineEs: "Perfil central 36–64/100 con fortalezas y puntos ciegos equilibrados",
    description:
      "Synthetic baseline with every facet anchored near the balanced band — demonstrating distinct mid-range nuance rather than extreme claims.",
    descriptionEs:
      "Referencia sintética con todas las facetas cerca de la franja equilibrada, mostrando matices centrales propios.",
    facetTargets: {
      N1: 3, N2: 3, N3: 3, N4: 3, N5: 3, N6: 3,
      E1: 3, E2: 3, E3: 3, E4: 3, E5: 3, E6: 3,
      O1: 3, O2: 3, O3: 3, O4: 3, O5: 3, O6: 3,
      A1: 3, A2: 3, A3: 3, A4: 3, A5: 3, A6: 3,
      C1: 3, C2: 3, C3: 3, C4: 3, C5: 3, C6: 3,
    },
  },
  {
    id: "divergent-visionary",
    isSyntheticEditorialExample: true,
    label: "5. High Openness / Low Conscientiousness",
    labelEs: "5. Alta Apertura / Baja Responsabilidad",
    tagline: "Expansive Imagination & Intellect paired with flexible structure",
    taglineEs: "Imaginación e Intelecto expansivos junto con estructura flexible",
    description:
      "Generates original directions easily and embraces experimentation, while systems and administrative closure demand deliberate scaffolding.",
    descriptionEs:
      "Genera enfoques originales con facilidad y disfruta experimentar, mientras el cierre administrativo pide soporte deliberado.",
    facetTargets: {
      N1: 3, N2: 2, N3: 3, N4: 2, N5: 4, N6: 3,
      E1: 4, E2: 4, E3: 3, E4: 4, E5: 5, E6: 4,
      O1: 5, O2: 5, O3: 4, O4: 5, O5: 5, O6: 5,
      A1: 4, A2: 3, A3: 4, A4: 3, A5: 3, A6: 4,
      C1: 3, C2: 1, C3: 2, C4: 3, C5: 1, C6: 2,
    },
  },
  {
    id: "quiet-commander",
    isSyntheticEditorialExample: true,
    label: "6. Low Extraversion / High Assertiveness",
    labelEs: "6. Baja Extraversión / Alta Asertividad",
    tagline: "Reserved affiliation paired with decisive ownership",
    taglineEs: "Afiliación reservada combinada con dirección decidida",
    description:
      "Prefers solitude and minimal small talk yet steps up decisively when ownership or strategic direction is unclear.",
    descriptionEs:
      "Prefiere foco en solitario y poca charla informal, pero asume mando decidido cuando falta rumbo claro.",
    facetTargets: {
      N1: 2, N2: 3, N3: 2, N4: 1, N5: 2, N6: 1,
      E1: 1, E2: 1, E3: 5, E4: 3, E5: 2, E6: 2, // E = 33/100 despite E3 = 100/100!
      O1: 3, O2: 2, O3: 2, O4: 3, O5: 5, O6: 3,
      A1: 2, A2: 4, A3: 2, A4: 2, A5: 3, A6: 2,
      C1: 5, C2: 4, C3: 4, C4: 5, C5: 5, C6: 4,
    },
  },
  {
    id: "vigilant-perfectionist",
    isSyntheticEditorialExample: true,
    label: "7. High Conscientiousness / High Sensitivity",
    labelEs: "7. Alta Responsabilidad / Alta Sensibilidad Emocional",
    tagline: "Disciplined high-standards execution paired with intense risk scanning",
    taglineEs: "Ejecución disciplinada junto con escaneo intenso de riesgos",
    description:
      "Delivers thoroughly prepared, high-dependability work while carrying heightened internal vigilance against mistakes or scrutiny.",
    descriptionEs:
      "Entrega trabajo riguroso y confiable sosteniendo una alerta interna elevada frente a errores o escrutinio.",
    facetTargets: {
      N1: 5, N2: 3, N3: 4, N4: 5, N5: 2, N6: 4,
      E1: 3, E2: 2, E3: 3, E4: 3, E5: 1, E6: 2,
      O1: 3, O2: 4, O3: 4, O4: 2, O5: 4, O6: 3,
      A1: 3, A2: 5, A3: 4, A4: 4, A5: 5, A6: 4,
      C1: 4, C2: 5, C3: 5, C4: 5, C5: 5, C6: 5,
    },
  },
];

export function buildPersonaNeo120Responses(
  persona: SyntheticNeo120Persona
): Record<string, number> {
  const answers: Record<string, number> = {};
  for (const item of IPIP_NEO_120_ITEMS) {
    const target = persona.facetTargets[item.facetCode] ?? 3;
    answers[item.id] = item.keyed === "+" ? target : 6 - target;
  }
  return answers;
}

/**
 * Builds real 1–5 integer IPIP-NEO-120 responses matching target 0–100 facet
 * means (sum of 4 items per facet = round(target/100 * 16 + 4), split into
 * valid integers 1..5 honoring each item's '+' or '-' keying).
 */
export function buildMatchedFacetResponses(
  facetScores0to100: Record<string, number>
): Record<string, number> {
  const answers: Record<string, number> = {};
  const byFacet = new Map<string, typeof IPIP_NEO_120_ITEMS>();
  for (const item of IPIP_NEO_120_ITEMS) {
    const arr = byFacet.get(item.facetCode) ?? [];
    arr.push(item);
    byFacet.set(item.facetCode, arr);
  }
  for (const [facetCode, items] of byFacet.entries()) {
    const score = Math.max(0, Math.min(100, facetScores0to100[facetCode] ?? 50));
    const targetSum = Math.max(4, Math.min(20, Math.round((score / 100) * 16 + 4)));
    const base = Math.floor(targetSum / 4);
    const rem = targetSum - base * 4;
    items.forEach((item, idx) => {
      const keyedVal = Math.max(1, Math.min(5, base + (idx < rem ? 1 : 0)));
      answers[item.id] = item.keyed === "+" ? keyedVal : 6 - keyedVal;
    });
  }
  return answers;
}

export function buildPersonaNeo120Report(
  personaId: SyntheticPersonaId,
  locale: Neo120Locale = "en"
): { persona: SyntheticNeo120Persona; snapshot: IpipNeo120FacetSnapshot; report: Neo120Report } {
  const persona =
    SYNTHETIC_NEO120_PERSONAS.find((p) => p.id === personaId) ||
    SYNTHETIC_NEO120_PERSONAS[0];
  const snapshot = scoreIpipNeo120Facets(buildPersonaNeo120Responses(persona));
  const report = buildIpipNeo120Report(snapshot, locale);
  return { persona, snapshot, report };
}
